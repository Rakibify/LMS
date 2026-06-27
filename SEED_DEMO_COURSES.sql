-- ============================================================
-- SEED DEMO COURSES
-- Run this script in your Supabase SQL Editor to insert demo courses
-- ============================================================

INSERT INTO public.courses (
  title, 
  slug, 
  description, 
  price, 
  original_price, 
  category, 
  thumbnail_url, 
  instructor_name, 
  instructor_photo_url, 
  is_active, 
  is_featured,
  course_duration,
  rating,
  learning_outcomes
) VALUES 
(
  'Story to Screen - এআই দিয়ে খাঁটি দেশীয় টিভিসি মেকিং', 
  'story-to-screen-ai-tvc', 
  'এআই (AI) দিয়ে বানান প্রিমিয়াম টিভি কমার্শিয়াল (TVC)! কমপ্লিট শর্ট কোর্স', 
  499, 
  1500, 
  'Video Editing', 
  'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 
  'AI Expert', 
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  true, 
  true,
  '2.5 Hours',
  4.9,
  '["10 Classes", "2 Projects"]'::jsonb
),
(
  'চাকরির পাশাপাশি বিজনেস - ৫২ সপ্তাহের গাইডলাইন', 
  'job-and-business-guideline', 
  'আপনার ৯-৫ টার চাকরির পাশাপাশি শুরু করুন নিজের বিজনেস!', 
  499, 
  5000, 
  'Business', 
  'https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 
  'Business Mentor', 
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  true, 
  true,
  '4 Hours',
  4.8,
  '["15 Classes", "1 Masterplan"]'::jsonb
),
(
  'ChatGPT AI Design Masterclass', 
  'chatgpt-ai-design-masterclass', 
  'AI Design ও Brand Building-এর নতুন যুগ: শুধু প্রম্পট নয়, শিখুন প্রফেশনাল ডিজাইন প্রিন্সিপাল।', 
  499, 
  2500, 
  'Design', 
  'https://images.unsplash.com/photo-1677442136019-21780ecad995?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80', 
  'Design Expert', 
  'https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
  true, 
  true,
  '3 Hours',
  5.0,
  '["12 Classes", "1 Portfolio"]'::jsonb
);
