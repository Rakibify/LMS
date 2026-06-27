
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
