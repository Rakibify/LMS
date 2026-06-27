import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Image as ImageIcon, Video, Link as LinkIcon } from 'lucide-react';
import ImageUpload from '@/components/ImageUpload';
import VideoUpload from '@/components/VideoUpload';

interface Props {
  formData: any;
  setFormData: (data: any) => void;
}

export default function MediaTab({ formData, setFormData }: Props) {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-primary" /> Thumbnail & Banner
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label>Thumbnail Image URL (Square/Portrait)</Label>
            <ImageUpload 
              value={formData.thumbnail_url || ''} 
              onChange={url => setFormData({ ...formData, thumbnail_url: url })} 
              placeholder="https://..."
            />
          </div>
          <div className="space-y-2">
            <Label>Course Banner URL (Landscape)</Label>
            <ImageUpload 
              value={formData.banner_image_url || ''} 
              onChange={url => setFormData({ ...formData, banner_image_url: url })} 
              placeholder="https://..."
            />
          </div>
        </div>
      </div>

      <div className="space-y-4 pt-6 border-t border-border/30">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Video className="w-5 h-5 text-primary" /> Promo Video
        </h3>
        <div className="space-y-2">
          <Label>Promo Video URL (YouTube / Vimeo / Direct Link)</Label>
          <div className="relative">
            <VideoUpload 
              value={formData.promo_video_url || ''} 
              onChange={url => setFormData({ ...formData, promo_video_url: url })} 
              placeholder="https://www.youtube.com/watch?v=..."
            />
          </div>
          <p className="text-xs text-muted-foreground">This video will be shown on the course details page as a free preview.</p>
        </div>
      </div>
    </div>
  );
}
