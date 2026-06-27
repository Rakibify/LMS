import { useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Upload, X, Loader2, Video as VideoIcon } from 'lucide-react';
import { toast } from 'sonner';

interface VideoUploadProps {
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  folder?: string;
}

const VideoUpload = ({ value, onChange, placeholder = 'ভিডিও আপলোড বা URL দিন', folder = 'videos' }: VideoUploadProps) => {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      toast.error('শুধু ভিডিও ফাইল আপলোড করুন');
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${folder}/${Date.now()}-video.${fileExt}`;

      const { error } = await supabase.storage
        .from('site-images')
        .upload(fileName, file, { contentType: file.type, upsert: true });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from('site-images')
        .getPublicUrl(fileName);

      onChange(urlData.publicUrl);
      toast.success('ভিডিও আপলোড সফল!');
    } catch (err: any) {
      toast.error('আপলোড ব্যর্থ: ' + (err.message || 'Unknown error'));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={e => onChange(e.target.value)}
          className="bg-secondary border-border/40 flex-1"
          placeholder={placeholder}
        />
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="shrink-0 gap-1.5"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          {uploading ? 'আপলোড...' : 'আপলোড'}
        </Button>
        <input 
          ref={inputRef} 
          type="file" 
          accept="video/mp4,video/webm,video/quicktime" 
          className="hidden" 
          onChange={handleUpload} 
        />
      </div>
      {value && (
        <div className="relative inline-block w-full max-w-sm">
          <video 
            src={value} 
            controls 
            className="w-full h-auto rounded-lg border border-border/30 bg-black" 
          />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow-lg hover:bg-red-600 transition-colors z-10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default VideoUpload;
