import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Course, CourseModule, CourseLesson } from '@/types/course';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export const useCourses = () => {
  return useQuery({
    queryKey: ['courses'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('courses')
        .select('*, instructor:instructors!fk_course_instructor(*)')
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Course[];
    }
  });
};

export const useCourseMutations = () => {
  const queryClient = useQueryClient();

  const createCourse = useMutation({
    mutationFn: async (newCourse: any) => {
      const { data, error } = await supabase.from('courses').insert(newCourse).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    }
  });

  const updateCourse = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const { data: updatedData, error } = await supabase.from('courses').update(data).eq('id', id).select().single();
      if (error) throw error;
      return updatedData;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['course', variables.id] }); // also by slug? we don't have slug here, so just invalidate all
    }
  });

  const deleteCourse = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('courses').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
    }
  });

  return { createCourse, updateCourse, deleteCourse };
};

export const useCourse = (slug: string) => {
  return useQuery({
    queryKey: ['course', slug],
    queryFn: async () => {
      if (!slug) throw new Error('Slug is required');
      const { data, error } = await supabase
        .from('courses')
        .select('*, instructor:instructors!fk_course_instructor(*)')
        .eq('slug', slug)
        .single();
      
      if (error) throw error;
      return data as Course;
    },
    enabled: !!slug
  });
};

export const useCourseCurriculum = (courseId: string) => {
  return useQuery({
    queryKey: ['course-curriculum', courseId],
    queryFn: async () => {
      // Fetch modules
      const { data: modulesData, error: modulesError } = await supabase
        .from('course_modules')
        .select('*')
        .eq('course_id', courseId)
        .order('sort_order', { ascending: true });
        
      if (modulesError) throw modulesError;
      
      // Fetch lessons
      const { data: lessonsData, error: lessonsError } = await supabase
        .from('course_lessons')
        .select('*')
        .eq('course_id', courseId)
        .order('sort_order', { ascending: true });
        
      if (lessonsError) throw lessonsError;
      
      // Group lessons by module
      const curriculum = (modulesData as CourseModule[]).map(module => ({
        ...module,
        lessons: (lessonsData as CourseLesson[]).filter(l => l.module_id === module.id)
      }));
      
      return curriculum;
    },
    enabled: !!courseId
  });
};

export const useCourseEnrollment = (userId: string | undefined, courseId: string | undefined) => {
  return useQuery({
    queryKey: ['course-enrollment', userId, courseId],
    queryFn: async () => {
      if (!userId || !courseId) return false;
      
      console.log(`[Enrollment Check] User ID: ${userId}, Course ID: ${courseId}`);

      try {
        // 1. Check direct enrollment table
        const { data: enrollment, error: enrollmentError } = await supabase
          .from('course_enrollments')
          .select('*')
          .eq('user_id', userId)
          .eq('course_id', courseId)
          .maybeSingle();

        console.log(`[Enrollment Check] Direct Enrollment API Response:`, enrollment, enrollmentError);

        if (enrollment) {
          console.log(`[Enrollment Check] Enrollment found in course_enrollments table.`);
          return true;
        }

        // 2. Check orders table for a completed order containing this course
        const { data: orders, error: ordersError } = await supabase
          .from('orders')
          .select('metadata, items')
          .eq('user_id', userId)
          .eq('status', 'completed');

        console.log(`[Enrollment Check] Completed Orders API Response:`, orders, ordersError);

        if (orders && orders.length > 0) {
          // Verify if any order includes this course
          const hasCourseOrder = orders.some((order: any) => {
            const hasInMetadata = order.metadata && order.metadata.course_id === courseId;
            const hasInItems = order.items && Array.isArray(order.items) && order.items.some((item: any) => item.course_id === courseId);
            return hasInMetadata || hasInItems;
          });

          if (hasCourseOrder) {
            console.log(`[Enrollment Check] Paid Order found for this course.`);
            return true;
          }
        }

        console.log(`[Enrollment Check] No enrollment or completed order found.`);
        return false;
      } catch (err) {
        console.error(`[Enrollment Check] Error checking enrollment:`, err);
        return false;
      }
    },
    enabled: !!userId && !!courseId
  });
};

export const useCourseStudentCount = (courseId: string | undefined) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!courseId) return;

    // Subscribe to realtime changes on course_enrollments for this course
    const channel = supabase
      .channel(`course_enrollments_count_${courseId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'course_enrollments',
          filter: `course_id=eq.${courseId}`
        },
        () => {
          // Invalidate and refetch the student count immediately when there's an insert/delete
          queryClient.invalidateQueries({ queryKey: ['course-student-count', courseId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [courseId, queryClient]);

  return useQuery({
    queryKey: ['course-student-count', courseId],
    queryFn: async () => {
      if (!courseId) return 0;
      
      try {
        // Use RPC function to bypass RLS and get accurate count securely
        const { data, error } = await supabase
          .rpc('get_course_enrollment_count', { course_uuid: courseId });
          
        if (error) {
          console.error(`[Student Count] Error fetching count:`, error);
          return 0;
        }
        
        return data || 0;
      } catch (err) {
        console.error(`[Student Count] Exception:`, err);
        return 0;
      }
    },
    enabled: !!courseId,
    refetchInterval: 30000 // Fallback refetch every 30s
  });
};
