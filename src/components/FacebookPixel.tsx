import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { pixel } from '@/lib/pixel';

const FacebookPixel = () => {
  const [pixelId, setPixelId] = useState<string | null>(null);
  const location = useLocation();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const loadPixelConfig = async () => {
      const { data } = await supabase
        .from('site_settings')
        .select('value')
        .eq('key', 'facebook_pixel')
        .maybeSingle();
      
      if (data?.value && (data.value as any).enabled && (data.value as any).pixel_id) {
        setPixelId((data.value as any).pixel_id);
      }
    };
    loadPixelConfig();
  }, []);

  // Initialize Pixel Script
  useEffect(() => {
    if (!pixelId) return;

    // Load Facebook Pixel script
    const script = document.createElement('script');
    script.innerHTML = `
      !function(f,b,e,v,n,t,s)
      {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)}(window, document,'script',
      'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', '${pixelId}');
    `;
    document.head.appendChild(script);

    // Add noscript fallback in body
    const noscript = document.createElement('noscript');
    const img = document.createElement('img');
    img.height = 1;
    img.width = 1;
    img.style.display = 'none';
    img.src = `https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`;
    noscript.appendChild(img);
    document.body.appendChild(noscript);

    setIsInitialized(true);

    return () => {
      document.head.removeChild(script);
      document.body.removeChild(noscript);
      setIsInitialized(false);
    };
  }, [pixelId]);

  // Track PageView on Route Change
  useEffect(() => {
    if (isInitialized) {
      pixel.pageView();
    }
  }, [location.pathname, isInitialized]);

  return null;
};

export default FacebookPixel;
