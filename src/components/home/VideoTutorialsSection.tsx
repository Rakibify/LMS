import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';
import { Play, Clock, Eye } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const extractYoutubeId = (url: string) => {
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : '';
};

const formatViews = (count: number) => {
  if (count >= 1000) return (count / 1000).toFixed(1) + 'K';
  return String(count);
};

interface VideoData {
  title_bn?: string;
  title_en?: string;
  youtube_url?: string;
  thumbnail?: string;
}

const VideoTutorialsSection = () => {
  const { lang } = useLanguage();
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [hoursElapsed, setHoursElapsed] = useState(0);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('site_settings')
        .select('value')
        .eq('key', 'video_tutorials')
        .maybeSingle();
      
      const vids: VideoData[] = Array.isArray(data?.value) ? (data.value as any[]) : [];
      // Only show videos that have at least a youtube_url
      setVideos(vids.filter(v => v.youtube_url));
    };
    fetch();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setHoursElapsed(prev => prev + 1);
    }, 3600000);
    return () => clearInterval(interval);
  }, []);

  if (videos.length === 0) return null;

  return (
    <section className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold border border-destructive/30 text-destructive bg-destructive/5 mb-4"
          >
            {lang === 'bn' ? '🎥 ভিডিও টিউটোরিয়াল' : '🎥 Video Tutorials'}
          </motion.span>
          <h2 className="text-xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-3">
            {lang === 'bn' ? 'কিভাবে ব্যবহার করবেন?' : 'How to Use?'}
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            {lang === 'bn' ? 'আমাদের ভিডিও দেখে সহজেই প্রোডাক্ট ব্যবহার শিখুন' : 'Learn to use products easily by watching our videos'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {videos.map((video, i) => {
            const youtubeId = extractYoutubeId(video.youtube_url || '');
            const thumbnailUrl = video.thumbnail || (youtubeId ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg` : '/placeholder.svg');
            const videoUrl = video.youtube_url || '#';
            const baseViews = 5000 + i * 3000;

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="group cursor-pointer"
              >
                <a href={videoUrl} target="_blank" rel="noopener noreferrer" className="block">
                  <div className="rounded-xl bg-card border border-border/30 hover:border-primary/30 transition-all duration-300 overflow-hidden hover:shadow-lg hover:-translate-y-1">
                    <div className="relative aspect-video overflow-hidden">
                      <img src={thumbnailUrl} alt={lang === 'bn' ? video.title_bn : video.title_en} className="w-full h-full object-cover" loading="lazy" />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-14 h-14 rounded-full bg-primary/90 flex items-center justify-center shadow-lg">
                          <Play className="w-6 h-6 text-primary-foreground ml-1" />
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-foreground text-sm mb-3 line-clamp-2 group-hover:text-primary transition-colors">
                        {lang === 'bn' ? (video.title_bn || video.title_en || 'ভিডিও') : (video.title_en || video.title_bn || 'Video')}
                      </h3>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {formatViews(baseViews + hoursElapsed * 100)}</span>
                      </div>
                    </div>
                  </div>
                </a>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default VideoTutorialsSection;
