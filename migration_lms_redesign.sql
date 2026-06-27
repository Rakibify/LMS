-- LMS Redesign Migration

-- 1. Add learn_settings to courses
ALTER TABLE public.courses 
ADD COLUMN IF NOT EXISTS learn_settings JSONB DEFAULT '{"show_gamification": true, "show_notes": true, "show_qa": true, "show_resources": true, "show_transcript": false, "learn_tabs_order": ["overview", "notes", "resources", "qa", "transcript"]}';

-- 2. Add video tracking to lesson_progress
ALTER TABLE public.lesson_progress
ADD COLUMN IF NOT EXISTS last_watched_position INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS watch_percentage INTEGER DEFAULT 0;

-- 3. Create user_gamification table
CREATE TABLE IF NOT EXISTS public.user_gamification (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    xp_points INTEGER DEFAULT 0,
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_learning_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- RLS for user_gamification
ALTER TABLE public.user_gamification ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own gamification stats" ON public.user_gamification FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own gamification stats" ON public.user_gamification FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own gamification stats" ON public.user_gamification FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 4. Create user_badges table
CREATE TABLE IF NOT EXISTS public.user_badges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    badge_name VARCHAR NOT NULL,
    awarded_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- RLS for user_badges
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own badges" ON public.user_badges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own badges" ON public.user_badges FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Function to handle streak calculation securely (called when lesson is completed or watched)
CREATE OR REPLACE FUNCTION update_user_streak(uid UUID)
RETURNS void AS $$
DECLARE
    last_date DATE;
    curr_date DATE := CURRENT_DATE;
BEGIN
    SELECT last_learning_date INTO last_date FROM public.user_gamification WHERE user_id = uid;
    
    IF last_date IS NULL THEN
        -- First time learning
        INSERT INTO public.user_gamification (user_id, xp_points, current_streak, longest_streak, last_learning_date)
        VALUES (uid, 10, 1, 1, curr_date)
        ON CONFLICT (user_id) DO UPDATE 
        SET current_streak = 1, longest_streak = GREATEST(public.user_gamification.longest_streak, 1), last_learning_date = curr_date, xp_points = public.user_gamification.xp_points + 10;
    ELSIF last_date = curr_date - INTERVAL '1 day' THEN
        -- Consecutive day
        UPDATE public.user_gamification 
        SET current_streak = current_streak + 1,
            longest_streak = GREATEST(longest_streak, current_streak + 1),
            last_learning_date = curr_date,
            xp_points = xp_points + 10
        WHERE user_id = uid;
    ELSIF last_date < curr_date - INTERVAL '1 day' THEN
        -- Streak broken
        UPDATE public.user_gamification 
        SET current_streak = 1,
            last_learning_date = curr_date,
            xp_points = xp_points + 10
        WHERE user_id = uid;
    ELSE
        -- Same day, just add XP, don't increment streak
        UPDATE public.user_gamification 
        SET xp_points = xp_points + 5
        WHERE user_id = uid;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
