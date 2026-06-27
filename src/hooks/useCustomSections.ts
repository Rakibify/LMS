import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { CustomSection } from '@/components/home/CustomProductSection';

// No cache — always fresh
export const invalidateCustomSections = () => {};

export const useCustomSections = () => {
  const [sections, setSections] = useState<CustomSection[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('site_settings').select('value').eq('key', 'custom_sections').maybeSingle();
    setSections((data?.value as any as CustomSection[]) || []);
    setLoading(false);
  }, []);

  const refetch = fetch;

  useEffect(() => { fetch(); }, []);

  return {
    sections: sections.filter(s => s.is_active),
    allSections: sections,
    loading,
    refetch,
  };
};
