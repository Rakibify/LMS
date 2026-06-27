import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface AiChatSettings {
  enabled: boolean;
  system_prompt: string;
  api_keys: string[];
}

export const defaultAiChatSettings: AiChatSettings = {
  enabled: false,
  system_prompt: 'You are a helpful customer support agent. Answer questions politely in Bengali or English based on the user\'s language. Keep your answers concise.',
  api_keys: ['', '', '', '', '', '', '', '', '', ''],
};

export const invalidateAiChatSettings = () => {
  localStorage.removeItem('site_ai_chat_settings');
};

const getInitialSettings = (): AiChatSettings => {
  try {
    const cached = localStorage.getItem('site_ai_chat_settings');
    if (cached) return { ...defaultAiChatSettings, ...JSON.parse(cached) };
  } catch {}
  return defaultAiChatSettings;
};

export const useAiChatSettings = () => {
  const [settings, setSettings] = useState<AiChatSettings>(getInitialSettings);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('site_settings').select('value').eq('key', 'ai_chat_settings').maybeSingle();
    const fresh = data?.value ? { ...defaultAiChatSettings, ...(data.value as any) } : defaultAiChatSettings;
    
    // Ensure api_keys is always an array of 10 strings
    if (!fresh.api_keys || !Array.isArray(fresh.api_keys)) {
      fresh.api_keys = defaultAiChatSettings.api_keys;
    } else {
      const keys = [...fresh.api_keys];
      while (keys.length < 10) keys.push('');
      fresh.api_keys = keys.slice(0, 10);
    }
    
    setSettings(fresh);
    localStorage.setItem('site_ai_chat_settings', JSON.stringify(fresh));
    setLoading(false);
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { settings, loading, refetch: fetch };
};
