
CREATE POLICY "Public can read flash deal products"
ON public.site_settings
FOR SELECT
USING (key = 'flash_deal_products');

INSERT INTO public.site_settings (key, value) VALUES ('flash_deal_products', '[]'::jsonb)
ON CONFLICT (key) DO NOTHING;
