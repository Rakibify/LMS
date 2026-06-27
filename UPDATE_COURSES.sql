-- ============================================================
-- LMS SCHEMA UPDATE SCRIPT
-- Run this in your Supabase SQL Editor to add the new features
-- ============================================================

-- 1. Update `courses` table
ALTER TABLE public.courses
ADD COLUMN IF NOT EXISTS banner_image_url TEXT,
ADD COLUMN IF NOT EXISTS tagline TEXT,
ADD COLUMN IF NOT EXISTS course_level TEXT DEFAULT 'Beginner',
ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'Bengali',
ADD COLUMN IF NOT EXISTS course_duration TEXT,
ADD COLUMN IF NOT EXISTS full_description TEXT,
ADD COLUMN IF NOT EXISTS learning_outcomes JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS requirements JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS target_audience JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS instructor_photo_url TEXT,
ADD COLUMN IF NOT EXISTS instructor_designation TEXT,
ADD COLUMN IF NOT EXISTS instructor_email TEXT,
ADD COLUMN IF NOT EXISTS instructor_social JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS offer_start_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS offer_end_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS gallery_images JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS meta_title TEXT,
ADD COLUMN IF NOT EXISTS meta_description TEXT,
ADD COLUMN IF NOT EXISTS meta_keywords TEXT,
ADD COLUMN IF NOT EXISTS og_image TEXT,
ADD COLUMN IF NOT EXISTS canonical_url TEXT,
ADD COLUMN IF NOT EXISTS certificate_enabled BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS certificate_template TEXT,
ADD COLUMN IF NOT EXISTS certificate_title TEXT,
ADD COLUMN IF NOT EXISTS access_type TEXT DEFAULT 'lifetime',
ADD COLUMN IF NOT EXISTS access_expiry_days INTEGER,
ADD COLUMN IF NOT EXISTS visibility TEXT DEFAULT 'published',
ADD COLUMN IF NOT EXISTS related_courses JSONB DEFAULT '[]'::jsonb;

-- 2. Update `course_modules` table
ALTER TABLE public.course_modules
ADD COLUMN IF NOT EXISTS description TEXT;

-- 3. Update `course_lessons` table
ALTER TABLE public.course_lessons
ADD COLUMN IF NOT EXISTS lesson_type TEXT DEFAULT 'video', -- video, pdf, quiz, assignment, resource
ADD COLUMN IF NOT EXISTS content TEXT;

-- 4. Create `course_faqs` table
CREATE TABLE IF NOT EXISTS public.course_faqs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.course_faqs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view FAQs" ON public.course_faqs FOR SELECT USING (true);
CREATE POLICY "Admins can manage FAQs" ON public.course_faqs FOR ALL USING (public.has_role(auth.uid(), 'admin'));

DO $$ BEGIN
  CREATE TRIGGER update_course_faqs_updated_at BEFORE UPDATE ON public.course_faqs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- 5. Create `course_resources` table
CREATE TABLE IF NOT EXISTS public.course_resources (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  lesson_id UUID REFERENCES public.course_lessons(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.course_resources ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enrolled users can view resources" ON public.course_resources FOR SELECT USING (
  public.has_role(auth.uid(), 'admin') OR 
  EXISTS (SELECT 1 FROM public.course_enrollments WHERE course_id = course_resources.course_id AND user_id = auth.uid())
);
CREATE POLICY "Admins can manage resources" ON public.course_resources FOR ALL USING (public.has_role(auth.uid(), 'admin'));
