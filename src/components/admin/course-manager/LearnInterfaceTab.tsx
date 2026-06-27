import { Switch } from '@/components/ui/switch';
import { useLanguage } from '@/contexts/LanguageContext';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { GripVertical } from 'lucide-react';

export const LearnInterfaceTab = ({ form }: { form: any }) => {
  const { lang } = useLanguage();

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    
    const settings = form.getValues('learn_settings') || {};
    const tabs = Array.from(settings.learn_tabs_order || ['overview', 'notes', 'resources', 'qa', 'transcript']);
    
    const [reorderedItem] = tabs.splice(result.source.index, 1);
    tabs.splice(result.destination.index, 0, reorderedItem);
    
    form.setValue('learn_settings', {
      ...settings,
      learn_tabs_order: tabs
    }, { shouldDirty: true });
  };

  const getTabLabel = (id: string) => {
    switch (id) {
      case 'overview': return lang === 'bn' ? 'ওভারভিউ' : 'Overview';
      case 'notes': return lang === 'bn' ? 'নোটস' : 'Notes';
      case 'resources': return lang === 'bn' ? 'রিসোর্স' : 'Resources';
      case 'qa': return lang === 'bn' ? 'প্রশ্ন ও উত্তর' : 'Q&A / Discussions';
      case 'transcript': return lang === 'bn' ? 'ট্রান্সক্রিপ্ট' : 'Transcript';
      default: return id;
    }
  };

  const currentSettings = form.watch('learn_settings') || {
    show_gamification: true,
    show_notes: true,
    show_qa: true,
    show_resources: true,
    show_transcript: false,
    learn_tabs_order: ['overview', 'notes', 'resources', 'qa', 'transcript']
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h3 className="text-lg font-medium mb-4">
          {lang === 'bn' ? 'লার্নিং ইন্টারফেস সেটিংস' : 'Learning Interface Settings'}
        </h3>
        <p className="text-sm text-muted-foreground mb-6">
          {lang === 'bn' 
            ? 'শিক্ষার্থীদের জন্য লার্নিং পেজের লেআউট এবং ফিচার কাস্টমাইজ করুন।' 
            : 'Customize the learning page layout and features for students.'}
        </p>

        <div className="space-y-6">
          <div className="flex flex-row items-center justify-between rounded-lg border border-border/30 p-4 bg-card">
            <div className="space-y-0.5">
              <label className="text-base font-medium">
                {lang === 'bn' ? 'গেমিফিকেশন ও এক্সপি' : 'Gamification & XP'}
              </label>
              <p className="text-sm text-muted-foreground">
                {lang === 'bn' 
                  ? 'ডানপাশের সাইডবারে শিক্ষার্থীদের স্ট্রাইক এবং এক্সপি দেখান।' 
                  : 'Show student streaks and XP points in the right sidebar.'}
              </p>
            </div>
            <Switch
              checked={currentSettings.show_gamification !== false}
              onCheckedChange={(checked) => {
                form.setValue('learn_settings', { ...currentSettings, show_gamification: checked }, { shouldDirty: true });
              }}
            />
          </div>

          <div className="flex flex-row items-center justify-between rounded-lg border border-border/30 p-4 bg-card">
            <div className="space-y-0.5">
              <label className="text-base font-medium">
                {lang === 'bn' ? 'স্টুডেন্ট নোটস' : 'Student Notes'}
              </label>
              <p className="text-sm text-muted-foreground">
                {lang === 'bn' 
                  ? 'শিক্ষার্থীদের নিজস্ব নোট রাখার সুবিধা দিন।' 
                  : 'Allow students to take and save private notes per lesson.'}
              </p>
            </div>
            <Switch
              checked={currentSettings.show_notes !== false}
              onCheckedChange={(checked) => {
                form.setValue('learn_settings', { ...currentSettings, show_notes: checked }, { shouldDirty: true });
              }}
            />
          </div>

          <div className="flex flex-row items-center justify-between rounded-lg border border-border/30 p-4 bg-card">
            <div className="space-y-0.5">
              <label className="text-base font-medium">
                {lang === 'bn' ? 'প্রশ্ন ও উত্তর (Q&A)' : 'Q&A Discussions'}
              </label>
              <p className="text-sm text-muted-foreground">
                {lang === 'bn' 
                  ? 'প্রতিটি লেসনের নিচে প্রশ্নোত্তরের অপশন চালু করুন।' 
                  : 'Enable question and answer discussions below lessons.'}
              </p>
            </div>
            <Switch
              checked={currentSettings.show_qa !== false}
              onCheckedChange={(checked) => {
                form.setValue('learn_settings', { ...currentSettings, show_qa: checked }, { shouldDirty: true });
              }}
            />
          </div>

          <div className="flex flex-row items-center justify-between rounded-lg border border-border/30 p-4 bg-card">
            <div className="space-y-0.5">
              <label className="text-base font-medium">
                {lang === 'bn' ? 'রিসোর্স ট্যাব' : 'Resources Tab'}
              </label>
              <p className="text-sm text-muted-foreground">
                {lang === 'bn' 
                  ? 'লেসনের সাথে যুক্ত ফাইল বা লিঙ্ক দেখানোর ট্যাব।' 
                  : 'Show the tab for downloadable resources and external links.'}
              </p>
            </div>
            <Switch
              checked={currentSettings.show_resources !== false}
              onCheckedChange={(checked) => {
                form.setValue('learn_settings', { ...currentSettings, show_resources: checked }, { shouldDirty: true });
              }}
            />
          </div>

        </div>
      </div>

      <div>
        <h3 className="text-lg font-medium mb-4">
          {lang === 'bn' ? 'ট্যাব বিন্যাস' : 'Tab Ordering'}
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          {lang === 'bn' 
            ? 'ট্যাবগুলো ড্র্যাগ করে সাজান। বন্ধ করা ট্যাবগুলো পেজে দেখাবে না।' 
            : 'Drag and drop to reorder the content tabs below the video player.'}
        </p>

        <div className="border rounded-lg bg-card">
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="learn_tabs">
              {(provided) => (
                <div {...provided.droppableProps} ref={provided.innerRef} className="p-2 space-y-2">
                  {(currentSettings.learn_tabs_order || ['overview', 'notes', 'resources', 'qa', 'transcript']).map((tabId: string, index: number) => {
                    const isVisible = tabId === 'overview' || currentSettings[`show_${tabId}`] !== false;
                    
                    return (
                      <Draggable key={tabId} draggableId={tabId} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            className={`flex items-center gap-3 p-3 rounded-md bg-background border ${snapshot.isDragging ? 'border-primary shadow-lg ring-1 ring-primary/20' : 'border-border'} ${!isVisible && 'opacity-50'}`}
                          >
                            <div {...provided.dragHandleProps} className="text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing p-1">
                              <GripVertical className="w-4 h-4" />
                            </div>
                            <span className="font-medium text-sm flex-1">{getTabLabel(tabId)}</span>
                            {!isVisible && (
                              <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                                {lang === 'bn' ? 'লুকানো' : 'Hidden'}
                              </span>
                            )}
                          </div>
                        )}
                      </Draggable>
                    );
                  })}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>
      </div>
    </div>
  );
};
