
CREATE POLICY "Public can read nagorikpay settings" ON public.site_settings FOR SELECT USING (key = 'nagorikpay');
