import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { ArrowRight, Star, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import OrderDialog from '@/components/OrderDialog';
import { supabase } from '@/integrations/supabase/client';

const CATEGORY_NAME = 'WordPress Themes';

const WordPressThemesSection = () => {
  const { lang, formatPrice } = useLanguage();
  const [products, setProducts] = useState<any[]>([]);
  const [orderProduct, setOrderProduct] = useState<any>(null);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .eq('category', 'wordpress')
        .or('name.ilike.%theme%,name.ilike.%Woodmart%,name.ilike.%XStore%,name.ilike.%NewsPaper%,name.ilike.%template%')
        .order('sold', { ascending: false })
        .limit(4);
      setProducts(data || []);
    };
    fetch();
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="py-14 sm:py-18">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-10 justify-center">
          <div className="h-[2px] flex-1 max-w-[120px] bg-gradient-to-r from-transparent to-primary" />
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground uppercase tracking-wide">
            {lang === 'bn' ? 'ওয়ার্ডপ্রেস থিম' : 'WordPress Themes'}
          </h2>
          <div className="h-[2px] flex-1 max-w-[120px] bg-gradient-to-l from-transparent to-primary" />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 items-stretch">
          {products.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="h-full"
            >
              <div className="group rounded-xl bg-card border border-border/30 hover:border-primary/30 transition-all duration-300 overflow-hidden hover:shadow-lg hover:-translate-y-1 flex flex-col h-full">
                <Link to={`/product/${product.slug || product.id}`}>
                  <div className="relative aspect-square overflow-hidden">
                    <img src={product.image_url || '/placeholder.svg'} alt={lang === 'bn' ? (product.name_bn || product.name) : product.name} className="w-full h-full object-cover" loading="lazy" />
                    {product.badge && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold rounded bg-primary text-primary-foreground">
                        {product.badge}
                      </span>
                    )}
                  </div>
                </Link>
                <div className="p-3 sm:p-4 border-t border-border/20 flex flex-col flex-1">
                  <Link to={`/product/${product.slug || product.id}`}>
                    <h3 className="font-semibold text-foreground text-sm mb-1.5 line-clamp-1 group-hover:text-primary transition-colors">
                      {lang === 'bn' ? (product.name_bn || product.name) : product.name}
                    </h3>
                  </Link>
                  <div className="flex items-center gap-1 mb-2">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className={`w-3 h-3 ${j < Math.round(product.rating || 4.5) ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`} />
                    ))}
                    <span className="text-[10px] text-muted-foreground ml-1">({product.reviews || 0}) · {product.sold || 0}+ Sold</span>
                  </div>
                  <div className="mt-auto flex flex-col gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-destructive">{formatPrice(product.price)}</span>
                      {product.original_price && <span className="text-xs text-muted-foreground line-through">{formatPrice(product.original_price)}</span>}
                    </div>
                    <Button
                      size="sm"
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOrderProduct(product); }}
                      className="gradient-bg text-primary-foreground text-[10px] sm:text-xs h-7 w-full rounded-lg"
                    >
                      <ShoppingCart className="w-3 h-3 mr-1" />
                      {lang === 'bn' ? 'অর্ডার করুন' : 'Order Now'}
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="flex justify-center mt-8">
          <Link
            to="/shop?category=WordPress Themes"
            className="inline-flex items-center justify-center gap-3 px-10 py-3.5 rounded-full border-2 border-destructive text-destructive font-bold text-base tracking-wide hover:bg-destructive/10 hover:shadow-[0_0_20px_rgba(239,68,68,0.3)] transition-all duration-300"
          >
            {lang === 'bn' ? 'আরো দেখুন' : 'View More'}
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>

      {orderProduct && (
        <OrderDialog
          open={!!orderProduct}
          onOpenChange={(open) => !open && setOrderProduct(null)}
          productName={orderProduct.name}
          price={orderProduct.price}
          originalPrice={orderProduct.original_price}
        />
      )}
    </section>
  );
};

export default WordPressThemesSection;
