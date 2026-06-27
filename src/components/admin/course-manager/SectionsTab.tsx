import { useState, useEffect } from 'react';
import { Label } from '@/components/ui/label';
import { GripVertical, MoveUp, MoveDown, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  formData: any;
  setFormData: (data: any) => void;
}

const DEFAULT_SECTIONS = [
  { id: 'description', label: 'Course Description' },
  { id: 'outcomes', label: 'Learning Outcomes' },
  { id: 'requirements', label: 'Requirements' },
  { id: 'audience', label: 'Target Audience' },
  { id: 'curriculum', label: 'Course Curriculum' },
  { id: 'instructor', label: 'Instructor Profile' },
  { id: 'reviews', label: 'Student Reviews' },
  { id: 'faq', label: 'FAQ Section' },
];

export default function SectionsTab({ formData, setFormData }: Props) {
  const [sections, setSections] = useState<{id: string, label: string}[]>([]);

  useEffect(() => {
    // Initialize from formData.sections_order or fallback to DEFAULT_SECTIONS
    const orderIds = formData.sections_order || DEFAULT_SECTIONS.map(s => s.id);
    
    // Map IDs to full objects, keeping the order of `orderIds`
    const mapped = orderIds.map((id: string) => {
      return DEFAULT_SECTIONS.find(s => s.id === id) || { id, label: id };
    });
    
    // Add any missing sections at the end
    DEFAULT_SECTIONS.forEach(ds => {
      if (!mapped.find((m: any) => m.id === ds.id)) {
        mapped.push(ds);
      }
    });

    setSections(mapped);
  }, [formData.sections_order]);

  const updateFormData = (newSections: {id: string, label: string}[]) => {
    setSections(newSections);
    setFormData({
      ...formData,
      sections_order: newSections.map(s => s.id)
    });
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newSections = [...sections];
    [newSections[index - 1], newSections[index]] = [newSections[index], newSections[index - 1]];
    updateFormData(newSections);
  };

  const moveDown = (index: number) => {
    if (index === sections.length - 1) return;
    const newSections = [...sections];
    [newSections[index + 1], newSections[index]] = [newSections[index], newSections[index + 1]];
    updateFormData(newSections);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-2 mb-6 text-muted-foreground bg-secondary/30 p-4 rounded-lg border border-border/50">
        <CheckCircle2 className="w-5 h-5 text-primary" />
        <p className="text-sm">Control the order of sections on the course details page. Move them up or down to change their position.</p>
      </div>

      <div className="space-y-3">
        <Label className="text-base">Section Ordering</Label>
        <div className="bg-secondary/10 border border-border/30 rounded-xl overflow-hidden divide-y divide-border/20">
          {sections.map((section, index) => (
            <div 
              key={section.id} 
              className="flex items-center justify-between p-3 bg-card hover:bg-secondary/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <GripVertical className="w-5 h-5 text-muted-foreground/50 cursor-grab active:cursor-grabbing" />
                <span className="font-medium text-sm">{section.label}</span>
              </div>
              
              <div className="flex items-center gap-1">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  onClick={() => moveUp(index)}
                  disabled={index === 0}
                >
                  <MoveUp className="w-4 h-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  onClick={() => moveDown(index)}
                  disabled={index === sections.length - 1}
                >
                  <MoveDown className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
