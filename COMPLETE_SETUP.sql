-- ============================================================
-- COMPLETE DATABASE SETUP - New Supabase Project
-- Run this entire script in SQL Editor
-- ============================================================

-- 1. ENUM
CREATE TYPE public.app_role AS ENUM ('admin', 'user', 'super_admin');

-- 2. TIMESTAMP HELPER
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql SET search_path = public;

-- 3. PROFILES
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT, phone TEXT, avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 4. USER ROLES
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'user',
  permissions jsonb NOT NULL DEFAULT '{}'
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 5. FUNCTIONS
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND (role = _role OR (role = 'super_admin' AND _role = 'admin')));
$$;

CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _permission text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND (role = 'super_admin' OR (role = 'admin' AND (permissions->>_permission)::boolean = true)));
$$;

-- 6. USER ROLES RLS
CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin') OR user_id = auth.uid());
CREATE POLICY "Admins can insert roles" ON public.user_roles FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update roles" ON public.user_roles FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete roles" ON public.user_roles FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 7. AUTO-CREATE PROFILE ON SIGNUP
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name) VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', NEW.email));
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 8. PRODUCTS
CREATE TABLE public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL, name_bn TEXT, slug TEXT NOT NULL UNIQUE,
  description TEXT, price NUMERIC NOT NULL DEFAULT 0, original_price NUMERIC,
  category TEXT NOT NULL DEFAULT 'general', image_url TEXT,
  images TEXT[] DEFAULT '{}',
  features JSONB DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true, is_featured BOOLEAN NOT NULL DEFAULT false,
  stock INTEGER DEFAULT -1, download_url TEXT, delivery_type TEXT NOT NULL DEFAULT 'auto',
  badge TEXT, rating NUMERIC DEFAULT 4.5, reviews INTEGER DEFAULT 0, sold INTEGER DEFAULT 0,
  requires_email_access BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Admins can insert products" ON public.products FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update products" ON public.products FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete products" ON public.products FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX idx_products_slug ON public.products (slug);
CREATE INDEX idx_products_category ON public.products (category);

-- 9. CATEGORIES
CREATE TABLE public.categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL, name_bn TEXT, slug TEXT NOT NULL UNIQUE,
  icon TEXT, image_url TEXT, badge TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0, is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Admins can insert categories" ON public.categories FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update categories" ON public.categories FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete categories" ON public.categories FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON public.categories FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 10. ORDERS
CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  pp_id TEXT UNIQUE, user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL, customer_email TEXT, customer_phone TEXT NOT NULL,
  amount NUMERIC NOT NULL, currency TEXT NOT NULL DEFAULT 'BDT',
  status TEXT NOT NULL DEFAULT 'pending',
  items JSONB DEFAULT '[]'::jsonb, metadata JSONB DEFAULT '{}'::jsonb, payment_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow inserts" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow updates" ON public.orders FOR UPDATE USING (true);
CREATE POLICY "Allow public read" ON public.orders FOR SELECT USING (true);
CREATE POLICY "Admins can delete orders" ON public.orders FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;

