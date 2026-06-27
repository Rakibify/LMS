import { useState } from 'react';
import { useCourseCurriculum } from '@/hooks/useCourses';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';
// @ts-ignore
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Plus, Pencil, Trash2, GripVertical, ChevronDown, ChevronRight, Video, FileText, CheckSquare, Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  courseId: string;
}

export default function CurriculumTab({ courseId }: Props) {
  const queryClient = useQueryClient();
  const { data: curriculum, isLoading } = useCourseCurriculum(courseId);
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  
  // Modals state
  const [moduleModal, setModuleModal] = useState<{isOpen: boolean, data: any}>({ isOpen: false, data: null });
  const [lessonModal, setLessonModal] = useState<{isOpen: boolean, data: any, moduleId: string | null}>({ isOpen: false, data: null, moduleId: null });
  const [isSaving, setIsSaving] = useState(false);

  const toggleModule = (id: string) => setExpandedModules(p => ({ ...p, [id]: !p[id] }));

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['course-curriculum', courseId] });

  // Module Actions
  const handleSaveModule = async () => {
    if (!moduleModal.data?.title) return toast.error('Module title required');
    setIsSaving(true);
    try {
      if (moduleModal.data.id) {
        const { error } = await supabase.from('course_modules').update({ 
          title: moduleModal.data.title, 
          description: moduleModal.data.description 
        }).eq('id', moduleModal.data.id);
        if (error) throw error;
      } else {
        const sort_order = curriculum ? curriculum.length : 0;
        const { error } = await supabase.from('course_modules').insert({
          course_id: courseId,
          title: moduleModal.data.title,
          description: moduleModal.data.description,
          sort_order
        });
        if (error) throw error;
      }
      toast.success('Module saved');
      setModuleModal({ isOpen: false, data: null });
      invalidate();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteModule = async (id: string) => {
    if (!confirm('Delete this module and all its lessons?')) return;
    try {
      const { error } = await supabase.from('course_modules').delete().eq('id', id);
      if (error) throw error;
      invalidate();
      toast.success('Module deleted');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  // Lesson Actions
  const handleSaveLesson = async () => {
    if (!lessonModal.data?.title) return toast.error('Lesson title required');
    setIsSaving(true);
    try {
      const payload = {
        module_id: lessonModal.moduleId,
        course_id: courseId,
        title: lessonModal.data.title,
        lesson_type: lessonModal.data.lesson_type || 'video',
        video_url: lessonModal.data.video_url || null,
        resource_url: lessonModal.data.resource_url || null,
        resource_name: lessonModal.data.resource_name || null,
        duration: lessonModal.data.duration || null,
        is_free_preview: lessonModal.data.is_free_preview || false,
        content: lessonModal.data.content || null,
      };

      if (lessonModal.data.id) {
        const { error } = await supabase.from('course_lessons').update(payload).eq('id', lessonModal.data.id);
        if (error) throw error;
      } else {
        const mod = curriculum?.find(m => m.id === lessonModal.moduleId);
        const sort_order = mod?.lessons ? mod.lessons.length : 0;
        const { error } = await supabase.from('course_lessons').insert({ ...payload, sort_order });
        if (error) throw error;
      }
      toast.success('Lesson saved');
      setLessonModal({ isOpen: false, data: null, moduleId: null });
      invalidate();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteLesson = async (id: string) => {
    if (!confirm('Delete this lesson?')) return;
    try {
      const { error } = await supabase.from('course_lessons').delete().eq('id', id);
      if (error) throw error;
      invalidate();
      toast.success('Lesson deleted');
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const onDragEnd = async (result: any) => {
    if (!result.destination) return;
    const { source, destination, type } = result;

    if (type === 'module') {
      if (source.index === destination.index) return;
      const newModules = Array.from(curriculum || []);
      const [removed] = newModules.splice(source.index, 1);
      newModules.splice(destination.index, 0, removed);
      
      // Update local state optimistic (handled by query refetch ideally, but for now we just do DB update)
      // Bulk update sort_order
      const updates = newModules.map((m, idx) => ({ id: m.id, sort_order: idx }));
      for (const update of updates) {
        await supabase.from('course_modules').update({ sort_order: update.sort_order }).eq('id', update.id);
      }
      invalidate();
    } else if (type === 'lesson') {
      const sourceModuleId = source.droppableId;
      const destModuleId = destination.droppableId;
      
      if (sourceModuleId === destModuleId && source.index === destination.index) return;

      const sourceModule = curriculum?.find(m => m.id === sourceModuleId);
      const destModule = curriculum?.find(m => m.id === destModuleId);
      if (!sourceModule || !destModule) return;

      const sourceLessons = Array.from(sourceModule.lessons || []);
      const destLessons = sourceModuleId === destModuleId ? sourceLessons : Array.from(destModule.lessons || []);
      
      const [removed] = sourceLessons.splice(source.index, 1);
      
      if (sourceModuleId !== destModuleId) {
        removed.module_id = destModuleId;
        destLessons.splice(destination.index, 0, removed);
        
        // Update module_id in DB
        await supabase.from('course_lessons').update({ module_id: destModuleId }).eq('id', removed.id);
      } else {
        destLessons.splice(destination.index, 0, removed);
      }

      // Bulk update sort_order for destination module
      const updates = destLessons.map((l, idx) => ({ id: l.id, sort_order: idx }));
      for (const update of updates) {
        await supabase.from('course_lessons').update({ sort_order: update.sort_order }).eq('id', update.id);
      }
      invalidate();
    }
  };

  if (isLoading) return <div className="flex justify-center p-10"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-secondary/30 p-4 rounded-xl border border-border/50">
        <div>
          <h3 className="font-semibold">Curriculum Builder</h3>
          <p className="text-sm text-muted-foreground">Drag and drop to reorder modules and lessons.</p>
        </div>
        <Button onClick={() => setModuleModal({ isOpen: true, data: { title: '', description: '' } })}>
          <Plus className="w-4 h-4 mr-2" /> Add Module
        </Button>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId="modules" type="module">
          {(provided: any) => (
            <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
              {curriculum?.map((module, index) => (
                <Draggable key={module.id} draggableId={module.id} index={index}>
                  {(provided: any) => (
                    <div ref={provided.innerRef} {...provided.draggableProps} className="bg-card border border-border/50 rounded-xl overflow-hidden shadow-sm">
                      <div className="flex items-center justify-between p-3 bg-secondary/20">
                        <div className="flex items-center gap-3">
                          <div {...provided.dragHandleProps} className="text-muted-foreground hover:text-foreground cursor-grab">
                            <GripVertical className="w-5 h-5" />
                          </div>
                          <button onClick={() => toggleModule(module.id)} className="flex items-center font-semibold">
                            {expandedModules[module.id] ? <ChevronDown className="w-4 h-4 mr-1" /> : <ChevronRight className="w-4 h-4 mr-1" />}
                            Module {index + 1}: {module.title}
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="ghost" onClick={() => setLessonModal({ isOpen: true, data: {}, moduleId: module.id })}>
                            <Plus className="w-4 h-4 text-primary" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setModuleModal({ isOpen: true, data: module })}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => handleDeleteModule(module.id)} className="text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      {expandedModules[module.id] && (
                        <div className="p-3 bg-card border-t border-border/30">
                          <Droppable droppableId={module.id} type="lesson">
                            {(provided: any) => (
                              <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2 min-h-[50px]">
                                {module.lessons?.map((lesson, lIndex) => (
                                  <Draggable key={lesson.id} draggableId={lesson.id} index={lIndex}>
                                    {(provided: any) => (
                                      <div ref={provided.innerRef} {...provided.draggableProps} className="flex items-center justify-between p-3 bg-background border border-border/50 rounded-lg group hover:border-primary/50 transition-colors">
                                        <div className="flex items-center gap-3">
                                          <div {...provided.dragHandleProps} className="text-muted-foreground opacity-50 group-hover:opacity-100 cursor-grab">
                                            <GripVertical className="w-4 h-4" />
                                          </div>
                                          <div className="w-6 h-6 rounded bg-secondary flex items-center justify-center shrink-0">
                                            {lesson.lesson_type === 'video' ? <Video className="w-3 h-3" /> :
                                             lesson.lesson_type === 'quiz' ? <CheckSquare className="w-3 h-3" /> :
                                             lesson.lesson_type === 'resource' ? <Download className="w-3 h-3" /> :
                                             <FileText className="w-3 h-3" />}
                                          </div>
                                          <div>
                                            <div className="text-sm font-medium">{lesson.title}</div>
                                            <div className="text-xs text-muted-foreground flex gap-2">
                                              {lesson.duration && <span>{lesson.duration}</span>}
                                              {lesson.is_free_preview && <span className="text-green-500 font-medium">Free Preview</span>}
                                            </div>
                                          </div>
                                        </div>
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                          <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => setLessonModal({ isOpen: true, data: lesson, moduleId: module.id })}>
                                            <Pencil className="w-3 h-3" />
                                          </Button>
                                          <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => handleDeleteLesson(lesson.id)}>
                                            <Trash2 className="w-3 h-3" />
                                          </Button>
                                        </div>
                                      </div>
                                    )}
                                  </Draggable>
                                ))}
                                {provided.placeholder}
                                {(!module.lessons || module.lessons.length === 0) && (
                                  <div className="text-center py-4 text-xs text-muted-foreground border-2 border-dashed border-border/50 rounded-lg">
                                    No lessons in this module. Click + to add one.
                                  </div>
                                )}
                              </div>
                            )}
                          </Droppable>
                        </div>
                      )}
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {/* Module Modal */}
      {moduleModal.isOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
          <div className="bg-card border border-border/30 rounded-2xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold mb-4">{moduleModal.data?.id ? 'Edit Module' : 'Add Module'}</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Module Title</Label>
                <Input value={moduleModal.data.title || ''} onChange={e => setModuleModal({ ...moduleModal, data: { ...moduleModal.data, title: e.target.value }})} placeholder="e.g. Introduction to HTML" />
              </div>
              <div className="space-y-2">
                <Label>Description (Optional)</Label>
                <Textarea value={moduleModal.data.description || ''} onChange={e => setModuleModal({ ...moduleModal, data: { ...moduleModal.data, description: e.target.value }})} rows={3} />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={() => setModuleModal({ isOpen: false, data: null })}>Cancel</Button>
              <Button onClick={handleSaveModule} disabled={isSaving}>{isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Module'}</Button>
            </div>
          </div>
        </div>
      )}

      {/* Lesson Modal */}
      {lessonModal.isOpen && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4">
          <div className="bg-card border border-border/30 rounded-2xl w-full max-w-xl p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold mb-4">{lessonModal.data?.id ? 'Edit Lesson' : 'Add Lesson'}</h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Lesson Title</Label>
                <Input value={lessonModal.data.title || ''} onChange={e => setLessonModal({ ...lessonModal, data: { ...lessonModal.data, title: e.target.value }})} />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Lesson Type</Label>
                  <select 
                    className="w-full bg-secondary border border-border/30 rounded-lg px-3 py-2"
                    value={lessonModal.data.lesson_type || 'video'}
                    onChange={e => setLessonModal({ ...lessonModal, data: { ...lessonModal.data, lesson_type: e.target.value }})}
                  >
                    <option value="video">Video</option>
                    <option value="pdf">PDF</option>
                    <option value="quiz">Quiz</option>
                    <option value="assignment">Assignment</option>
                    <option value="resource">Resource / Link</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Duration (e.g. 10:30)</Label>
                  <Input value={lessonModal.data.duration || ''} onChange={e => setLessonModal({ ...lessonModal, data: { ...lessonModal.data, duration: e.target.value }})} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Video URL (YouTube/Vimeo) (Optional)</Label>
                <Input value={lessonModal.data.video_url || ''} onChange={e => setLessonModal({ ...lessonModal, data: { ...lessonModal.data, video_url: e.target.value }})} placeholder="https://..." />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Resource Name (Optional)</Label>
                  <Input value={lessonModal.data.resource_name || ''} onChange={e => setLessonModal({ ...lessonModal, data: { ...lessonModal.data, resource_name: e.target.value }})} placeholder="e.g. Source Code" />
                </div>
                <div className="space-y-2">
                  <Label>Resource URL (Optional)</Label>
                  <Input value={lessonModal.data.resource_url || ''} onChange={e => setLessonModal({ ...lessonModal, data: { ...lessonModal.data, resource_url: e.target.value }})} placeholder="https://..." />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Content / Notes / Embed Code (Optional)</Label>
                <Textarea value={lessonModal.data.content || ''} onChange={e => setLessonModal({ ...lessonModal, data: { ...lessonModal.data, content: e.target.value }})} rows={5} placeholder="Lesson notes..." />
              </div>

              <div className="flex items-center space-x-3 p-3 bg-secondary/30 rounded-lg">
                <Switch checked={lessonModal.data.is_free_preview || false} onCheckedChange={c => setLessonModal({ ...lessonModal, data: { ...lessonModal.data, is_free_preview: c }})} />
                <Label>Free Preview (Anyone can watch without enrolling)</Label>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="outline" onClick={() => setLessonModal({ isOpen: false, data: null, moduleId: null })}>Cancel</Button>
              <Button onClick={handleSaveLesson} disabled={isSaving}>{isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Lesson'}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
