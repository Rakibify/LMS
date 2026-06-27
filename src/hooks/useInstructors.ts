import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Instructor } from '@/types/course';
import { toast } from 'sonner';

export const useInstructors = () => {
  return useQuery({
    queryKey: ['instructors'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('instructors')
        .select('*')
        .order('name', { ascending: true });
      
      if (error) throw error;
      return data as Instructor[];
    }
  });
};

export const useInstructorMutations = () => {
  const queryClient = useQueryClient();

  const createInstructor = useMutation({
    mutationFn: async (instructor: Partial<Instructor>) => {
      const { data, error } = await supabase
        .from('instructors')
        .insert(instructor)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instructors'] });
      toast.success('Instructor created successfully');
    },
    onError: (error: any) => {
      toast.error('Failed to create instructor: ' + error.message);
    }
  });

  const updateInstructor = useMutation({
    mutationFn: async ({ id, ...data }: Partial<Instructor> & { id: string }) => {
      const { data: result, error } = await supabase
        .from('instructors')
        .update(data)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instructors'] });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast.success('Instructor updated successfully');
    },
    onError: (error: any) => {
      toast.error('Failed to update instructor: ' + error.message);
    }
  });

  const deleteInstructor = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('instructors')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['instructors'] });
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast.success('Instructor deleted successfully');
    },
    onError: (error: any) => {
      toast.error('Failed to delete instructor: ' + error.message);
    }
  });

  return {
    createInstructor,
    updateInstructor,
    deleteInstructor
  };
};
