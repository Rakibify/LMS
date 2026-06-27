import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Plus, X } from 'lucide-react';
// @ts-ignore
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

interface Props {
  formData: any;
  setFormData: (data: any) => void;
}

export default function BasicInfoTab({ formData, setFormData }: Props) {
  const handleListAdd = (field: string, value: string) => {
    if (!value.trim()) return;
    setFormData({
      ...formData,
      [field]: [...(formData[field] || []), value.trim()]
    });
  };

  const handleListRemove = (field: string, index: number) => {
    const list = [...(formData[field] || [])];
    list.splice(index, 1);
    setFormData({ ...formData, [field]: list });
  };

  const ArrayInput = ({ label, field, placeholder }: { label: string, field: string, placeholder: string }) => {
    const [tempValue, setTempValue] = React.useState('');
    const items = formData[field] || [];
    
    return (
      <div className="space-y-2 border border-border/30 rounded-xl p-4 bg-secondary/20">
        <Label>{label}</Label>
        <div className="flex gap-2">
          <Input 
            value={tempValue} 
            onChange={e => setTempValue(e.target.value)} 
            placeholder={placeholder}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleListAdd(field, tempValue);
                setTempValue('');
              }
            }}
          />
          <Button 
            type="button"
            variant="outline"
            onClick={() => {
              handleListAdd(field, tempValue);
              setTempValue('');
            }}
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
        {items.length > 0 && (
          <ul className="mt-3 space-y-2">
            {items.map((item: string, idx: number) => (
              <li key={idx} className="flex items-center justify-between bg-secondary p-2 rounded-lg text-sm">
                <span>{item}</span>
                <button type="button" onClick={() => handleListRemove(field, idx)} className="text-muted-foreground hover:text-destructive">
                  <X className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Course Title</Label>
          <Input 
            value={formData.title} 
            onChange={e => setFormData({ ...formData, title: e.target.value })} 
            placeholder="Complete Web Development"
          />
        </div>
        <div className="space-y-2">
          <Label>Slug</Label>
          <Input 
            value={formData.slug} 
            onChange={e => setFormData({ ...formData, slug: e.target.value })} 
            placeholder="complete-web-development"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Subtitle (Tagline)</Label>
        <Input 
          value={formData.subtitle || ''} 
          onChange={e => setFormData({ ...formData, subtitle: e.target.value })} 
          placeholder="Master web development from zero to hero."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Skill Level</Label>
          <select 
            className="w-full bg-secondary border border-border/30 rounded-lg px-3 py-2"
            value={formData.skill_level || 'Beginner'} 
            onChange={e => setFormData({ ...formData, skill_level: e.target.value })}
          >
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
            <option value="All Levels">All Levels</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label>Course Type</Label>
          <select 
            className="w-full bg-secondary border border-border/30 rounded-lg px-3 py-2"
            value={formData.course_type || 'Pre-Recorded'} 
            onChange={e => setFormData({ ...formData, course_type: e.target.value })}
          >
            <option value="Pre-Recorded">Pre-Recorded</option>
            <option value="Live">Live Course</option>
            <option value="Hybrid">Hybrid</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label>Language</Label>
          <Input 
            value={formData.language || 'Bengali'} 
            onChange={e => setFormData({ ...formData, language: e.target.value })} 
          />
        </div>
        <div className="space-y-2">
          <Label>Estimated Duration</Label>
          <Input 
            value={formData.duration_text || ''} 
            onChange={e => setFormData({ ...formData, duration_text: e.target.value })} 
            placeholder="e.g. 15 hours"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Course Description</Label>
        <div className="bg-background rounded-lg text-foreground">
          <ReactQuill 
            theme="snow" 
            value={formData.description || ''} 
            onChange={(val: string) => setFormData({ ...formData, description: val })}
            className="h-64 mb-12"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-8">
        <ArrayInput 
          label="Course Features (Side Card)" 
          field="features" 
          placeholder="e.g. 10 hours of video" 
        />
        <ArrayInput 
          label="Learning Outcomes" 
          field="learning_outcomes" 
          placeholder="e.g. Build real-world apps" 
        />
        <ArrayInput 
          label="Requirements" 
          field="requirements" 
          placeholder="e.g. Basic HTML knowledge" 
        />
        <ArrayInput 
          label="Target Audience" 
          field="target_audience" 
          placeholder="e.g. Beginners wanting to code" 
        />
      </div>
    </div>
  );
}
