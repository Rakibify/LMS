import { useEffect, useRef, useState } from 'react';
import { CourseLesson } from '@/types/course';
import { Loader2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface LearnVideoPlayerProps {
  lesson: CourseLesson | null;
  onProgress: (position: number, percentage: number) => void;
  onEnded: () => void;
  lastWatchedPosition?: number;
}

export const LearnVideoPlayer = ({ lesson, onProgress, onEnded, lastWatchedPosition = 0 }: LearnVideoPlayerProps) => {
  const { lang } = useLanguage();
  const [isLoading, setIsLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Normalize YouTube URLs to properly format for Embeds
  const getEmbedUrl = (url: string | null) => {
    if (!url) return '';
    
    try {
      if (url.includes('youtube.com') || url.includes('youtu.be')) {
        let videoId = '';
        if (url.includes('youtu.be/')) {
          videoId = url.split('youtu.be/')[1]?.split('?')[0];
        } else if (url.includes('watch?v=')) {
          videoId = new URL(url).searchParams.get('v') || '';
        } else if (url.includes('embed/')) {
          videoId = url.split('embed/')[1]?.split('?')[0];
        }
        
        if (videoId) {
          // Use youtube-nocookie for better privacy & enablejsapi to track progress later if needed
          return `https://www.youtube-nocookie.com/embed/${videoId}?enablejsapi=1&rel=0&modestbranding=1&start=${lastWatchedPosition}`;
        }
      }
      
      if (url.includes('vimeo.com')) {
        const videoId = url.split('vimeo.com/')[1]?.split('?')[0];
        if (videoId) {
          return `https://player.vimeo.com/video/${videoId}#t=${lastWatchedPosition}s`;
        }
      }
    } catch (e) {
      console.error('URL Parsing Error:', e);
    }
    
    return url;
  };

  const isIframe = (url: string) => {
    return url.includes('youtube') || url.includes('youtu.be') || url.includes('vimeo.com');
  };

  const videoUrl = lesson?.video_url ? getEmbedUrl(lesson.video_url) : '';
  const useIframe = videoUrl && isIframe(videoUrl);

  useEffect(() => {
    setIsLoading(true);
  }, [lesson?.id]);

  // Native Video Tracking
  useEffect(() => {
    const video = videoRef.current;
    if (!video || useIframe) return;

    if (lastWatchedPosition > 0) {
      video.currentTime = lastWatchedPosition;
    }

    const handleTimeUpdate = () => {
      const pos = Math.floor(video.currentTime);
      const percentage = Math.floor((video.currentTime / video.duration) * 100);
      onProgress(pos, percentage);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', onEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', onEnded);
    };
  }, [useIframe, lastWatchedPosition, onProgress, onEnded]);

  if (!lesson) {
    return (
      <div className="aspect-video bg-card border border-border/50 rounded-xl flex items-center justify-center">
        <p className="text-muted-foreground">{lang === 'bn' ? 'একটি লেসন নির্বাচন করুন' : 'Select a lesson to start learning'}</p>
      </div>
    );
  }

  if (lesson.lesson_type === 'pdf') {
    return (
      <div className="aspect-video bg-secondary/30 border border-border/50 rounded-xl flex flex-col items-center justify-center p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
        </div>
        <h3 className="font-bold text-lg mb-2">{lesson.title}</h3>
        <p className="text-muted-foreground text-sm mb-6 max-w-md">This lesson contains a PDF document. Please check the resources tab to view or download it.</p>
        <button onClick={onEnded} className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors">
          Mark as Completed
        </button>
      </div>
    );
  }

  return (
    <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-xl border border-border/30">
      {isLoading && videoUrl && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      )}

      {videoUrl ? (
        useIframe ? (
          <iframe
            ref={iframeRef}
            src={videoUrl}
            title={lesson.title}
            className="absolute inset-0 w-full h-full"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            onLoad={() => setIsLoading(false)}
          />
        ) : (
          <video
            ref={videoRef}
            src={videoUrl}
            className="absolute inset-0 w-full h-full object-contain"
            controls
            controlsList="nodownload"
            onLoadedData={() => setIsLoading(false)}
          />
        )
      ) : (
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-muted-foreground">{lang === 'bn' ? 'ভিডিও পাওয়া যায়নি' : 'No video available for this lesson'}</p>
        </div>
      )}
    </div>
  );
};
