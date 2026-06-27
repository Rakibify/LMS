import { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import SeoHead from '@/components/SeoHead';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, Clock, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

const Blog = () => {
  const { lang } = useLanguage();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false });
      setPosts(data || []);
      setLoading(false);
    };
    fetch();
  }, []);

  return (
    <MainLayout>
      <SeoHead page="blog" />
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              {lang === 'bn' ? 'ব্লগ ও টিপস' : 'Blog & Tips'}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {lang === 'bn' ? 'ডিজিটাল প্রোডাক্ট সম্পর্কে দরকারি টিপস ও গাইড পড়ুন' : 'Read useful tips and guides about digital products'}
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              {lang === 'bn' ? 'কোনো ব্লগ পোস্ট নেই' : 'No blog posts yet'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post, i) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Link
                    to={`/blog/${post.slug}`}
                    className="group block rounded-xl bg-card border border-border/30 hover:border-primary/30 transition-all duration-300 overflow-hidden hover:shadow-lg hover:-translate-y-1"
                  >
                    {post.image_url ? (
                      <div className="aspect-[16/9] overflow-hidden">
                        <img src={post.image_url} alt={lang === 'bn' ? post.title_bn : post.title_en} className="w-full h-full object-cover" loading="lazy" />
                      </div>
                    ) : (
                      <div className={`aspect-[16/9] bg-gradient-to-br ${post.gradient || 'from-violet-900/30 to-purple-900/30'} flex items-center justify-center`}>
                        <span className="text-5xl opacity-50">📰</span>
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex items-center gap-3 mb-3">
                        {post.tag && (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-primary/10 text-primary border border-primary/20 flex items-center gap-1">
                            <Tag className="w-3 h-3" /> {post.tag}
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" /> {new Date(post.published_at || post.created_at).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US')}
                        </span>
                        {post.read_time && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" /> {post.read_time}
                          </span>
                        )}
                      </div>
                      <h2 className="font-bold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                        {lang === 'bn' ? post.title_bn : post.title_en}
                      </h2>
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {lang === 'bn' ? post.excerpt_bn : post.excerpt_en}
                      </p>
                      <span className="inline-flex items-center gap-1 mt-3 text-sm font-medium text-primary">
                        {lang === 'bn' ? 'পড়ুন' : 'Read More'} <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </MainLayout>
  );
};

export default Blog;
