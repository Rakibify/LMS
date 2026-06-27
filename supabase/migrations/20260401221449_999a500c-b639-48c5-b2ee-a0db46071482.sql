
CREATE POLICY "Public can read pixel settings" ON public.site_settings
FOR SELECT USING (key = 'facebook_pixel');
