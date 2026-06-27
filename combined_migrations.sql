
-- === 20260401205013_8e182a83-0a63-4699-8310-92772f987f05.sql ===

-- Create orders table
CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  pp_id TEXT UNIQUE,
  customer_name TEXT NOT NULL,
  customer_email TEXT,
  customer_phone TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  currency TEXT NOT NULL DEFAULT 'BDT',
  status TEXT NOT NULL DEFAULT 'pending',
  items JSONB DEFAULT '[]'::jsonb,
  metadata JSONB DEFAULT '{}'::jsonb,
  payment_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Public insert policy (edge function inserts without auth context)
CREATE POLICY "Allow edge function inserts"
ON public.orders
FOR INSERT
WITH CHECK (true);

-- Public update policy for webhook
CREATE POLICY "Allow edge function updates"
ON public.orders
FOR UPDATE
USING (true);

-- Public select for now (admin will read orders)
CREATE POLICY "Allow public read"
ON public.orders
FOR SELECT
USING (true);

-- Timestamp trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_orders_updated_at
BEFORE UPDATE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for orders
ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;

-- === 20260401213337_80018f28-ee96-42d7-91e5-8d77fc19ff18.sql ===

-- Create app_role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', NEW.email));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'user',
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- RLS for user_roles: only admins can manage roles
CREATE POLICY "Admins can view all roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') OR user_id = auth.uid());

CREATE POLICY "Admins can insert roles"
  ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update roles"
  ON public.user_roles FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete roles"
  ON public.user_roles FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Add user_id to orders table
ALTER TABLE public.orders ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- Update orders RLS: authenticated users can see their own orders
CREATE POLICY "Users can view their own orders"
  ON public.orders FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Admins can see all orders
CREATE POLICY "Admins can view all orders"
  ON public.orders FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Admins can update orders
CREATE POLICY "Admins can update all orders"
  ON public.orders FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Auto-assign 'user' role on signup
CREATE OR REPLACE FUNCTION public.handle_new_user_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created_role
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_role();

-- === 20260401215448_6f01ce18-b34c-4bd5-b025-e3a5c5d6f5e7.sql ===

-- Create products table
CREATE TABLE public.products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  price NUMERIC NOT NULL DEFAULT 0,
  original_price NUMERIC,
  category TEXT NOT NULL DEFAULT 'general',
  image_url TEXT,
  images TEXT[] DEFAULT '{}',
  features TEXT[] DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  stock INTEGER DEFAULT -1,
  download_url TEXT,
  delivery_type TEXT NOT NULL DEFAULT 'auto',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Public can read active products
CREATE POLICY "Anyone can view active products"
ON public.products FOR SELECT
USING (true);

-- Admins can insert
CREATE POLICY "Admins can insert products"
ON public.products FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Admins can update
CREATE POLICY "Admins can update products"
ON public.products FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Admins can delete
CREATE POLICY "Admins can delete products"
ON public.products FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Auto update timestamp
CREATE TRIGGER update_products_updated_at
BEFORE UPDATE ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Index for slug lookup
CREATE INDEX idx_products_slug ON public.products (slug);
CREATE INDEX idx_products_category ON public.products (category);

-- === 20260401220225_b9e369a1-a71c-46ec-82af-e9f6276aac7a.sql ===

-- Create categories table
CREATE TABLE public.categories (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  name_bn TEXT,
  slug TEXT NOT NULL UNIQUE,
  icon TEXT,
  image_url TEXT,
  badge TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Admins can insert categories" ON public.categories FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update categories" ON public.categories FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete categories" ON public.categories FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON public.categories FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Add extra fields to products
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS name_bn TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS badge TEXT;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS rating NUMERIC DEFAULT 4.5;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS reviews INTEGER DEFAULT 0;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS sold INTEGER DEFAULT 0;

-- === 20260401221118_8c787712-9734-4c1f-85aa-4045617a4cba.sql ===

-- Site settings table (key-value store for admin configs)
CREATE TABLE public.site_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view settings" ON public.site_settings FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert settings" ON public.site_settings FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update settings" ON public.site_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed default settings
INSERT INTO public.site_settings (key, value) VALUES
  ('smtp', '{"host": "", "port": 587, "user": "", "password": "", "from_email": "", "from_name": "", "enabled": false}'::jsonb),
  ('facebook_pixel', '{"pixel_id": "", "access_token": "", "test_event_code": "", "enabled": false}'::jsonb),
  ('piprapay', '{"api_key": "", "enabled": false}'::jsonb);

-- Payment methods table
CREATE TABLE public.payment_methods (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  name_bn TEXT,
  account_number TEXT NOT NULL,
  account_type TEXT NOT NULL DEFAULT 'personal',
  logo_url TEXT,
  instructions TEXT,
  instructions_bn TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active payment methods" ON public.payment_methods FOR SELECT USING (true);
CREATE POLICY "Admins can insert payment methods" ON public.payment_methods FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update payment methods" ON public.payment_methods FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete payment methods" ON public.payment_methods FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_payment_methods_updated_at BEFORE UPDATE ON public.payment_methods FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- === 20260401221449_999a500c-b639-48c5-b2ee-a0db46071482.sql ===

CREATE POLICY "Public can read pixel settings" ON public.site_settings
FOR SELECT USING (key = 'facebook_pixel');

-- === 20260401221917_a2ea9cd1-16f2-4c90-9957-ba0b981b99e0.sql ===

-- Add super_admin to app_role enum
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'super_admin';

-- Add permissions column to user_roles
ALTER TABLE public.user_roles ADD COLUMN IF NOT EXISTS permissions jsonb NOT NULL DEFAULT '{}';

-- === 20260401221941_0be4965e-5be7-4b78-bc5a-9632d08538d0.sql ===

-- Create has_permission function
CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _permission text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND (
        role = 'super_admin'
        OR (role = 'admin' AND (permissions->>_permission)::boolean = true)
      )
  )
$$;

-- Update has_role to treat super_admin as admin too
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id
      AND (role = _role OR (role = 'super_admin' AND _role = 'admin'))
  )
