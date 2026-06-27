import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import MainLayout from '@/components/layout/MainLayout';
import SeoHead from '@/components/SeoHead';
import { Loader2 } from 'lucide-react';

const DynamicPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang } = useLanguage();
  const [page, setPage] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    supabase.from('pages').select('*').eq('slug', slug).eq('is_published', true).maybeSingle()
      .then(({ data }) => { setPage(data); setLoading(false); });
  }, [slug]);

  if (loading) {
    return (
      <MainLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

  if (!page) {
    return (
      <MainLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground mb-2">Page Not Found</h1>
            <p className="text-muted-foreground">The page you're looking for doesn't exist.</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  const title = lang === 'bn' ? (page.title_bn || page.title_en) : (page.title_en || page.title_bn);
  const content = lang === 'bn' ? (page.content_bn || page.content_en) : (page.content_en || page.content_bn);

  return (
    <MainLayout>
      <SeoHead title={page.meta_title || title} description={page.meta_description || ''} />
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-foreground mb-8">{title}</h1>
        <div
          className="rich-content text-foreground"
          dangerouslySetInnerHTML={{ __html: content || '' }}
        />
      </div>
    </MainLayout>
  );
};

export default DynamicPage;
