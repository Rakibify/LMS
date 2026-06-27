
CREATE POLICY "Public can read footer settings" ON public.site_settings FOR SELECT USING (key = 'footer_settings');
