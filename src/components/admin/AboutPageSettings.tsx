import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Save, Loader2, Plus, Trash2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Props {
  siteSettings: Record<string, any>;
  saveSetting: (key: string, value: any) => void;
  savingSettings: string | null;
}

const ICONS = ['Shield', 'Users', 'Zap', 'Award', 'Heart', 'Globe', 'CheckCircle', 'Star'];

export default function AboutPageSettings({ siteSettings, saveSetting, savingSettings }: Props) {
  const currentSettings = siteSettings.about_page || {};
  const [data, setData] = useState({
    title_bn: currentSettings.title_bn || 'আমাদের সম্পর্কে',
    title_en: currentSettings.title_en || 'About Us',
    desc_bn: currentSettings.desc_bn || '',
    desc_en: currentSettings.desc_en || '',
    boxes: currentSettings.boxes || []
  });

  const handleSave = () => {
    saveSetting('about_page', data);
  };

  const addBox = () => {
    setData(prev => ({
      ...prev,
      boxes: [...prev.boxes, { icon: 'Shield', title_bn: '', title_en: '', desc_bn: '', desc_en: '' }]
    }));
  };

  const updateBox = (index: number, field: string, value: string) => {
    const newBoxes = [...data.boxes];
    newBoxes[index] = { ...newBoxes[index], [field]: value };
    setData({ ...data, boxes: newBoxes });
  };

  const removeBox = (index: number) => {
    setData({ ...data, boxes: data.boxes.filter((_: any, i: number) => i !== index) });
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border/30 p-5 rounded-2xl">
        <h3 className="font-semibold mb-4 text-foreground text-lg">Main Content</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Title (Bengali)</Label>
            <Input value={data.title_bn} onChange={e => setData({...data, title_bn: e.target.value})} />
          </div>
          <div className="space-y-2">
            <Label>Title (English)</Label>
            <Input value={data.title_en} onChange={e => setData({...data, title_en: e.target.value})} />
          </div>
          <div className="space-y-2">
            <Label>Description (Bengali)</Label>
            <Textarea rows={4} value={data.desc_bn} onChange={e => setData({...data, desc_bn: e.target.value})} />
          </div>
          <div className="space-y-2">
            <Label>Description (English)</Label>
            <Textarea rows={4} value={data.desc_en} onChange={e => setData({...data, desc_en: e.target.value})} />
          </div>
        </div>
      </div>

      <div className="bg-card border border-border/30 p-5 rounded-2xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold text-foreground text-lg">Feature Boxes</h3>
          <Button onClick={addBox} size="sm" variant="outline"><Plus className="w-4 h-4 mr-1" /> Add Box</Button>
        </div>
        
        <div className="space-y-4">
          {data.boxes.map((box: any, index: number) => (
            <div key={index} className="p-4 border border-border/40 rounded-xl relative bg-secondary/20">
              <Button 
                variant="destructive" 
                size="icon" 
                className="absolute top-2 right-2 h-8 w-8" 
                onClick={() => removeBox(index)}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mr-10">
                <div className="space-y-2 col-span-1 md:col-span-2">
                  <Label>Icon</Label>
                  <Select value={box.icon} onValueChange={(val) => updateBox(index, 'icon', val)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ICONS.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Title (BN)</Label>
                  <Input value={box.title_bn} onChange={e => updateBox(index, 'title_bn', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Title (EN)</Label>
                  <Input value={box.title_en} onChange={e => updateBox(index, 'title_en', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Description (BN)</Label>
                  <Textarea rows={2} value={box.desc_bn} onChange={e => updateBox(index, 'desc_bn', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Description (EN)</Label>
                  <Textarea rows={2} value={box.desc_en} onChange={e => updateBox(index, 'desc_en', e.target.value)} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Button onClick={handleSave} disabled={savingSettings === 'about_page'} className="w-full">
        {savingSettings === 'about_page' ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
        Save About Page Settings
      </Button>
    </div>
  );
}
