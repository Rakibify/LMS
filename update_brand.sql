UPDATE public.site_settings 
SET value = value || '{"brand_name": "Ah Digital"}'::jsonb 
WHERE key = 'general_settings';
