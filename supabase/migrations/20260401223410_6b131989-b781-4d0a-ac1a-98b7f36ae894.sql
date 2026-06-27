
-- Allow public to read special_offer_products
CREATE POLICY "Public can read special offer products"
ON public.site_settings
FOR SELECT
USING (key = 'special_offer_products');

-- Insert default
INSERT INTO public.site_settings (key, value) VALUES ('special_offer_products', '[]'::jsonb)
ON CONFLICT (key) DO NOTHING;
