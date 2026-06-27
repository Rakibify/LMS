export interface Instructor {
  id: string;
  name: string;
  designation: string | null;
  bio: string | null;
  email: string | null;
  photo_url: string | null;
  social_links: {
    facebook?: string;
    linkedin?: string;
    website?: string;
  } | null;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  description: string | null;
  price: number;
  original_price: number | null;
  category: string;
  course_type: string;
  profession: string;
  thumbnail_url: string | null;
  promo_video_url: string | null;
  features: string[];
  is_active: boolean;
  is_featured: boolean;
  instructor_id: string | null;
  instructor?: Instructor;
  // deprecated fields from old DB schema
  instructor_name: string | null;
  instructor_bio: string | null;
  rating: number;
  reviews_count: number;
  enrolled_count: number;
  language: string;
  skill_level: string;
  duration_text: string | null;
  certificate_enabled: boolean;
  reviews_enabled: boolean;
  discussion_enabled: boolean;
  status: string;
  seo_meta_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
  learning_outcomes: string[];
  requirements: string[];
  target_audience: string[];
  faqs: { question: string; answer: string }[];
  sections_order: string[];
  learn_settings?: {
    show_gamification: boolean;
    show_notes: boolean;
    show_qa: boolean;
    show_resources: boolean;
    show_transcript: boolean;
    learn_tabs_order: string[];
  };
  created_at: string;
  updated_at: string;
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CourseLesson {
  id: string;
  module_id: string;
  course_id: string;
  title: string;
  description: string | null;
  video_url: string | null;
  duration: string | null;
  is_free_preview: boolean;
  sort_order: number;
  lesson_type: 'video' | 'pdf' | 'quiz' | 'assignment' | 'live_class' | 'resource';
  resource_url: string | null;
  resource_name?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CourseEnrollment {
  id: string;
  course_id: string;
  user_id: string;
  order_id: string | null;
  progress_percent: number;
  enrolled_at: string;
  last_accessed_at: string;
}

export interface LessonProgress {
  id: string;
  enrollment_id: string;
  lesson_id: string;
  user_id: string;
  is_completed: boolean;
  completed_at: string | null;
  last_watched_position?: number;
  watch_percentage?: number;
}

export interface UserGamification {
  user_id: string;
  xp_points: number;
  current_streak: number;
  longest_streak: number;
  last_learning_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserBadge {
  id: string;
  user_id: string;
  badge_name: string;
  awarded_at: string;
}

export interface CourseNote {
  id: string;
  user_id: string;
  course_id: string;
  lesson_id: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface CourseBookmark {
  id: string;
  user_id: string;
  lesson_id: string;
  created_at: string;
}

export interface CourseDiscussion {
  id: string;
  user_id: string;
  course_id: string;
  lesson_id: string;
  content: string;
  parent_id: string | null;
  created_at: string;
  updated_at: string;
  user?: {
    full_name: string;
    avatar_url: string;
  };
}
