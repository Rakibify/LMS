import { useLanguage } from '@/contexts/LanguageContext';
import { UserGamification } from '@/types/course';
import { Flame, Star, Trophy, Award, X, TrendingUp } from 'lucide-react';

interface LearnRightSidebarProps {
  gamification: UserGamification | null;
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
}

export const LearnRightSidebar = ({ gamification, isOpen, setIsOpen }: LearnRightSidebarProps) => {
  const { lang } = useLanguage();

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 xl:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <div className={`fixed xl:static inset-y-0 right-0 z-50 w-[300px] bg-card border-l border-border flex flex-col transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full xl:translate-x-0 xl:w-[300px] xl:flex-shrink-0 xl:block hidden'}`}>
        
        <div className="p-4 border-b border-border/50 bg-secondary/20 flex items-center justify-between xl:hidden">
          <h2 className="font-bold text-sm text-foreground">
            {lang === 'bn' ? 'স্ট্যাটস ও এক্সপি' : 'Stats & XP'}
          </h2>
          <button onClick={() => setIsOpen(false)} className="p-2 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-8 overflow-y-auto">
          {/* XP Card */}
          <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20 rounded-2xl p-5 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/20 rounded-full blur-2xl" />
            
            <div className="flex items-center gap-3 mb-2 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
                <Star className="w-5 h-5 fill-primary" />
              </div>
              <div>
                <div className="text-sm font-semibold text-foreground">Total XP</div>
                <div className="text-2xl font-black text-primary tracking-tight">
                  {gamification?.xp_points || 0}
                </div>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-primary/10 relative z-10">
              <div className="text-xs text-muted-foreground mb-1">Current Rank</div>
              <div className="text-sm font-bold text-foreground">Beginner Learner</div>
            </div>
          </div>

          {/* Streak Card */}
          <div className="bg-card border border-border/50 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="font-semibold text-sm">Learning Streak</div>
              <Flame className={`w-5 h-5 ${gamification && gamification.current_streak > 0 ? 'text-orange-500 fill-orange-500/20' : 'text-muted-foreground'}`} />
            </div>
            
            <div className="flex items-end gap-2">
              <div className="text-3xl font-black text-foreground">{gamification?.current_streak || 0}</div>
              <div className="text-sm text-muted-foreground mb-1 font-medium">days</div>
            </div>

            <div className="mt-4 flex gap-1 justify-between">
              {/* Simulate last 5 days UI */}
              {[...Array(5)].map((_, i) => {
                const isActive = i < (gamification?.current_streak || 0);
                return (
                  <div key={i} className="flex flex-col items-center gap-1.5">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${isActive ? 'bg-orange-500/10 text-orange-600 border border-orange-500/20' : 'bg-secondary text-muted-foreground'}`}>
                      {isActive ? '🔥' : '-'}
                    </div>
                  </div>
                )
              })}
            </div>
            
            <div className="mt-4 text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              Longest streak: <strong className="text-foreground">{gamification?.longest_streak || 0} days</strong>
            </div>
          </div>

          {/* Achievements Snippet */}
          <div>
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-500" />
              Achievements
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl border border-border/50 bg-secondary/20">
                <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <div className="text-sm font-semibold">First Step</div>
                  <div className="text-xs text-muted-foreground">Complete 1st lesson</div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};
