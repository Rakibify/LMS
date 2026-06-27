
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
