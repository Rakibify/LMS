
CREATE POLICY "Public can read offer products"
ON public.site_settings
FOR SELECT
USING (key = 'offer_products');

INSERT INTO public.site_settings (key, value) VALUES ('offer_products', '[]'::jsonb)
ON CONFLICT (key) DO NOTHING;