-- 11. PAYMENT METHODS
CREATE TABLE public.payment_methods (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL, name_bn TEXT, account_number TEXT NOT NULL,
  account_type TEXT NOT NULL DEFAULT 'personal', logo_url TEXT,
  instructions TEXT, instructions_bn TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true, sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view payment methods" ON public.payment_methods FOR SELECT USING (true);
CREATE POLICY "Admins can insert payment methods" ON public.payment_methods FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update payment methods" ON public.payment_methods FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete payment methods" ON public.payment_methods FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_payment_methods_updated_at BEFORE UPDATE ON public.payment_methods FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 12. SITE SETTINGS
CREATE TABLE public.site_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE, value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage settings" ON public.site_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Public read general_settings" ON public.site_settings FOR SELECT USING (key = 'general_settings');
CREATE POLICY "Public read facebook_pixel" ON public.site_settings FOR SELECT USING (key = 'facebook_pixel');
CREATE POLICY "Public read special_offer_products" ON public.site_settings FOR SELECT USING (key = 'special_offer_products');
CREATE POLICY "Public read offer_products" ON public.site_settings FOR SELECT USING (key = 'offer_products');
CREATE POLICY "Public read flash_deal_products" ON public.site_settings FOR SELECT USING (key = 'flash_deal_products');
CREATE POLICY "Public read video_tutorials" ON public.site_settings FOR SELECT USING (key = 'video_tutorials');
CREATE POLICY "Public read top_brands" ON public.site_settings FOR SELECT USING (key = 'top_brands');
CREATE POLICY "Public read nagorikpay" ON public.site_settings FOR SELECT USING (key = 'nagorikpay');
CREATE POLICY "Public read footer_settings" ON public.site_settings FOR SELECT USING (key = 'footer_settings');
CREATE POLICY "Public read seo_settings" ON public.site_settings FOR SELECT USING (key = 'seo_settings');
CREATE POLICY "Public read custom_sections" ON public.site_settings FOR SELECT USING (key = 'custom_sections');
CREATE POLICY "Public read coupons" ON public.site_settings FOR SELECT USING (key = 'coupons');
CREATE POLICY "Public read about_page" ON public.site_settings FOR SELECT USING (key = 'about_page');
CREATE POLICY "Public read smtp" ON public.site_settings FOR SELECT USING (key = 'smtp');
CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.site_settings (key, value) VALUES
  ('smtp', '{"host":"","port":587,"user":"","password":"","from_email":"","from_name":"","enabled":false}'::jsonb),
  ('facebook_pixel', '{"pixel_id":"","enabled":false}'::jsonb),
  ('piprapay', '{"api_key":"","enabled":false}'::jsonb),
  ('nagorikpay', '{"api_key":"","enabled":false}'::jsonb),
  ('special_offer_products', '[]'::jsonb),
  ('offer_products', '[]'::jsonb),
  ('flash_deal_products', '[]'::jsonb),
  ('video_tutorials', '[]'::jsonb),
  ('top_brands', '[]'::jsonb),
  ('custom_sections', '[]'::jsonb),
  ('coupons', '[]'::jsonb),
  ('webhut_api', '{"business_email":"","plan":"","plan_start_date":"","plan_expiry_date":"","selected_products":[],"api_number":"","secret_code":"","anon_number":"","license_id":"","cookies_record":""}'::jsonb),
  ('about_page', '{"title_bn":"আমাদের সম্পর্কে","title_en":"About Us","desc_bn":"","desc_en":"","boxes":[]}'::jsonb),
  ('general_settings', '{"top_bar_text_bn":"🎉 সকল প্রোডাক্টে ২০% ছাড়! কুপন কোড: WELCOME20","top_bar_text_en":"🎉 20% off on all products! Coupon code: WELCOME20","top_bar_enabled":true,"logo_url":"","logo_size":36,"brand_name":"Sohoj Solution bd","brand_name_size":18,"dark_mode_default":true,"sale_booster_enabled":true,"whatsapp_number":""}'::jsonb),
  ('seo_settings', '{"favicon_url":"","default_title":"Sohoj Solution bd","title_suffix":" | Sohoj Solution bd","default_description":"Premium digital products.","default_keywords":"digital products, sohoj solution bd","default_og_image":"","google_verification":"","bing_verification":"","structured_data":"","pages":{}}'::jsonb),
  ('footer_settings', '{"about_text_bn":"সবচেয়ে কম দামে প্রিমিয়াম ডিজিটাল প্রোডাক্ট।","about_text_en":"Premium digital products at lowest prices.","copyright_text":"© 2026 Sohoj Solution bd. All Rights Reserved.","social_links":{"facebook":"","whatsapp":"","instagram":"","youtube":"","telegram":"","tiktok":""},"quick_links":[],"legal_links":[],"contact_email":"","contact_telegram":"","contact_address_bn":"","contact_address_en":""}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- 13. SUBSCRIBERS
CREATE TABLE public.subscribers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE, name TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  subscribed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  unsubscribed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can subscribe" ON public.subscribers FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can view subscribers" ON public.subscribers FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update subscribers" ON public.subscribers FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete subscribers" ON public.subscribers FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_subscribers_updated_at BEFORE UPDATE ON public.subscribers FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 14. BLOG POSTS
CREATE TABLE public.blog_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title_bn TEXT NOT NULL DEFAULT '', title_en TEXT NOT NULL DEFAULT '',
  excerpt_bn TEXT DEFAULT '', excerpt_en TEXT DEFAULT '',
  content_bn TEXT DEFAULT '', content_en TEXT DEFAULT '',
  tag TEXT DEFAULT '', image_url TEXT DEFAULT '',
  gradient TEXT DEFAULT 'from-violet-900/30 to-purple-900/30',
  read_time TEXT DEFAULT '5 min',
  is_published BOOLEAN NOT NULL DEFAULT false, published_at TIMESTAMPTZ,
  meta_title TEXT DEFAULT '', meta_description TEXT DEFAULT '',
  meta_keywords TEXT DEFAULT '', og_image TEXT DEFAULT '', canonical_url TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view published posts" ON public.blog_posts FOR SELECT USING (is_published = true);
CREATE POLICY "Admins can manage posts" ON public.blog_posts FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_blog_posts_updated_at BEFORE UPDATE ON public.blog_posts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 15. PAGES
CREATE TABLE public.pages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title_bn TEXT NOT NULL DEFAULT '', title_en TEXT NOT NULL DEFAULT '',
  slug TEXT NOT NULL UNIQUE,
  content_bn TEXT DEFAULT '', content_en TEXT DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT false,
  meta_title TEXT DEFAULT '', meta_description TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view published pages" ON public.pages FOR SELECT USING (is_published = true);
CREATE POLICY "Admins can manage pages" ON public.pages FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_pages_updated_at BEFORE UPDATE ON public.pages FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 16. MENU ITEMS
CREATE TABLE public.menu_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  label_bn TEXT NOT NULL DEFAULT '', label_en TEXT NOT NULL DEFAULT '',
  url TEXT DEFAULT '', page_id UUID REFERENCES public.pages(id) ON DELETE SET NULL,
  parent_id UUID REFERENCES public.menu_items(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true, open_in_new_tab BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view visible menu items" ON public.menu_items FOR SELECT USING (is_visible = true);
CREATE POLICY "Admins can manage menu items" ON public.menu_items FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_menu_items_updated_at BEFORE UPDATE ON public.menu_items FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 17. PRODUCT REVIEWS
CREATE TABLE public.product_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  reviewer_name TEXT NOT NULL, reviewer_name_en TEXT,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT NOT NULL, review_text_en TEXT,
  is_default BOOLEAN NOT NULL DEFAULT false,
  is_approved BOOLEAN NOT NULL DEFAULT true,
  customer_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view approved reviews" ON public.product_reviews FOR SELECT USING (is_approved = true);
CREATE POLICY "Anyone can submit review" ON public.product_reviews FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can manage reviews" ON public.product_reviews FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 18. STORAGE BUCKETS
INSERT INTO storage.buckets (id, name, public) VALUES
  ('site-images', 'site-images', true),
  ('video-thumbnails', 'video-thumbnails', true),
  ('brand-images', 'brand-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public view site-images" ON storage.objects FOR SELECT USING (bucket_id = 'site-images');
CREATE POLICY "Admins upload site-images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'site-images' AND public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins update site-images" ON storage.objects FOR UPDATE USING (bucket_id = 'site-images' AND public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Admins delete site-images" ON storage.objects FOR DELETE USING (bucket_id = 'site-images' AND public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Public view video-thumbnails" ON storage.objects FOR SELECT USING (bucket_id = 'video-thumbnails');
CREATE POLICY "Admins upload video-thumbnails" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'video-thumbnails' AND public.has_role(auth.uid(), 'admin'::public.app_role));
CREATE POLICY "Public view brand-images" ON storage.objects FOR SELECT USING (bucket_id = 'brand-images');
CREATE POLICY "Admins upload brand-images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'brand-images' AND public.has_role(auth.uid(), 'admin'::public.app_role));

-- ============================================================
-- DONE! After running:
-- 1. Create admin user in Authentication > Users
-- 2. Run: UPDATE public.user_roles SET role = 'super_admin'
--         WHERE user_id = (SELECT id FROM auth.users WHERE email = 'YOUR_EMAIL');
-- 3. Run insert_products.sql to add products
-- 4. Run categories-import.sql to add categories
-- 5. Update .env with new project URL and anon key
-- ============================================================
