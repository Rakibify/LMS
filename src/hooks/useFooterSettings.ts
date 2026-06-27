import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface FooterSettings {
  about_text_bn: string;
  about_text_en: string;
  copyright_text: string;
  social_links: {
    facebook: string;
    whatsapp: string;
    instagram: string;
    youtube: string;
    telegram: string;
    tiktok: string;
  };
  quick_links: { label_bn: string; label_en: string; path: string }[];
  legal_links: { label_bn: string; label_en: string; path: string }[];
  contact_email: string;
  contact_telegram: string;
  contact_address_bn: string;
  contact_address_en: string;
}

export const defaultFooterSettings: FooterSettings = {
  about_text_bn: 'সবচেয়ে কম দামে প্রিমিয়াম ডিজিটাল প্রোডাক্ট ও সাবস্ক্রিপশন। তাৎক্ষণিক ডেলিভারি ও ২৪/৭ সাপোর্ট।',
  about_text_en: 'Premium digital products & subscriptions at the lowest prices. Instant delivery & 24/7 support.',
  copyright_text: '© 2026 Sohoj Solution bd. All Rights Reserved.',
  social_links: { facebook: '', whatsapp: '', instagram: '', youtube: '', telegram: '', tiktok: '' },
  quick_links: [
    { label_bn: 'শপ', label_en: 'Shop', path: '/shop' },
    { label_bn: 'কিভাবে কিনবেন', label_en: 'How to Buy', path: '/how-to-buy' },
    { label_bn: 'আমাদের সম্পর্কে', label_en: 'About Us', path: '/about' },
    { label_bn: 'ব্লগ', label_en: 'Blog', path: '/blog' },
    { label_bn: 'যোগাযোগ', label_en: 'Contact', path: '/contact' },
  ],
  legal_links: [
    { label_bn: 'শর্তাবলী', label_en: 'Terms & Conditions', path: '/terms' },
    { label_bn: 'প্রাইভেসি পলিসি', label_en: 'Privacy Policy', path: '/privacy' },
    { label_bn: 'রিফান্ড পলিসি', label_en: 'Refund Policy', path: '/refund' },
  ],
  contact_email: 'support@sohojsolutionbd.com',
  contact_telegram: '@sohojsolutionbd',
  contact_address_bn: 'ঢাকা, বাংলাদেশ',
  contact_address_en: 'Dhaka, Bangladesh',
};

// No cache — always fresh
export const invalidateFooterSettings = () => {};

export const useFooterSettings = () => {
  const [settings, setSettings] = useState<FooterSettings>(() => {
    try {
      const cached = localStorage.getItem('site_footer_settings');
      if (cached) return { ...defaultFooterSettings, ...JSON.parse(cached) };
    } catch {}
    return defaultFooterSettings;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('site_settings').select('value').eq('key', 'footer_settings').maybeSingle()
      .then(({ data }) => {
        const fresh = data?.value ? { ...defaultFooterSettings, ...(data.value as any) } : defaultFooterSettings;
        setSettings(fresh);
        localStorage.setItem('site_footer_settings', JSON.stringify(fresh));
        setLoading(false);
      });
  }, []);

  return { footerSettings: settings, loading };
};
