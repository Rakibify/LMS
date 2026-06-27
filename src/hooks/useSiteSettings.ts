import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface GeneralSettings {
  top_bar_text_bn: string;
  top_bar_text_en: string;
  top_bar_enabled: boolean;
  logo_url: string;
  logo_size: number;
  brand_name: string;
  brand_name_size: number;
  hero_badge_bn: string;
  hero_badge_en: string;
  hero_title1_bn: string;
  hero_title1_en: string;
  hero_title2_bn: string;
  hero_title2_en: string;
  hero_subtitle_bn: string;
  hero_subtitle_en: string;
  pages_enabled: Record<string, boolean>;
  dark_mode_default: boolean;
  whatsapp_number: string;
  sale_booster_enabled: boolean;
  
  // New Hero Section Fields
  hero_explore_link: string;
  hero_video_link: string;
  hero_stat1_label: string;
  hero_stat1_value: string;
  hero_stat2_label: string;
  hero_stat2_value: string;
  hero_stat3_label: string;
  hero_stat3_value: string;
  hero_stat4_label: string;
  hero_stat4_value: string;
  hero_banner_badge: string;
  hero_banner_title: string;
  hero_banner_subtitle: string;
  hero_banner_price: string;
  hero_banner_link: string;
  hero_banner_image: string;
  hero_media_type?: 'image' | 'video';
  hero_type?: 'template' | 'custom_html';
  hero_custom_html_light?: string;
  hero_custom_html_dark?: string;
}

const defaultSettings: GeneralSettings = {
  top_bar_text_bn: '🎉 সকল প্রোডাক্টে ২০% ছাড়! কুপন কোড: WELCOME20',
  top_bar_text_en: '🎉 20% off on all products! Coupon code: WELCOME20',
  top_bar_enabled: true,
  logo_url: '',
  logo_size: 36,
  brand_name: '',
  brand_name_size: 18,
  hero_badge_bn: '🔥 সেরা ডিজিটাল প্রোডাক্ট প্ল্যাটফর্ম',
  hero_badge_en: '🔥 Best Digital Product Platform',
  hero_title1_bn: 'প্রিমিয়াম ডিজিটাল',
  hero_title1_en: 'Premium Digital',
  hero_title2_bn: 'প্রোডাক্ট ও সাবস্ক্রিপশন',
  hero_title2_en: 'Products & Subscriptions',
  hero_subtitle_bn: 'সবচেয়ে কম দামে প্রিমিয়াম সফটওয়্যার, AI টুলস, কোর্স এবং সাবস্ক্রিপশন পান। তাৎক্ষণিক ডেলিভারি ও ২৪/৭ সাপোর্ট।',
  hero_subtitle_en: 'Get premium software, AI tools, courses and subscriptions at the lowest prices. Instant delivery & 24/7 support.',
  pages_enabled: { home: true, shop: true, howToBuy: true, trackOrder: true, reviews: true, about: true, blog: true, contact: true, legal: true },
  dark_mode_default: true,
  whatsapp_number: '',
  sale_booster_enabled: true,
  hero_explore_link: '/courses',
  hero_video_link: '/about',
  hero_stat1_label: 'শিক্ষার্থী',
  hero_stat1_value: '১০k+',
  hero_stat2_label: 'গড় রেটিং',
  hero_stat2_value: '৪.৯',
  hero_stat3_label: 'কোর্স',
  hero_stat3_value: '৫০+',
  hero_stat4_label: 'মানিব্যাক গ্যারান্টি',
  hero_stat4_value: '১০০% স্যাটিসফ্যাকশন',
  hero_banner_badge: 'জনপ্রিয় কোর্স',
  hero_banner_title: 'ফুল স্ট্যাক ওয়েব ডেভেলপমেন্ট',
  hero_banner_subtitle: 'শূন্য থেকে শুরু করে প্রফেশনাল ডেভেলপার হওয়ার সম্পূর্ণ গাইডলাইন।',
  hero_banner_price: '৳৪৫০০',
  hero_banner_link: '/courses',
  hero_banner_image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
  hero_media_type: 'image',
  hero_type: 'template',
  hero_custom_html_light: '',
  hero_custom_html_dark: '',
};

// No cache — always fresh from DB
export const invalidateSiteSettings = () => {};

const getInitialSettings = (): GeneralSettings => {
  try {
    const cached = localStorage.getItem('site_general_settings');
    if (cached) return { ...defaultSettings, ...JSON.parse(cached) };
  } catch {}
  return defaultSettings;
};

export const useGeneralSettings = () => {
  const [settings, setSettings] = useState<GeneralSettings>(getInitialSettings);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('site_settings').select('value').eq('key', 'general_settings').maybeSingle();
    const fresh = data?.value ? { ...defaultSettings, ...(data.value as any) } : defaultSettings;
    setSettings(fresh);
    localStorage.setItem('site_general_settings', JSON.stringify(fresh));
    setLoading(false);
  }, []);

  const refetch = fetch;

  useEffect(() => { fetch(); }, []);

  return { settings, loading, refetch };
};
