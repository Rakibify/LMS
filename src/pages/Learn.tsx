import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useCourseCurriculum, useCourseEnrollment, useCourse } from '@/hooks/useCourses';
import { useLessonProgress, useGamification, useGamificationMutations, useProgressMutations } from '@/hooks/useCourseFeatures';
import { CourseLesson } from '@/types/course';
import { Loader2, CheckCircle2, PartyPopper } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import SeoHead from '@/components/SeoHead';

// Components
import { LearnHeader } from './learn/components/LearnHeader';
import { LearnSidebar } from './learn/components/LearnSidebar';
import { LearnRightSidebar } from './learn/components/LearnRightSidebar';
import { LearnVideoPlayer } from './learn/components/LearnVideoPlayer';
import { LearnContentTabs } from './learn/components/LearnContentTabs';

export default function Learn() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { lang } = useLanguage();

  const [activeLesson, setActiveLesson] = useState<CourseLesson | null>(null);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  
  // Sidebar toggles for mobile/responsive
  const [isLeftSidebarOpen, setIsLeftSidebarOpen] = useState(false);
  const [isRightSidebarOpen, setIsRightSidebarOpen] = useState(false);

  // Queries
  const { data: course, isLoading: isLoadingCourse } = useCourse(slug || '');
  const { data: curriculum, isLoading: isLoadingCurriculum } = useCourseCurriculum(course?.id);
  const { data: isEnrolled, isLoading: isLoadingEnrollment } = useCourseEnrollment(user?.id, course?.id);
  const { data: progressData } = useLessonProgress(user?.id, course?.id);
  const { data: gamification } = useGamification(user?.id);
  
  const { updateVideoProgress } = useGamificationMutations();
  const { toggleLessonComplete } = useProgressMutations();

  const settings = course?.learn_settings || {
    show_gamification: true,
    show_notes: true,
    show_qa: true,
    show_resources: true,
    show_transcript: false,
    learn_tabs_order: ['overview', 'notes', 'resources', 'qa', 'transcript']
  };

  useEffect(() => {
    if (curriculum && curriculum.length > 0 && !activeLesson) {
      // Find first lesson or first uncompleted
      let targetLesson = curriculum[0]?.lessons?.[0];
      
      if (progressData && progressData.length > 0) {
        // Try to find the last watched or first uncompleted
        const completedIds = new Set(progressData.filter(p => p.is_completed).map(p => p.lesson_id));
        for (const module of curriculum) {
          const uncompleted = module.lessons?.find(l => !completedIds.has(l.id));
          if (uncompleted) {
            targetLesson = uncompleted;
            setExpandedModules(prev => ({ ...prev, [module.id]: true }));
            break;
          }
        }
      } else {
        setExpandedModules({ [curriculum[0].id]: true });
      }
      
      if (targetLesson) {
        setActiveLesson(targetLesson);
      }
    }
  }, [curriculum, activeLesson, progressData]);

  const handleLessonSelect = (lesson: CourseLesson) => {
    if (!isEnrolled && !lesson.is_free_preview) return;
    setActiveLesson(lesson);
    if (window.innerWidth < 1024) setIsLeftSidebarOpen(false); // close sidebar on mobile after selection
  };

  const isLessonCompleted = (lessonId: string) => {
    return progressData?.some(p => p.lesson_id === lessonId && p.is_completed) || false;
  };

  const advanceToNextLesson = () => {
    if (curriculum && activeLesson) {
      for (let mIdx = 0; mIdx < curriculum.length; mIdx++) {
        const module = curriculum[mIdx];
        const lIdx = module.lessons?.findIndex(l => l.id === activeLesson.id) ?? -1;
        
        if (lIdx !== -1) {
          if (lIdx + 1 < (module.lessons?.length || 0)) {
            const nextL = module.lessons![lIdx + 1];
            if (isEnrolled || nextL.is_free_preview) {
              setActiveLesson(nextL);
            }
          } else if (mIdx + 1 < curriculum.length) {
            const nextM = curriculum[mIdx + 1];
            if (nextM.lessons && nextM.lessons.length > 0) {
              const nextL = nextM.lessons[0];
              if (isEnrolled || nextL.is_free_preview) {
                setExpandedModules(prev => ({ ...prev, [nextM.id]: true }));
                setActiveLesson(nextL);
              }
            }
          }
          break;
        }
      }
    }
  };

  const handleVideoProgress = (position: number, percentage: number) => {
    if (!user?.id || !activeLesson?.id) return;
    // Debounce this in production or update periodically
    // updateVideoProgress.mutate({ ... })
  };

  const handleVideoEnded = () => {
    if (!user?.id || !activeLesson?.id) return;
    updateVideoProgress.mutate({
      userId: user.id,
      lessonId: activeLesson.id,
      lastWatchedPosition: 0,
      watchPercentage: 100
    });
    
    if (!isLessonCompleted(activeLesson.id)) {
      toggleLessonComplete.mutate(
        { userId: user.id, lessonId: activeLesson.id, isCompleted: true },
        { onSuccess: () => advanceToNextLesson() }
      );
    } else {
      advanceToNextLesson();
    }
  };

  const handleToggleComplete = () => {
    if (!user?.id || !activeLesson?.id) return;
    const currentlyCompleted = isLessonCompleted(activeLesson.id);
    
    toggleLessonComplete.mutate(
      { userId: user.id, lessonId: activeLesson.id, isCompleted: !currentlyCompleted },
      {
        onSuccess: () => {
          if (!currentlyCompleted) {
            advanceToNextLesson();
          }
        }
      }
    );
  };

  if (isLoadingCourse || isLoadingCurriculum || isLoadingEnrollment) {
    return <div className="h-screen w-full flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!course) {
    return <div className="h-screen w-full flex items-center justify-center text-muted-foreground">Course not found.</div>;
  }

  const allLessons = curriculum?.flatMap(m => m.lessons || []) || [];
  const completedCount = progressData?.filter(p => p.is_completed).length || 0;
  const progressPercentage = allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0;
  const isCourseCompleted = allLessons.length > 0 && completedCount === allLessons.length;

  const currentProgressRecord = progressData?.find(p => p.lesson_id === activeLesson?.id);
  const isCurrentCompleted = activeLesson ? isLessonCompleted(activeLesson.id) : false;

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden font-sans">
      <SeoHead title={course.title} page="learn" />
      
      <LearnHeader 
        courseTitle={course.title}
        courseSlug={course.slug}
        activeLessonTitle={activeLesson?.title}
        progressPercentage={progressPercentage}
        completedLessons={completedCount}
        totalLessons={allLessons.length}
        toggleSidebar={() => setIsLeftSidebarOpen(!isLeftSidebarOpen)}
        toggleRightSidebar={() => setIsRightSidebarOpen(!isRightSidebarOpen)}
        showGamification={settings.show_gamification}
      />

      <div className="flex flex-1 overflow-hidden relative">
        
        <LearnSidebar 
          courseTitle={course.title}
          curriculum={curriculum || []}
          activeLesson={activeLesson}
          expandedModules={expandedModules}
          setExpandedModules={setExpandedModules}
          handleLessonSelect={handleLessonSelect}
          isEnrolled={isEnrolled}
          isLessonCompleted={isLessonCompleted}
          isOpen={isLeftSidebarOpen}
          setIsOpen={setIsLeftSidebarOpen}
        />

        <main className="flex-1 overflow-y-auto scroll-smooth bg-secondary/5 relative">
          <div className="max-w-5xl mx-auto p-4 lg:p-6 lg:py-8 space-y-6">
            
            <LearnVideoPlayer 
              lesson={activeLesson}
              onProgress={handleVideoProgress}
              onEnded={handleVideoEnded}
              lastWatchedPosition={currentProgressRecord?.last_watched_position || 0}
            />

            {/* Action Bar */}
            {activeLesson && isEnrolled && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-card border border-border/50 rounded-2xl p-4 sm:p-5 shadow-sm mt-4">
                <div className="flex-1 text-sm font-medium text-muted-foreground">
                  {lang === 'bn' ? 'এই লেসনটি শেষ করে পরবর্তী লেসনে যান' : 'Complete this lesson to advance your progress'}
                </div>
                <button
                  onClick={handleToggleComplete}
                  disabled={toggleLessonComplete.isPending}
                  className={`w-full sm:w-auto px-6 py-2.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all duration-300 ${
                    isCurrentCompleted
                      ? 'bg-green-500/10 text-green-500 border border-green-500/20 hover:bg-green-500/20'
                      : 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-md hover:shadow-lg'
                  }`}
                >
                  <CheckCircle2 className={`w-5 h-5 ${isCurrentCompleted ? 'text-green-500 fill-green-500/20' : ''}`} />
                  {isCurrentCompleted 
                    ? (lang === 'bn' ? 'সম্পন্ন' : 'Completed')
                    : (lang === 'bn' ? 'সম্পন্ন হিসেবে চিহ্নিত করুন' : 'Mark as Complete')
                  }
                </button>
              </div>
            )}

            {/* Course Completion Celebration */}
            {isCourseCompleted && (
              <div className="bg-gradient-to-r from-green-500/20 via-primary/10 to-blue-500/20 border border-green-500/30 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left mt-4 animate-in fade-in zoom-in duration-500">
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center shrink-0">
                  <PartyPopper className="w-8 h-8 text-green-500" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground">
                    {lang === 'bn' ? 'অভিনন্দন! কোর্সটি সফলভাবে সম্পন্ন হয়েছে 🎉' : 'Congratulations! Course Completed Successfully 🎉'}
                  </h3>
                  <p className="text-muted-foreground mt-1 text-sm">
                    {lang === 'bn' ? 'আপনি এই কোর্সের সব লেসন শেষ করেছেন। আপনি চাইলে সার্টিফিকেট ডাউনলোড করতে পারেন (যদি থাকে)।' : 'You have finished all the lessons in this course. Review the materials anytime.'}
                  </p>
                </div>
              </div>
            )}

            <LearnContentTabs 
              lesson={activeLesson}
              settings={settings}
              userId={user?.id}
              courseId={course?.id}
            />

          </div>
        </main>

        {settings.show_gamification && (
          <LearnRightSidebar 
            gamification={gamification}
            isOpen={isRightSidebarOpen}
            setIsOpen={setIsRightSidebarOpen}
          />
        )}

      </div>
    </div>
  );
}
