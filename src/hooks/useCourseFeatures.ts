import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { CourseNote, CourseBookmark, CourseDiscussion, LessonProgress } from '@/types/course';

// ========================
// NOTES
// ========================
export const useCourseNotes = (lessonId: string | undefined, userId: string | undefined) => {
  return useQuery({
    queryKey: ['course-notes', lessonId, userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('course_notes')
        .select('*')
        .eq('lesson_id', lessonId)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as CourseNote[];
    },
    enabled: !!lessonId && !!userId
  });
};

export const useNoteMutations = () => {
  const queryClient = useQueryClient();

  const addNote = useMutation({
    mutationFn: async (note: Partial<CourseNote>) => {
      const { data, error } = await supabase.from('course_notes').insert(note).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['course-notes', variables.lesson_id, variables.user_id] });
    }
  });

  const deleteNote = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('course_notes').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['course-notes'] });
    }
  });

  return { addNote, deleteNote };
};

// ========================
// BOOKMARKS
// ========================
export const useCourseBookmarks = (userId: string | undefined) => {
  return useQuery({
    queryKey: ['course-bookmarks', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('course_bookmarks')
        .select('*, course_lessons(*)')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
    enabled: !!userId
  });
};

export const useBookmarkMutations = () => {
  const queryClient = useQueryClient();

  const toggleBookmark = useMutation({
    mutationFn: async ({ userId, lessonId }: { userId: string, lessonId: string }) => {
      // Check if exists
      const { data: existing } = await supabase
        .from('course_bookmarks')
        .select('id')
        .eq('user_id', userId)
        .eq('lesson_id', lessonId)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase.from('course_bookmarks').delete().eq('id', existing.id);
        if (error) throw error;
        return { action: 'removed' };
      } else {
        const { error } = await supabase.from('course_bookmarks').insert({ user_id: userId, lesson_id: lessonId });
        if (error) throw error;
        return { action: 'added' };
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['course-bookmarks', variables.userId] });
    }
  });

  return { toggleBookmark };
};

// ========================
// DISCUSSIONS
// ========================
export const useCourseDiscussions = (lessonId: string | undefined) => {
  return useQuery({
    queryKey: ['course-discussions', lessonId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('course_discussions')
        .select('*, user:user_id(full_name, avatar_url)')
        .eq('lesson_id', lessonId)
        .order('created_at', { ascending: true });
      
      if (error) throw error;
      return data as CourseDiscussion[];
    },
    enabled: !!lessonId
  });
};

export const useDiscussionMutations = () => {
  const queryClient = useQueryClient();

  const addDiscussion = useMutation({
    mutationFn: async (discussion: Partial<CourseDiscussion>) => {
      const { data, error } = await supabase.from('course_discussions').insert(discussion).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['course-discussions', variables.lesson_id] });
    }
  });

  return { addDiscussion };
};

// ========================
// PROGRESS
// ========================
export const useLessonProgress = (userId: string | undefined, courseId: string | undefined) => {
  return useQuery({
    queryKey: ['lesson-progress', userId, courseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lesson_progress')
        .select('*')
        .eq('user_id', userId);
        // Usually you'd filter by course_id but lesson_progress might only have lesson_id depending on schema.
        // We assume it has user_id and lesson_id.
      
      if (error) throw error;
      return data as LessonProgress[];
    },
    enabled: !!userId && !!courseId
  });
};

export const useProgressMutations = () => {
  const queryClient = useQueryClient();

  const toggleLessonComplete = useMutation({
    mutationFn: async ({ userId, lessonId, isCompleted, enrollmentId }: { userId: string, lessonId: string, isCompleted: boolean, enrollmentId?: string }) => {
      
      let finalEnrollmentId = enrollmentId;
      if (!finalEnrollmentId) {
        const { data: lesson } = await supabase.from('course_lessons').select('course_id').eq('id', lessonId).maybeSingle();
        if (lesson?.course_id) {
          const { data: enrollment } = await supabase.from('course_enrollments').select('id').eq('user_id', userId).eq('course_id', lesson.course_id).maybeSingle();
          if (enrollment) finalEnrollmentId = enrollment.id;
        }
      }

      if (!finalEnrollmentId) {
        throw new Error('Enrollment required to track progress');
      }

      const { data: existing } = await supabase
        .from('lesson_progress')
        .select('id')
        .eq('user_id', userId)
        .eq('lesson_id', lessonId)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase.from('lesson_progress').update({ 
          is_completed: isCompleted, 
          completed_at: isCompleted ? new Date().toISOString() : null 
        }).eq('id', existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('lesson_progress').insert({ 
          user_id: userId, 
          lesson_id: lessonId, 
          is_completed: isCompleted,
          completed_at: isCompleted ? new Date().toISOString() : null,
          enrollment_id: finalEnrollmentId
        });
        if (error) throw error;
      }
      return { isCompleted };
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['lesson-progress', variables.userId] });
    }
  });

  return { toggleLessonComplete };
};

// ========================
// GAMIFICATION
// ========================
export const useGamification = (userId: string | undefined) => {
  return useQuery({
    queryKey: ['gamification', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_gamification')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      
      if (error && error.code !== 'PGRST116') throw error; // ignore no rows error
      return data;
    },
    enabled: !!userId
  });
};

export const useGamificationMutations = () => {
  const queryClient = useQueryClient();

  const updateVideoProgress = useMutation({
    mutationFn: async ({ userId, lessonId, enrollmentId, lastWatchedPosition, watchPercentage }: { userId: string, lessonId: string, enrollmentId?: string, lastWatchedPosition: number, watchPercentage: number }) => {
      
      let finalEnrollmentId = enrollmentId;
      if (!finalEnrollmentId) {
        const { data: lesson } = await supabase.from('course_lessons').select('course_id').eq('id', lessonId).maybeSingle();
        if (lesson?.course_id) {
          const { data: enrollment } = await supabase.from('course_enrollments').select('id').eq('user_id', userId).eq('course_id', lesson.course_id).maybeSingle();
          if (enrollment) finalEnrollmentId = enrollment.id;
        }
      }

      if (!finalEnrollmentId) {
        return; // Silently fail if not enrolled instead of crashing video player
      }

      const { data: existing } = await supabase
        .from('lesson_progress')
        .select('id, is_completed')
        .eq('user_id', userId)
        .eq('lesson_id', lessonId)
        .maybeSingle();

      const isCompleted = watchPercentage > 90 || existing?.is_completed;
      const isAutoCompleted = watchPercentage > 90;

      if (existing) {
        const { error } = await supabase.from('lesson_progress').update({ 
          last_watched_position: lastWatchedPosition,
          watch_percentage: watchPercentage,
          is_completed: isCompleted,
          completed_at: isCompleted && !existing.is_completed ? new Date().toISOString() : undefined
        }).eq('id', existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('lesson_progress').insert({ 
          user_id: userId, 
          lesson_id: lessonId, 
          enrollment_id: finalEnrollmentId,
          last_watched_position: lastWatchedPosition,
          watch_percentage: watchPercentage,
          is_completed: isAutoCompleted,
          completed_at: isAutoCompleted ? new Date().toISOString() : null
        });
        if (error) throw error;
      }

      // If just completed, update streak
      if (isCompleted && (!existing || !existing.is_completed)) {
        await supabase.rpc('update_user_streak', { uid: userId });
      }

      return { isCompleted };
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['lesson-progress', variables.userId] });
      queryClient.invalidateQueries({ queryKey: ['gamification', variables.userId] });
    }
  });

  return { updateVideoProgress };
};
