-- ============================================================
-- Run this in Supabase SQL Editor
-- ============================================================

-- MENU ITEMS
INSERT INTO public.menu_items (id, label_bn, label_en, url, page_id, parent_id, sort_order, is_visible, open_in_new_tab) VALUES
('b4113c08-cc77-42c9-adf7-df0299f5f553','হোম','Home','/',NULL,NULL,1,true,false),
('62e001e7-b570-450e-8a34-5c06dc9c05ad','শপ','Shop','/shop',NULL,NULL,2,true,false),
('3053ddba-7457-44d0-9a29-34a8b9c827f8','কিভাবে কিনবেন','How to Buy','/how-to-buy',NULL,NULL,3,true,false),
('6ca525e5-7cc3-4ecb-9090-fc3dd82e523a','ব্লগ','Blog','/blog',NULL,NULL,4,true,false),
('8f846c07-8c2b-4646-b252-4f5275075090','অর্ডার ট্র্যাক','Track Order','/track-order',NULL,NULL,5,true,false),
('f514cc1a-3d80-4eca-b66b-740d9c97afe9','আমাদের সম্পর্কে','About','/about',NULL,NULL,6,true,false),
('c634a48f-0d90-4022-81f7-8afcb78ef6dc','যোগাযোগ','Contact','/contact',NULL,NULL,7,true,false),
('a1b2c3d4-0000-0000-0000-000000000001','আইনি','Legal',NULL,NULL,NULL,8,true,false)
ON CONFLICT (id) DO NOTHING;

-- Legal sub-items (inserted after parent)
INSERT INTO public.menu_items (id, label_bn, label_en, url, page_id, parent_id, sort_order, is_visible, open_in_new_tab) VALUES
('764834e7-3f1c-4086-bfd9-9160d098680e','শর্তাবলী','Terms & Conditions','/terms',NULL,'a1b2c3d4-0000-0000-0000-000000000001',1,true,false),
('4a547e5f-b7f7-4653-a7f5-af9332c8bb3e','প্রাইভেসি পলিসি','Privacy Policy','/privacy',NULL,'a1b2c3d4-0000-0000-0000-000000000001',2,true,false),
('1417ca67-e74d-4130-82a1-3d2b9a77d89f','রিফান্ড পলিসি','Refund Policy','/refund',NULL,'a1b2c3d4-0000-0000-0000-000000000001',3,true,false)
ON CONFLICT (id) DO NOTHING;

