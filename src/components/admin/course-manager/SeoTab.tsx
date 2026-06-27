import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Globe } from 'lucide-react';

interface Props {
  formData: any;
  setFormData: (data: any) => void;
}

export default function SeoTab({ formData, setFormData }: Props) {
  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-2 mb-6 text-muted-foreground bg-secondary/30 p-4 rounded-lg border border-border/50">
        <Globe className="w-5 h-5 text-primary" />
        <p className="text-sm">Optimize your course for search engines (Google, Bing) and social media sharing.</p>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label>Meta Title</Label>
          <Input 
            value={formData.seo_meta_title || ''} 
            onChange={e => setFormData({ ...formData, seo_meta_title: e.target.value })} 
            placeholder="e.g. Complete Web Development Course - Sohoj Solution BD"
          />
        </div>

        <div className="space-y-2">
          <Label>Meta Description</Label>
          <Textarea 
            value={formData.seo_description || ''} 
            onChange={e => setFormData({ ...formData, seo_description: e.target.value })} 
            placeholder="Write a compelling summary for search results..."
            rows={3}
          />
        </div>

        <div className="space-y-2">
          <Label>Meta Keywords</Label>
          <Input 
            value={formData.seo_keywords || ''} 
            onChange={e => setFormData({ ...formData, seo_keywords: e.target.value })} 
            placeholder="e.g. web development, react course, learning"
          />
        </div>

        <div className="space-y-2">
          <Label>Open Graph Image URL (For Facebook/Twitter sharing)</Label>
          <Input 
            value={formData.og_image || ''} 
            onChange={e => setFormData({ ...formData, og_image: e.target.value })} 
            placeholder="https://..."
          />
        </div>

        <div className="space-y-2">
          <Label>Canonical URL</Label>
          <Input 
            value={formData.canonical_url || ''} 
            onChange={e => setFormData({ ...formData, canonical_url: e.target.value })} 
            placeholder="Leave empty to use default course URL"
          />
        </div>
      </div>
    </div>
  );
}
