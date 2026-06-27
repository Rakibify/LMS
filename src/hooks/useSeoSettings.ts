import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface PageSeo {
  title: string;
  description: string;
  keywords: string;
  og_title: string;
  og_description: string;
  og_image: string;
  canonical_url: string;
}

export interface SeoSettings {
  favicon_url: string;
  default_title: string;
  title_suffix: string;
  default_description: string;
  default_keywords: string;
  default_og_image: string;
  google_verification: string;
  bing_verification: string;
  structured_data: string;
  pages: Record<string, PageSeo>;
}

export const defaultSeoSettings: SeoSettings = {
  favicon_url: '',
  default_title: '',
  title_suffix: '',
  default_description: 'প্রিমিয়াম ডিজিটাল প্রোডাক্ট ও সাবস্ক্রিপশন সবচেয়ে কম দামে। তাৎক্ষণিক ডেলিভারি ও ২৪/৭ সাপোর্ট।',
  default_keywords: 'digital products, premium subscription, chatgpt, canva pro, netflix, bangladesh, ডিজিটাল প্রোডাক্ট',
  default_og_image: '',
  google_verification: '',
  bing_verification: '',
  structured_data: '',
  pages: {
    home: { title: '', description: '', keywords: '', og_title: '', og_description: '', og_image: '', canonical_url: '' },
    shop: { title: 'শপ', description: '', keywords: '', og_title: '', og_description: '', og_image: '', canonical_url: '' },
    about: { title: 'আমাদের সম্পর্কে', description: '', keywords: '', og_title: '', og_description: '', og_image: '', canonical_url: '' },
    contact: { title: 'যোগাযোগ', description: '', keywords: '', og_title: '', og_description: '', og_image: '', canonical_url: '' },
    blog: { title: 'ব্লগ', description: '', keywords: '', og_title: '', og_description: '', og_image: '', canonical_url: '' },
  },
};

export const emptyPageSeo: PageSeo = {
  title: '', description: '', keywords: '', og_title: '', og_description: '', og_image: '', canonical_url: '',
};

// No cache — always fresh
export const invalidateSeoSettings = () => {};
export const invalidateSeoSettingsAndNotify = () => {};
export const subscribeSeoInvalidation = (_fn: () => void) => () => {};

export const useSeoSettings = () => {
  const [settings, setSettings] = useState<SeoSettings>(defaultSeoSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('site_settings').select('value').eq('key', 'seo_settings').maybeSingle()
      .then(({ data }) => {
        setSettings(data?.value ? { ...defaultSeoSettings, ...(data.value as any) } : defaultSeoSettings);
        setLoading(false);
      });
  }, []);

  return { seoSettings: settings, loading };
};