-- SITE SETTINGS (UPDATE existing rows, INSERT new ones)
INSERT INTO public.site_settings (id, key, value) VALUES
('d4752530-ba1b-4fb9-99eb-3044d1e8e4c4','facebook_pixel','{"access_token":"","enabled":false,"pixel_id":"","test_event_code":""}'),
('ab940d0e-119b-4df3-b8cf-59cde3396799','piprapay','{"api_key":"","enabled":false}'),
('821c0ddf-15ca-40e6-b9e1-a4d9cafbc542','video_tutorials','[]'),
('e1001248-061c-4ab8-abe8-78280c855e2f','top_brands','[]'),
('3ea8a8c2-cd8b-4ac9-971f-28ec1bc10004','special_offer_products','["6daa7815-17e3-4f49-8fe4-068456dfd43f","96df69ef-509b-4ce3-8a54-23fbf40e4483","a8d411be-a683-4fa4-949b-03ebe5a71af7","006b1159-428e-4ab6-8505-87731a94846e"]'),
('3246824d-67e3-4058-b9fc-6c668190e225','flash_deal_products','["6daa7815-17e3-4f49-8fe4-068456dfd43f","24b3990e-bcf4-4230-82e0-5c3c9ac9c7c2","f4d25532-0675-4739-906f-4c7b7c68c98b","dbc959bd-95dc-44e8-acb8-b469b7e366ef"]'),
('3ea5c865-12b6-4468-a575-bcfbbcffadee','offer_products','["e3bb0343-fcda-4cb0-a49b-da243fefd706","5a2c5ed7-f33d-4133-a3a9-7cb9fdc61832","9ceaff11-8bdb-4568-ba35-1bfd29a53c06","0a68f699-c37a-4647-a5a0-142d5072ebff"]'),
('4c9e0247-ce99-4778-9458-af13d8334ba2','nagorikpay','{"api_key":"aeSXnD7IAoxJyA49CB70wUdoMrFAzjD13sfDEckvHxUiukVzIN","enabled":true}'),
('df15893e-85a5-441b-9fe0-cc8c50da36b4','custom_sections','[{"color":"primary","id":"wp-themes","is_active":true,"product_ids":["9239b040-b7f5-4a8d-827f-1784a112a116","2fd04703-128a-46cd-adf9-9bbd9912763c","69052bec-d7a5-4567-8165-489e37f46c28","a0594a1e-ed85-43c4-be40-1993987dd658"],"title_bn":"ওয়ার্ডপ্রেস থিম","title_en":"WordPress Themes","view_more_category":"wordpress"},{"color":"accent","id":"wp-plugins","is_active":true,"product_ids":["30f0986c-d76a-4b52-b412-7cd62580e4c5","14b0495c-b35b-4287-ba82-4bec51ef3634","40f81969-869d-4792-bdcc-eb5c6e33eafc","8113ad0e-30e7-4d9d-a774-55e67ee9f04f"],"title_bn":"ওয়ার্ডপ্রেস প্লাগইন","title_en":"WordPress Plugins","view_more_category":"wordpress"},{"color":"destructive","id":"free-fire","is_active":true,"product_ids":["da63f4ef-5a30-44c6-8eee-9530b1c70c7a","72272a3e-db01-4c56-ab52-48e603e6e027","2182feaa-814b-4ead-8a79-7e4cdcd1b5f7","c99bd4bb-a458-409b-8901-2fd8d3467fa5"],"title_bn":"ফ্রি ফায়ার ডায়মন্ড","title_en":"Free Fire Diamond","view_more_category":"free-fire"}]'),
('948b7758-b9d5-48bd-b81a-675fa2106dd1','seo_settings','{"bing_verification":"","default_description":"প্রিমিয়াম ডিজিটাল প্রোডাক্ট ও সাবস্ক্রিপশন সবচেয়ে কম দামে। তাৎক্ষণিক ডেলিভারি ও ২৪/৭ সাপোর্ট।","default_keywords":"digital products, premium subscription, chatgpt, canva pro, netflix, bangladesh, ডিজিটাল প্রোডাক্ট","default_og_image":"","default_title":"Sohoj Solution bd","favicon_url":"","google_verification":"","pages":{"about":{"canonical_url":"","description":"","keywords":"","og_description":"","og_image":"","og_title":"","title":"আমাদের সম্পর্কে"},"blog":{"canonical_url":"","description":"","keywords":"","og_description":"","og_image":"","og_title":"","title":"ব্লগ"},"contact":{"canonical_url":"","description":"","keywords":"","og_description":"","og_image":"","og_title":"","title":"যোগাযোগ"},"home":{"canonical_url":"","description":"","keywords":"","og_description":"","og_image":"","og_title":"","title":""},"shop":{"canonical_url":"","description":"","keywords":"","og_description":"","og_image":"","og_title":"","title":"শপ"}},"structured_data":"","title_suffix":" | Sohoj Solution bd"}'),
('f8aadb34-3edb-4da8-be41-ba726d56d62c','footer_settings','{"about_text_bn":"সবচেয়ে কম দামে প্রিমিয়াম ডিজিটাল প্রোডাক্ট ও সাবস্ক্রিপশন। তাৎক্ষণিক ডেলিভারি ও ২৪/৭ সাপোর্ট।","about_text_en":"Premium digital products & subscriptions at the lowest prices. Instant delivery & 24/7 support.","contact_address_bn":"ঢাকা, বাংলাদেশ","contact_address_en":"Dhaka, Bangladesh","contact_email":"support@sohojsolutionbd.com","contact_telegram":"@sohojsolutionbd","copyright_text":"© 2026 Sohoj Solution bd. All Rights Reserved.","legal_links":[{"label_bn":"শর্তাবলী","label_en":"Terms & Conditions","path":"/terms"},{"label_bn":"প্রাইভেসি পলিসি","label_en":"Privacy Policy","path":"/privacy"},{"label_bn":"রিফান্ড পলিসি","label_en":"Refund Policy","path":"/refund"}],"quick_links":[{"label_bn":"শপ","label_en":"Shop","path":"/shop"},{"label_bn":"কিভাবে কিনবেন","label_en":"How to Buy","path":"/how-to-buy"},{"label_bn":"আমাদের সম্পর্কে","label_en":"About Us","path":"/about"},{"label_bn":"ব্লগ","label_en":"Blog","path":"/blog"},{"label_bn":"যোগাযোগ","label_en":"Contact","path":"/contact"}],"social_links":{"facebook":"","instagram":"","telegram":"","tiktok":"","whatsapp":"","youtube":""}}'),
('120b4421-4913-4a44-8ddc-e6018a1212fa','general_settings','{"brand_name":"Sohoj Solution bd","brand_name_size":18,"dark_mode_default":true,"hero_badge_bn":"🔥 সেরা ডিজিটাল প্রোডাক্ট প্ল্যাটফর্ম","hero_badge_en":"🔥 Best Digital Product Platform","hero_subtitle_bn":"সবচেয়ে কম দামে প্রিমিয়াম সফটওয়্যার, AI টুলস, কোর্স এবং সাবস্ক্রিপশন পান। তাৎক্ষণিক ডেলিভারি ও ২৪/৭ সাপোর্ট।","hero_subtitle_en":"Get premium software, AI tools, courses and subscriptions at the lowest prices. Instant delivery & 24/7 support.","hero_title1_bn":"প্রিমিয়াম ডিজিটাল","hero_title1_en":"Premium Digital","hero_title2_bn":"প্রোডাক্ট ও সাবস্ক্রিপশন","hero_title2_en":"Products & Subscriptions","logo_size":36,"logo_url":"","pages_enabled":{"about":true,"blog":true,"contact":true,"home":true,"howToBuy":true,"legal":true,"reviews":true,"shop":true,"trackOrder":true},"sale_booster_enabled":true,"top_bar_enabled":true,"top_bar_text_bn":"সকল প্রোডাক্টে ৩০% ছাড়! কুপন কোড: WELCOME20","top_bar_text_en":" 30% off on all products! Coupon code: WELCOME20","whatsapp_number":""}')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

