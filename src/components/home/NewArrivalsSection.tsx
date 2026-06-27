import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const NewArrivalsSection = () => {
  const { lang, formatPrice } = useLanguage();
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(6);
      setProducts(data || []);
    };
    fetch();
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-accent" />
              <span className="text-xs font-semibold text-accent uppercase tracking-wider">
                {lang === 'bn' ? 'নতুন এসেছে' : 'Just Arrived'}
              </span>
            </div>
            <h2 className="text-xl sm:text-3xl lg:text-4xl font-bold text-foreground">
              {lang === 'bn' ? 'নতুন প্রোডাক্ট' : 'New Arrivals'}
            </h2>
          </div>
          <Link to="/shop" className="hidden sm:flex items-center gap-1 text-sm font-medium text-primary hover:text-primary/80 transition-colors">
            {lang === 'bn' ? 'সব দেখুন' : 'View All'} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {products.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
            >
              <Link
                to={`/product/${product.slug || product.id}`}
                className="group block rounded-xl bg-card border border-border/30 hover:border-accent/30 transition-all duration-300 overflow-hidden hover:shadow-lg hover:-translate-y-1"
              >
                <div className="relative aspect-square overflow-hidden">
                  <img src={product.image_url || '/placeholder.svg'} alt={lang === 'bn' ? (product.name_bn || product.name) : product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform" loading="lazy" />
                  {product.category && (
                    <span className="absolute top-2 right-2 px-2 py-0.5 text-[9px] font-bold rounded bg-accent/20 text-accent border border-accent/20">
                      {product.category}
                    </span>
                  )}
                  <span className="absolute top-2 left-2 px-1.5 py-0.5 text-[9px] font-bold rounded bg-green-500/20 text-green-400">
                    NEW
                  </span>
                </div>
                <div className="p-3 text-center border-t border-border/20">
                  <h3 className="font-medium text-foreground text-xs mb-1.5 line-clamp-1">
                    {lang === 'bn' ? (product.name_bn || product.name) : product.name}
                  </h3>
                  <p className="text-[10px] text-muted-foreground mb-1">{product.sold || 0}+ Sold</p>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-sm font-bold text-primary">{formatPrice(product.price)}</span>
                    {product.original_price && <span className="text-xs text-muted-foreground line-through">{formatPrice(product.original_price)}</span>}
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default NewArrivalsSection;