$$;

-- Upgrade existing admin to super_admin
UPDATE public.user_roles SET role = 'super_admin' WHERE role = 'admin';

-- === 20260401222341_c1cfff87-bb5d-4a6d-b4ed-c42b50c9c72b.sql ===

CREATE POLICY "Admins can delete orders" ON public.orders
FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- === 20260401222750_1cbe631c-fb25-4727-a2d1-d55c2c365596.sql ===

-- Allow public to read general_settings
CREATE POLICY "Public can read general settings"
ON public.site_settings
FOR SELECT
USING (key = 'general_settings');

-- Insert default general_settings if not exists
INSERT INTO public.site_settings (key, value) VALUES (
  'general_settings',
  '{
    "top_bar_text_bn": "ðŸŽ‰ à¦¸à¦•à¦² à¦ªà§à¦°à§‹à¦¡à¦¾à¦•à§à¦Ÿà§‡ à§¨à§¦% à¦›à¦¾à¦¡à¦¼! à¦•à§à¦ªà¦¨ à¦•à§‹à¦¡: WELCOME20",
    "top_bar_text_en": "ðŸŽ‰ 20% off on all products! Coupon code: WELCOME20",
    "top_bar_enabled": true,
    "logo_url": "",
    "logo_size": 36,
    "brand_name": "Sohoj Solution bd",
    "brand_name_size": 18,
    "hero_badge_bn": "ðŸ”¥ à¦¸à§‡à¦°à¦¾ à¦¡à¦¿à¦œà¦¿à¦Ÿà¦¾à¦² à¦ªà§à¦°à§‹à¦¡à¦¾à¦•à§à¦Ÿ à¦ªà§à¦²à§à¦¯à¦¾à¦Ÿà¦«à¦°à§à¦®",
    "hero_badge_en": "ðŸ”¥ Best Digital Product Platform",
    "hero_title1_bn": "à¦ªà§à¦°à¦¿à¦®à¦¿à¦¯à¦¼à¦¾à¦® à¦¡à¦¿à¦œà¦¿à¦Ÿà¦¾à¦²",
    "hero_title1_en": "Premium Digital",
    "hero_title2_bn": "à¦ªà§à¦°à§‹à¦¡à¦¾à¦•à§à¦Ÿ à¦“ à¦¸à¦¾à¦¬à¦¸à§à¦•à§à¦°à¦¿à¦ªà¦¶à¦¨",
    "hero_title2_en": "Products & Subscriptions",
    "hero_subtitle_bn": "à¦¸à¦¬à¦šà§‡à¦¯à¦¼à§‡ à¦•à¦® à¦¦à¦¾à¦®à§‡ à¦ªà§à¦°à¦¿à¦®à¦¿à¦¯à¦¼à¦¾à¦® à¦¸à¦«à¦Ÿà¦“à¦¯à¦¼à§à¦¯à¦¾à¦°, AI à¦Ÿà§à¦²à¦¸, à¦•à§‹à¦°à§à¦¸ à¦à¦¬à¦‚ à¦¸à¦¾à¦¬à¦¸à§à¦•à§à¦°à¦¿à¦ªà¦¶à¦¨ à¦ªà¦¾à¦¨à¥¤ à¦¤à¦¾à§Žà¦•à§à¦·à¦£à¦¿à¦• à¦¡à§‡à¦²à¦¿à¦­à¦¾à¦°à¦¿ à¦“ à§¨à§ª/à§­ à¦¸à¦¾à¦ªà§‹à¦°à§à¦Ÿà¥¤",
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

-- === 20260401223410_6b131989-b781-4d0a-ac1a-98b7f36ae894.sql ===

-- Allow public to read special_offer_products
CREATE POLICY "Public can read special offer products"
ON public.site_settings
FOR SELECT
USING (key = 'special_offer_products');

-- Insert default
INSERT INTO public.site_settings (key, value) VALUES ('special_offer_products', '[]'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- === 20260401223611_a15c87db-809c-4470-9640-0cb43ed60975.sql ===

CREATE POLICY "Public can read offer products"
ON public.site_settings
FOR SELECT
USING (key = 'offer_products');

INSERT INTO public.site_settings (key, value) VALUES ('offer_products', '[]'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- === 20260401223931_9024441b-3e21-4450-bfe8-86ed76dfb244.sql ===

CREATE POLICY "Public can read flash deal products"
ON public.site_settings
FOR SELECT
USING (key = 'flash_deal_products');

INSERT INTO public.site_settings (key, value) VALUES ('flash_deal_products', '[]'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- === 20260401224444_cbfe2f86-70ba-4887-8e31-ddd9d04b7517.sql ===

-- Storage bucket for video thumbnails
INSERT INTO storage.buckets (id, name, public) VALUES ('video-thumbnails', 'video-thumbnails', true);

-- Anyone can view thumbnails
CREATE POLICY "Public can view video thumbnails"
ON storage.objects FOR SELECT
USING (bucket_id = 'video-thumbnails');

-- Admins can upload thumbnails
CREATE POLICY "Admins can upload video thumbnails"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'video-thumbnails' AND public.has_role(auth.uid(), 'admin'::public.app_role));

-- Admins can update thumbnails
CREATE POLICY "Admins can update video thumbnails"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'video-thumbnails' AND public.has_role(auth.uid(), 'admin'::public.app_role));

-- Admins can delete thumbnails
CREATE POLICY "Admins can delete video thumbnails"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'video-thumbnails' AND public.has_role(auth.uid(), 'admin'::public.app_role));

-- Public read for video_tutorials setting
CREATE POLICY "Public can read video tutorials"
ON public.site_settings
FOR SELECT
USING (key = 'video_tutorials');

-- Initial data
INSERT INTO public.site_settings (key, value) VALUES ('video_tutorials', '[]'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- === 20260401232010_f127e37e-0073-475a-901e-4ff0f7af0055.sql ===

-- Storage bucket for brand images
INSERT INTO storage.buckets (id, name, public) VALUES ('brand-images', 'brand-images', true);

-- Anyone can view brand images
CREATE POLICY "Public can view brand images"
ON storage.objects FOR SELECT
USING (bucket_id = 'brand-images');

-- Admins can upload brand images
CREATE POLICY "Admins can upload brand images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'brand-images' AND public.has_role(auth.uid(), 'admin'::public.app_role));

-- Admins can update brand images
CREATE POLICY "Admins can update brand images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'brand-images' AND public.has_role(auth.uid(), 'admin'::public.app_role));

-- Admins can delete brand images
CREATE POLICY "Admins can delete brand images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'brand-images' AND public.has_role(auth.uid(), 'admin'::public.app_role));

-- Public read for top_brands setting
CREATE POLICY "Public can read top brands"
ON public.site_settings
FOR SELECT
USING (key = 'top_brands');

-- Initial data
INSERT INTO public.site_settings (key, value) VALUES ('top_brands', '[]'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- === 20260402060433_33dcc6b9-8025-4eda-aa0c-cba53dcc6b40.sql ===

CREATE TABLE public.subscribers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  subscribed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  unsubscribed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can subscribe" ON public.subscribers
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can view all subscribers" ON public.subscribers
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update subscribers" ON public.subscribers
  FOR UPDATE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete subscribers" ON public.subscribers
  FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_subscribers_updated_at
  BEFORE UPDATE ON public.subscribers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- === 20260402060935_c15c4d01-ddd0-4bcc-867a-1c1d631e2111.sql ===

CREATE TABLE public.blog_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title_bn TEXT NOT NULL DEFAULT '',
  title_en TEXT NOT NULL DEFAULT '',
  excerpt_bn TEXT DEFAULT '',
  excerpt_en TEXT DEFAULT '',
  content_bn TEXT DEFAULT '',
  content_en TEXT DEFAULT '',
  tag TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  gradient TEXT DEFAULT 'from-violet-900/30 to-purple-900/30',
  read_time TEXT DEFAULT '5 min',
  is_published BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMP WITH TIME ZONE,
  -- SEO fields
  meta_title TEXT DEFAULT '',
  meta_description TEXT DEFAULT '',
  meta_keywords TEXT DEFAULT '',
  og_image TEXT DEFAULT '',
  canonical_url TEXT DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published posts" ON public.blog_posts
  FOR SELECT USING (is_published = true);

CREATE POLICY "Admins can view all posts" ON public.blog_posts
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert posts" ON public.blog_posts
  FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update posts" ON public.blog_posts
  FOR UPDATE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete posts" ON public.blog_posts
  FOR DELETE TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_blog_posts_updated_at
  BEFORE UPDATE ON public.blog_posts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- === 20260402093701_ceeed946-56fd-4e17-bf56-662c088a02e7.sql ===

INSERT INTO storage.buckets (id, name, public) VALUES ('site-images', 'site-images', true);

CREATE POLICY "Anyone can view site images" ON storage.objects FOR SELECT USING (bucket_id = 'site-images');

CREATE POLICY "Admins can upload site images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'site-images' AND public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can update site images" ON storage.objects FOR UPDATE USING (bucket_id = 'site-images' AND public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can delete site images" ON storage.objects FOR DELETE USING (bucket_id = 'site-images' AND public.has_role(auth.uid(), 'admin'::public.app_role));

-- === 20260402095255_d0c9f186-9c4c-4584-90b1-3bce9d9fe598.sql ===

CREATE POLICY "Public can read nagorikpay settings" ON public.site_settings FOR SELECT USING (key = 'nagorikpay');

-- === 20260402100224_61c5afad-5112-480e-9844-7663dd0431f7.sql ===

CREATE POLICY "Public can read footer settings" ON public.site_settings FOR SELECT USING (key = 'footer_settings');

-- === 20260402101708_943fde38-ad22-4b46-92d9-19fd6901ba26.sql ===
CREATE POLICY "Public can read seo settings" ON public.site_settings FOR SELECT USING (key = 'seo_settings');
-- === 20260402103014_1c4fad48-7abd-47b1-ab36-0946684f3330.sql ===
CREATE POLICY "Public can read custom sections"
ON public.site_settings
FOR SELECT
USING (key = 'custom_sections');
-- === 20260403175026_6b2cb1f2-5525-4ca4-934f-a74828be3c88.sql ===

-- Custom Pages table
CREATE TABLE public.pages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title_bn TEXT NOT NULL DEFAULT '',
  title_en TEXT NOT NULL DEFAULT '',
  slug TEXT NOT NULL UNIQUE,
  content_bn TEXT DEFAULT '',
  content_en TEXT DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT false,
  meta_title TEXT DEFAULT '',
  meta_description TEXT DEFAULT '',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published pages" ON public.pages FOR SELECT USING (is_published = true);
CREATE POLICY "Admins can view all pages" ON public.pages FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can insert pages" ON public.pages FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update pages" ON public.pages FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete pages" ON public.pages FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_pages_updated_at BEFORE UPDATE ON public.pages FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Menu Items table
CREATE TABLE public.menu_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  label_bn TEXT NOT NULL DEFAULT '',
  label_en TEXT NOT NULL DEFAULT '',
  url TEXT DEFAULT '',
  page_id UUID REFERENCES public.pages(id) ON DELETE SET NULL,
  parent_id UUID REFERENCES public.menu_items(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  open_in_new_tab BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view visible menu items" ON public.menu_items FOR SELECT USING (is_visible = true);
CREATE POLICY "Admins can view all menu items" ON public.menu_items FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can insert menu items" ON public.menu_items FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can update menu items" ON public.menu_items FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can delete menu items" ON public.menu_items FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_menu_items_updated_at BEFORE UPDATE ON public.menu_items FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Add public read for menu_items (for navbar)
CREATE POLICY "Public can read menu settings" ON public.site_settings FOR SELECT USING (key = 'menu_settings');

-- === 20260404000001_reviews_and_features.sql ===
-- Product reviews table
CREATE TABLE IF NOT EXISTS public.product_reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  reviewer_name TEXT NOT NULL,
  reviewer_name_en TEXT,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT NOT NULL,
  review_text_en TEXT,
  is_default BOOLEAN NOT NULL DEFAULT false,
  is_approved BOOLEAN NOT NULL DEFAULT true,
  customer_email TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view approved reviews" ON public.product_reviews
  FOR SELECT USING (is_approved = true);

CREATE POLICY "Anyone can submit review" ON public.product_reviews
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Admins can manage reviews" ON public.product_reviews
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Add requires_email_access to products
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS requires_email_access BOOLEAN DEFAULT false;

