import { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { useLanguage } from '@/contexts/LanguageContext';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, Tag } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const BlogPost = () => {
  const { lang } = useLanguage();
  const { slug } = useParams();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();
      setPost(data);
      setLoading(false);
    };
    fetch();
  }, [slug]);

  if (loading) {
    return (
      <MainLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </MainLayout>
    );
  }

  if (!post) {
    return (
      <MainLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-foreground mb-4">404</h1>
            <p className="text-muted-foreground mb-4">
              {lang === 'bn' ? 'ব্লগ পোস্ট পাওয়া যায়নি' : 'Blog post not found'}
            </p>
            <Link to="/blog" className="text-primary hover:text-primary/80 underline">
              {lang === 'bn' ? 'সব ব্লগে ফিরুন' : 'Back to all blogs'}
            </Link>
          </div>
        </div>
      </MainLayout>
    );
  }

  const content = lang === 'bn' ? (post.content_bn || '') : (post.content_en || '');
  const contentLines = content.split('\n');
  const title = lang === 'bn' ? post.title_bn : post.title_en;

  return (
    <MainLayout>
      {/* SEO meta */}
      {(post.meta_title || post.meta_description) && (
        <head>
          {post.meta_title && <title>{post.meta_title}</title>}
          {post.meta_description && <meta name="description" content={post.meta_description} />}
          {post.meta_keywords && <meta name="keywords" content={post.meta_keywords} />}
          {post.og_image && <meta property="og:image" content={post.og_image} />}
          {post.canonical_url && <link rel="canonical" href={post.canonical_url} />}
        </head>
      )}
      <article className="py-12 sm:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-8">
            <ArrowLeft className="w-4 h-4" />
            {lang === 'bn' ? 'সব ব্লগ' : 'All Blogs'}
          </Link>

          {post.image_url ? (
            <div className="aspect-[16/9] rounded-xl overflow-hidden mb-8">
              <img src={post.image_url} alt={title} className="w-full h-full object-cover" />
            </div>
          ) : (
            <div className={`aspect-[16/9] rounded-xl bg-gradient-to-br ${post.gradient || 'from-violet-900/30 to-purple-900/30'} flex items-center justify-center mb-8`}>
              <span className="text-7xl opacity-50">📰</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 mb-6">
            {post.tag && (
              <span className="px-3 py-1 text-xs font-bold rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center gap-1">
                <Tag className="w-3 h-3" /> {post.tag}
              </span>
            )}
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <Calendar className="w-4 h-4" /> {new Date(post.published_at || post.created_at).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US')}
            </span>
            {post.read_time && (
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" /> {post.read_time}
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-8 leading-tight">
            {title}
          </h1>

          <div className="rich-content text-muted-foreground max-w-none"
            dangerouslySetInnerHTML={{ __html: content }}
          />

          <div className="mt-12 p-6 rounded-xl bg-primary/5 border border-primary/20">
            <h3 className="font-bold text-foreground mb-2">
              {lang === 'bn' ? 'এই প্রোডাক্ট কিনতে চান?' : 'Want to buy this product?'}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {lang === 'bn' ? 'আমাদের শপ থেকে সেরা দামে অর্ডার করুন।' : 'Order from our shop at the best price.'}
            </p>
            <Link to="/shop" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors">
              {lang === 'bn' ? 'শপে যান' : 'Visit Shop'}
            </Link>
          </div>
        </div>
      </article>
    </MainLayout>
  );
};

export default BlogPost;
