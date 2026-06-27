import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

const BlogPreviewSection = () => {
  const { lang } = useLanguage();
  const [posts, setPosts] = useState<any[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false })
        .limit(3);
      setPosts(data || []);
    };
    fetch();
  }, []);

  if (posts.length === 0) return null;

  return (
    <section className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-xl sm:text-3xl lg:text-4xl font-bold text-foreground">
              {lang === 'bn' ? 'ব্লগ ও টিপস' : 'Blog & Tips'}
            </h2>
            <p className="text-muted-foreground mt-1">
              {lang === 'bn' ? 'ডিজিটাল প্রোডাক্ট সম্পর্কে জানুন' : 'Learn about digital products'}
            </p>
          </div>
          <Link to="/blog" className="hidden sm:flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors">
            {lang === 'bn' ? 'সব পড়ুন' : 'Read All'} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {posts.map((post, i) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Link
                to={`/blog/${post.slug}`}
                className="group flex flex-col rounded-xl bg-card border border-border/30 hover:border-primary/30 transition-all duration-300 overflow-hidden hover:shadow-lg hover:-translate-y-1 h-full"
              >
                {post.image_url ? (
                  <div className="aspect-[16/9] overflow-hidden flex-shrink-0">
                    <img src={post.image_url} alt={lang === 'bn' ? post.title_bn : post.title_en} className="w-full h-full object-cover" loading="lazy" />
                  </div>
                ) : (
                  <div className={`aspect-[16/9] flex-shrink-0 bg-gradient-to-br ${post.gradient || 'from-violet-900/30 to-purple-900/30'} flex items-center justify-center`}>
                    <span className="text-5xl opacity-50">📰</span>
                  </div>
                )}
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    {post.tag && (
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-primary/10 text-primary border border-primary/20">
                        {post.tag}
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" /> {new Date(post.published_at || post.created_at).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US')}
                    </span>
                  </div>
                  <h3 className="font-bold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                    {lang === 'bn' ? post.title_bn : post.title_en}
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 flex-1">
                    {lang === 'bn' ? post.excerpt_bn : post.excerpt_en}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BlogPreviewSection;
