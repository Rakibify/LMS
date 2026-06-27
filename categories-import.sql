-- ============================================================
-- Categories Import from Lovable to Supabase
-- Run this in your Supabase SQL Editor
-- ============================================================

INSERT INTO public.categories (id, name, name_bn, slug, is_active, sort_order, created_at, updated_at) VALUES
('04cca795-b890-4c3b-86dd-4284d11710ad', 'AI Tools', 'AI টুলস', 'ai-tools', true, 1, now(), now()),
('6a14bb0f-0ad0-45ef-b1d8-d74a905beb05', 'Design Tools', 'ডিজাইন টুলস', 'design-tools', true, 2, now(), now()),
('c23c52a3-4b4c-4f8b-8b05-dbceaa968249', 'Streaming', 'স্ট্রিমিং', 'streaming', true, 3, now(), now()),
('8b41a5a1-8a27-4828-a7f0-2f5f524d2e45', 'WordPress', 'ওয়ার্ডপ্রেস', 'wordpress', true, 4, now(), now()),
('25cd786a-94f2-4514-83da-138ea951574b', 'Software', 'সফটওয়্যার', 'software', true, 5, now(), now()),
('0f61a145-c36b-4387-8b7c-bec35df0419c', 'Digital Products', 'ডিজিটাল প্রোডাক্টস', 'digital-products', true, 6, now(), now()),
('ee078d7e-a3a6-4a58-8d0b-aae16b8b0d6d', 'Communication', 'কমিউনিকেশন', 'communication', true, 7, now(), now()),
('9704e996-7429-4a4d-b6d6-e477d85d0bce', 'Marketing', 'মার্কেটিং', 'marketing', true, 8, now(), now());

-- Verify import
SELECT COUNT(*) as total_categories FROM public.categories;
SELECT * FROM public.categories ORDER BY sort_order;
