import { Link } from 'react-router-dom';
import { ChevronLeft, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

interface LearnHeaderProps {
  courseTitle: string;
  courseSlug: string;
  activeLessonTitle?: string;
  progressPercentage: number;
  completedLessons: number;
  totalLessons: number;
  toggleSidebar: () => void;
  toggleRightSidebar?: () => void;
  showGamification?: boolean;
}

export const LearnHeader = ({
  courseTitle,
  courseSlug,
  activeLessonTitle,
  progressPercentage,
  completedLessons,
  totalLessons,
  toggleSidebar,
  toggleRightSidebar,
  showGamification
}: LearnHeaderProps) => {
  const { lang } = useLanguage();

  return (
    <header className="h-16 flex items-center justify-between px-4 lg:px-6 bg-background border-b border-border/30 shrink-0 sticky top-0 z-40 shadow-sm backdrop-blur-md bg-background/90">
      <div className="flex items-center gap-3 lg:gap-6 w-full lg:w-auto">
        <button 
          className="p-2 -ml-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-secondary transition-colors lg:hidden"
          onClick={toggleSidebar}
        >
          <Menu className="w-5 h-5" />
        </button>
        
        <Link 
          to={`/course/${courseSlug}`} 
          className="hidden sm:flex items-center justify-center p-2 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
          title="Back to Course"
        >
          <ChevronLeft className="w-5 h-5" />
        </Link>
        
        <div className="flex-1 min-w-0">
          <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold truncate hidden sm:block">
            {courseTitle}
          </div>
          <h1 className="text-foreground font-bold truncate text-sm sm:text-base">
            {activeLessonTitle || 'Select a lesson'}
          </h1>
        </div>
      </div>
      
      <div className="hidden lg:flex items-center gap-6 flex-1 justify-end max-w-md">
        {/* Progress Bar */}
        <div className="w-full max-w-[200px] flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-muted-foreground">Your Progress</span>
            <span className="text-primary">{completedLessons} / {totalLessons} ({progressPercentage}%)</span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden w-full relative">
            <div 
              className="absolute top-0 left-0 h-full bg-primary rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Gamification Toggle / Badge */}
        {showGamification && (
          <Button 
            variant="outline" 
            size="sm"
            onClick={toggleRightSidebar}
            className="hidden xl:flex items-center gap-2 border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary"
          >
            <span className="text-lg">🔥</span>
            <span>Streak & XP</span>
          </Button>
        )}
      </div>
    </header>
  );
};
