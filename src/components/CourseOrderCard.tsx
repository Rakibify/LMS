import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCourseCurriculum } from '@/hooks/useCourses';
import { useLessonProgress } from '@/hooks/useCourseFeatures';
import { PlayCircle, CheckCircle2, Play, Package, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

interface CourseOrderCardProps {
  order: any;
  courseId: string;
  userId: string;
}

export default function CourseOrderCard({ order, courseId, userId }: CourseOrderCardProps) {
  const { lang, formatPrice } = useLanguage();
  const [course, setCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const { data: curriculum, isLoading: isLoadingCurriculum } = useCourseCurriculum(courseId);
  const { data: progressData, isLoading: isLoadingProgress } = useLessonProgress(userId, courseId);

  useEffect(() => {
    const fetchCourse = async () => {
      const { data } = await supabase
        .from('courses')
        .select('id, title, slug, thumbnail_url')
        .eq('id', courseId)
        .maybeSingle();
      setCourse(data);
      setLoading(false);
    };
    fetchCourse();
  }, [courseId]);

  if (loading || isLoadingCurriculum || isLoadingProgress) {
    return (
      <div className="p-4 sm:p-5 flex items-center justify-center border-b border-border/20 last:border-0 h-32">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  // Fallback to standard order view if course not found
  if (!course) {
    return (
      <div className="p-4 sm:p-5 hover:bg-secondary/30 transition-colors border-b border-border/20 last:border-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground truncate">
              {(order.items as any[])?.map((i: any) => i.name).join(', ') || 'Order'}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {new Date(order.created_at).toLocaleDateString('bn-BD')}
            </p>
            <p className="text-[10px] text-muted-foreground mt-0.5 font-mono">ID: {order.id.slice(0, 8)}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-sm font-bold text-foreground mt-1">{formatPrice(order.amount)}</p>
          </div>
        </div>
      </div>
    );
  }

  // Calculate Progress
  const allLessons = curriculum?.flatMap(m => m.lessons || []) || [];
  
  // ProgressData might contain progress for ALL courses since the query only filters by userId currently.
  // We need to filter it for the current curriculum's lessons.
  const lessonIds = new Set(allLessons.map(l => l.id));
  const completedCount = progressData?.filter(p => p.is_completed && lessonIds.has(p.lesson_id)).length || 0;
  
  const progressPercentage = allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0;
  const isCompleted = allLessons.length > 0 && completedCount === allLessons.length;
  const isStarted = completedCount > 0 || (progressData?.some(p => lessonIds.has(p.lesson_id) && p.watch_percentage > 0) ?? false);

  const statusText = isCompleted 
    ? (lang === 'bn' ? 'সম্পন্ন' : 'Completed') 
    : isStarted 
      ? (lang === 'bn' ? 'চলমান' : 'In Progress') 
      : (lang === 'bn' ? 'শুরু হয়নি' : 'Not Started');

  return (
    <div className="p-4 sm:p-5 hover:bg-secondary/10 transition-colors border-b border-border/20 last:border-0 relative overflow-hidden group">
      
      {/* Background Progress Highlight */}
      <div 
        className="absolute inset-y-0 left-0 bg-primary/5 transition-all duration-500 ease-out" 
        style={{ width: `${progressPercentage}%` }}
      />

      <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
        
        {/* Thumbnail */}
        <div className="w-full sm:w-48 aspect-video rounded-xl overflow-hidden bg-muted flex-shrink-0 shadow-sm border border-border/50 relative">
          {course.thumbnail_url ? (
            <img 
              src={course.thumbnail_url} 
              alt={course.title} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <Package className="w-8 h-8 opacity-20" />
            </div>
          )}
          
          {/* Overlay Status */}
          {isCompleted && (
            <div className="absolute top-2 right-2 bg-green-500 text-white rounded-full p-1 shadow-md">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0 w-full">
          <Link to={`/learn/${course.slug}`}>
            <h3 className="font-bold text-base sm:text-lg text-foreground hover:text-primary transition-colors line-clamp-2 mb-1.5">
              {course.title}
            </h3>
          </Link>
          
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground mb-3 sm:mb-4">
            <span>{lang === 'bn' ? 'এনরোল:' : 'Enrolled:'} {new Date(order.created_at).toLocaleDateString('bn-BD')}</span>
            <span className="flex items-center gap-1.5 font-medium px-2 py-0.5 rounded-full bg-secondary">
              <span className={`w-1.5 h-1.5 rounded-full ${isCompleted ? 'bg-green-500' : isStarted ? 'bg-blue-500' : 'bg-gray-400'}`}></span>
              {statusText}
            </span>
            <span className="font-mono opacity-60">ID: {order.id.slice(0, 8)}</span>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5 max-w-md w-full">
            <div className="flex justify-between text-xs font-medium">
              <span className={isCompleted ? "text-green-500" : "text-primary"}>
                {progressPercentage}%
              </span>
              <span className="text-muted-foreground">
                {completedCount} / {allLessons.length} {lang === 'bn' ? 'লেসন' : 'Lessons'}
              </span>
            </div>
            <div className="h-2 bg-secondary rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${isCompleted ? 'bg-green-500' : 'bg-primary'}`}
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="w-full sm:w-auto flex-shrink-0 mt-2 sm:mt-0">
          <Button 
            className={`w-full sm:w-auto font-medium shadow-md transition-all ${
              isCompleted 
                ? 'bg-green-500 hover:bg-green-600 text-white' 
                : 'gradient-bg text-white hover:scale-[1.02] glow'
            }`}
            asChild
          >
            <Link to={`/learn/${course.slug}`}>
              {isCompleted ? (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  {lang === 'bn' ? 'রিভিউ করুন' : 'Review Course'}
                </>
              ) : isStarted ? (
                <>
                  <Play className="w-4 h-4 mr-2 fill-current" />
                  {lang === 'bn' ? 'চালিয়ে যান' : 'Continue Learning'}
                </>
              ) : (
                <>
                  <PlayCircle className="w-4 h-4 mr-2" />
                  {lang === 'bn' ? 'শুরু করুন' : 'Start Learning'}
                </>
              )}
            </Link>
          </Button>
        </div>

      </div>
    </div>
  );
}
