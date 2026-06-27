CREATE POLICY "Public can read custom sections"
ON public.site_settings
FOR SELECT
USING (key = 'custom_sections');