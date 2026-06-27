import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { CourseModule, CourseLesson } from '@/types/course';
import { ChevronDown, PlayCircle, FileText, Lock, CheckCircle2, Video, CheckSquare, Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface LearnSidebarProps {
  courseTitle: string;
  curriculum: (CourseModule & { lessons: CourseLesson[] })[];
  activeLesson: CourseLesson | null;
  expandedModules: Record<string, boolean>;
  setExpandedModules: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  handleLessonSelect: (lesson: CourseLesson) => void;
  isEnrolled: boolean | null;
  isLessonCompleted: (id: string) => boolean;
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
}

export const LearnSidebar = ({
  courseTitle,
  curriculum,
  activeLesson,
  expandedModules,
  setExpandedModules,
  handleLessonSelect,
  isEnrolled,
  isLessonCompleted,
  isOpen,
  setIsOpen
}: LearnSidebarProps) => {
  const { lang } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');

  const toggleModule = (id: string) => {
    setExpandedModules(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const getLessonIcon = (type: string) => {
    switch (type) {
      case 'video': return PlayCircle;
      case 'pdf': return FileText;
      case 'quiz': return CheckSquare;
      default: return FileText;
    }
  };

  const filteredCurriculum = curriculum?.map(module => ({
    ...module,
    lessons: module.lessons?.filter(l => l.title.toLowerCase().includes(searchQuery.toLowerCase()))
  })).filter(module => module.lessons && module.lessons.length > 0) || [];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div className={`fixed lg:static inset-y-0 left-0 z-50 w-[320px] bg-card border-r border-border flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-[320px] lg:flex-shrink-0 lg:flex hidden'}`}>
        
        {/* Sidebar Header */}
        <div className="p-4 border-b border-border/50 bg-secondary/20">
          <div className="flex items-center justify-between mb-4 lg:hidden">
            <h2 className="font-bold text-sm text-foreground truncate">{courseTitle}</h2>
            <button onClick={() => setIsOpen(false)} className="p-2 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder={lang === 'bn' ? 'লেসন খুঁজুন...' : 'Search lessons...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-background border-border/50 h-9 text-sm rounded-lg focus-visible:ring-1 focus-visible:ring-primary/50"
            />
          </div>
        </div>

        {/* Modules List */}
        <div className="flex-1 overflow-y-auto hide-scrollbar">
          <div className="divide-y divide-border/30">
            {filteredCurriculum.map((module, mIdx) => (
              <div key={module.id} className="bg-card">
                <button 
                  onClick={() => toggleModule(module.id)}
                  className="w-full flex items-center justify-between p-4 hover:bg-secondary/30 transition-colors group"
                >
                  <div className="flex-1 min-w-0 text-left">
                    <div className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground mb-1 group-hover:text-primary transition-colors">
                      {lang === 'bn' ? `মডিউল ${mIdx + 1}` : `Module ${mIdx + 1}`}
                    </div>
                    <h3 className="font-semibold text-sm text-foreground leading-snug pr-4">{module.title}</h3>
                    <div className="text-xs text-muted-foreground mt-1.5 flex items-center gap-2">
                      <span>{module.lessons?.filter(l => isLessonCompleted(l.id)).length}/{module.lessons?.length} {lang === 'bn' ? 'সম্পন্ন' : 'Completed'}</span>
                    </div>
                  </div>
                  <div className={`p-1.5 rounded-md bg-secondary/50 transition-transform duration-200 ${expandedModules[module.id] ? 'rotate-180 bg-primary/10 text-primary' : 'text-muted-foreground'}`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {/* Animated Height Container (CSS or simple mount) */}
                {expandedModules[module.id] && (
                  <div className="bg-secondary/10 border-t border-border/20">
                    {module.lessons?.map((lesson, lIdx) => {
                      const isActive = activeLesson?.id === lesson.id;
                      const isLocked = !isEnrolled && !lesson.is_free_preview;
                      const isCompleted = isLessonCompleted(lesson.id);
                      const Icon = getLessonIcon(lesson.lesson_type);
                      
                      return (
                        <button
                          key={lesson.id}
                          onClick={() => handleLessonSelect(lesson)}
                          className={`w-full flex items-start gap-3 p-3 pl-4 text-left transition-all border-l-2 relative overflow-hidden group ${
                            isActive 
                              ? 'bg-primary/5 border-primary' 
                              : 'border-transparent hover:bg-secondary/40 hover:border-primary/30'
                          }`}
                        >
                          {isActive && <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent pointer-events-none" />}
                          
                          <div className="mt-0.5 shrink-0 flex items-center justify-center w-5 h-5 relative z-10">
                            {isCompleted ? (
                              <CheckCircle2 className="w-4 h-4 text-green-500 fill-green-500/20" />
                            ) : isLocked ? (
                              <Lock className="w-4 h-4 text-muted-foreground/50" />
                            ) : (
                              <Icon className={`w-4 h-4 ${isActive ? 'text-primary fill-primary/10' : 'text-muted-foreground group-hover:text-foreground transition-colors'}`} />
                            )}
                          </div>
                          
                          <div className="flex-1 min-w-0 relative z-10">
                            <div className={`text-sm leading-snug transition-colors ${isActive ? 'font-semibold text-primary' : 'text-foreground/90 group-hover:text-foreground'}`}>
                              {lIdx + 1}. {lesson.title}
                            </div>
                            <div className="flex items-center gap-3 mt-1.5">
                              {lesson.duration && (
                                <div className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
                                  <Video className="w-3 h-3" /> {lesson.duration}
                                </div>
                              )}
                              {lesson.lesson_type === 'pdf' && (
                                <div className="text-[11px] font-medium text-blue-500/80 bg-blue-500/10 px-1.5 rounded flex items-center gap-1">
                                  PDF
                                </div>
                              )}
                              {lesson.lesson_type === 'quiz' && (
                                <div className="text-[11px] font-medium text-purple-500/80 bg-purple-500/10 px-1.5 rounded flex items-center gap-1">
                                  QUIZ
                                </div>
                              )}
                              {lesson.is_free_preview && !isEnrolled && (
                                <span className="shrink-0 text-[9px] font-bold uppercase tracking-wider bg-green-500/10 text-green-500 px-1.5 py-0.5 rounded border border-green-500/20">Preview</span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
            
            {filteredCurriculum.length === 0 && (
              <div className="p-8 text-center text-muted-foreground text-sm">
                No lessons found matching your search.
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
