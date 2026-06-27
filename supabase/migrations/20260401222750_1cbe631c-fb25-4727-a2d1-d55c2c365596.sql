
-- Allow public to read general_settings
CREATE POLICY "Public can read general settings"
ON public.site_settings
FOR SELECT
USING (key = 'general_settings');

-- Insert default general_settings if not exists
INSERT INTO public.site_settings (key, value) VALUES (
  'general_settings',
  '{
    "top_bar_text_bn": "🎉 সকল প্রোডাক্টে ২০% ছাড়! কুপন কোড: WELCOME20",
    "top_bar_text_en": "🎉 20% off on all products! Coupon code: WELCOME20",
    "top_bar_enabled": true,
    "logo_url": "",
    "logo_size": 36,
    "brand_name": "Sohoj Solution bd",
    "brand_name_size": 18,
    "hero_badge_bn": "🔥 সেরা ডিজিটাল প্রোডাক্ট প্ল্যাটফর্ম",
    "hero_badge_en": "🔥 Best Digital Product Platform",
    "hero_title1_bn": "প্রিমিয়াম ডিজিটাল",
    "hero_title1_en": "Premium Digital",
    "hero_title2_bn": "প্রোডাক্ট ও সাবস্ক্রিপশন",
    "hero_title2_en": "Products & Subscriptions",
    "hero_subtitle_bn": "সবচেয়ে কম দামে প্রিমিয়াম সফটওয়্যার, AI টুলস, কোর্স এবং সাবস্ক্রিপশন পান। তাৎক্ষণিক ডেলিভারি ও ২৪/৭ সাপোর্ট।",
    "hero_subtitle_en": "Get premium software, AI tools, courses and subscriptions at the lowest prices. Instant delivery & 24/7 support.",
    "pages_enabled": {
      "home": true,
      "shop": true,
      "howToBuy": true,
      "trackOrder": true,
      "reviews": true,
      "about": true,
      "blog": true,
      "contact": true,
      "legal": true
    },
    "dark_mode_default": true
  }'::jsonb
) ON CONFLICT (key) DO NOTHING;
