import { useState } from 'react';
import { CourseLesson } from '@/types/course';
import { useLanguage } from '@/contexts/LanguageContext';
import { FileText, Edit3, Download, MessageSquare, List } from 'lucide-react';

interface LearnContentTabsProps {
  lesson: CourseLesson | null;
  settings: any;
  userId?: string;
  courseId?: string;
}

export const LearnContentTabs = ({ lesson, settings, userId, courseId }: LearnContentTabsProps) => {
  const { lang } = useLanguage();
  
  const rawTabs = settings?.learn_tabs_order || ['overview', 'notes', 'resources', 'qa', 'transcript'];
  
  // Filter tabs based on settings toggles
  const activeTabs = rawTabs.filter((t: string) => {
    if (t === 'overview') return true;
    return settings?.[`show_${t}`] !== false;
  });

  const [currentTab, setCurrentTab] = useState(activeTabs[0] || 'overview');

  const getTabLabel = (id: string) => {
    switch (id) {
      case 'overview': return lang === 'bn' ? 'ওভারভিউ' : 'Overview';
      case 'notes': return lang === 'bn' ? 'নোটস' : 'Notes';
      case 'resources': return lang === 'bn' ? 'রিসোর্স' : 'Resources';
      case 'qa': return lang === 'bn' ? 'প্রশ্ন ও উত্তর' : 'Q&A';
      case 'transcript': return lang === 'bn' ? 'ট্রান্সক্রিপ্ট' : 'Transcript';
      default: return id;
    }
  };

  const getTabIcon = (id: string) => {
    switch (id) {
      case 'overview': return FileText;
      case 'notes': return Edit3;
      case 'resources': return Download;
      case 'qa': return MessageSquare;
      case 'transcript': return List;
      default: return FileText;
    }
  };

  if (!lesson) return null;

  return (
    <div className="mt-8 border border-border/50 rounded-2xl bg-card overflow-hidden shadow-sm">
      <div className="flex overflow-x-auto hide-scrollbar border-b border-border/50 bg-secondary/10">
        {activeTabs.map((tabId: string) => {
          const Icon = getTabIcon(tabId);
          const isActive = currentTab === tabId;
          
          return (
            <button
              key={tabId}
              onClick={() => setCurrentTab(tabId)}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-medium transition-colors border-b-2 whitespace-nowrap ${
                isActive 
                  ? 'border-primary text-primary bg-primary/5' 
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-secondary/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {getTabLabel(tabId)}
            </button>
          );
        })}
      </div>

      <div className="p-6 md:p-8 min-h-[300px]">
        {currentTab === 'overview' && (
          <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none">
            <h2 className="text-xl font-bold mb-4">{lesson.title}</h2>
            {lesson.description ? (
              <div className="whitespace-pre-wrap">{lesson.description}</div>
            ) : (
              <p className="text-muted-foreground italic">No description provided for this lesson.</p>
            )}
          </div>
        )}

        {currentTab === 'notes' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">Your Private Notes</h3>
              <button className="text-sm font-medium text-primary hover:underline">Export</button>
            </div>
            {/* Note taking component logic will go here. Simplified for layout. */}
            <textarea 
              placeholder="Start typing your notes here. They save automatically..." 
              className="w-full h-48 p-4 bg-background border border-border/50 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
            ></textarea>
            <div className="flex justify-end mt-3">
              <span className="text-xs text-muted-foreground">Auto-saving enabled</span>
            </div>
          </div>
        )}

        {currentTab === 'resources' && (
          <div>
            <h3 className="text-lg font-semibold mb-6">Downloadable Resources</h3>
            {lesson.resource_url ? (
              <a 
                href={lesson.resource_url} 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center justify-between p-4 rounded-xl border border-border bg-secondary/20 hover:bg-secondary/40 transition-colors group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                    <Download className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold">{lesson.resource_name || `${lesson.title} - Materials`}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">External Resource File</p>
                  </div>
                </div>
                <button className="text-sm font-medium text-primary px-4 py-2 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors">
                  Download
                </button>
              </a>
            ) : (
              <div className="text-center py-10 bg-secondary/10 rounded-xl border border-dashed border-border/50">
                <p className="text-muted-foreground">No resources attached to this lesson.</p>
              </div>
            )}
          </div>
        )}

        {currentTab === 'qa' && (
          <div>
            <h3 className="text-lg font-semibold mb-6">Discussions & Questions</h3>
            <div className="text-center py-10 bg-secondary/10 rounded-xl border border-dashed border-border/50">
              <p className="text-muted-foreground mb-4">Have a question about this lesson?</p>
              <button className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors">
                Ask a Question
              </button>
            </div>
          </div>
        )}

        {currentTab === 'transcript' && (
          <div>
            <h3 className="text-lg font-semibold mb-6">Video Transcript</h3>
            <div className="text-center py-10 bg-secondary/10 rounded-xl border border-dashed border-border/50">
              <p className="text-muted-foreground">Transcript not available.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
