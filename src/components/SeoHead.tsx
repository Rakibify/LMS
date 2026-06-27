import { Helmet } from 'react-helmet-async';
import { useEffect } from 'react';
import { useSeoSettings } from '@/hooks/useSeoSettings';

interface SeoHeadProps {
  page?: string;
  title?: string;
  description?: string;
  keywords?: string;
  ogImage?: string;
  canonicalUrl?: string;
}

const SeoHead = ({ page = 'home', title, description, keywords, ogImage, canonicalUrl }: SeoHeadProps) => {
  const { seoSettings: seo } = useSeoSettings();

  // Directly manipulate favicon in DOM — more reliable than react-helmet for favicons
  useEffect(() => {
    const url = seo.favicon_url;
    if (!url) return;
    let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = url + '?v=' + Date.now(); // bust browser cache
    link.type = url.endsWith('.svg') ? 'image/svg+xml' : 'image/png';
  }, [seo.favicon_url]);
  
  const pageSeo = seo.pages[page];
  
  const getFallbackTitle = (page: string) => {
    switch(page) {
      case 'shop': return 'শপ';
      case 'about': return 'আমাদের সম্পর্কে';
      case 'contact': return 'যোগাযোগ';
      case 'blog': return 'ব্লগ';
      case 'cart': return 'কার্ট';
      case 'checkout': return 'চেকআউট';
      case 'auth': return 'লগইন / রেজিস্টার';
      case 'myAccount': return 'আমার একাউন্ট';
      case 'trackOrder': return 'অর্ডার ট্র্যাক করুন';
      case 'courses': return 'কোর্সসমূহ';
      default: return '';
    }
  };

  const siteName = seo.default_title || 'Site Name';
  const pageSpecificTitle = title || pageSeo?.title || getFallbackTitle(page);
  const displayTitle = page === 'home' 
    ? (pageSpecificTitle || siteName) 
    : (pageSpecificTitle ? `${pageSpecificTitle} - ${siteName}` : siteName);
  const finalDesc = description || pageSeo?.description || seo.default_description;
  const finalKeywords = keywords || pageSeo?.keywords || seo.default_keywords;
  const finalOgTitle = pageSeo?.og_title || displayTitle;
  const finalOgDesc = pageSeo?.og_description || finalDesc;
  const finalOgImage = ogImage || pageSeo?.og_image || seo.default_og_image;
  const finalCanonical = canonicalUrl || pageSeo?.canonical_url || '';

  return (
    <Helmet>
      <title>{displayTitle}</title>
      <meta name="description" content={finalDesc} />
      {finalKeywords && <meta name="keywords" content={finalKeywords} />}
      
      {/* Open Graph */}
      <meta property="og:title" content={finalOgTitle} />
      <meta property="og:description" content={finalOgDesc} />
      <meta property="og:type" content="website" />
      {finalOgImage && <meta property="og:image" content={finalOgImage} />}
      
      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalOgTitle} />
      <meta name="twitter:description" content={finalOgDesc} />
      {finalOgImage && <meta name="twitter:image" content={finalOgImage} />}
      
      {/* Canonical */}
      {finalCanonical && <link rel="canonical" href={finalCanonical} />}
      
      {/* Verification */}
      {seo.google_verification && <meta name="google-site-verification" content={seo.google_verification} />}
      {seo.bing_verification && <meta name="msvalidate.01" content={seo.bing_verification} />}
    </Helmet>
  );
};

export default SeoHead;
