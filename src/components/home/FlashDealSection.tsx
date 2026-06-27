import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Star, ArrowRight, Flame, Timer, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import OrderDialog from '@/components/OrderDialog';
import { supabase } from '@/integrations/supabase/client';

const useFlashCountdown = () => {
  const [target] = useState(() => {
    const stored = localStorage.getItem('flash_deal_target');
    if (stored) {
      const t = parseInt(stored);
      if (t > Date.now()) return new Date(t);
    }
    const newTarget = Date.now() + 2 * 86400000 + 8 * 3600000;
    localStorage.setItem('flash_deal_target', String(newTarget));
    return new Date(newTarget);
  });
  const [left, setLeft] = useState({ d: 0, h: 0, m: 0, s: 0, finished: false });
  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, target.getTime() - Date.now());
      if (diff === 0) { setLeft({ d: 0, h: 0, m: 0, s: 0, finished: true }); return; }
      setLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
        finished: false,
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  return left;
};

const FlashDealSection = () => {
  const { lang, formatPrice } = useLanguage();
  const countdown = useFlashCountdown();
  const [products, setProducts] = useState<any[]>([]);
  const [orderProduct, setOrderProduct] = useState<any>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data: settingData } = await supabase
        .from('site_settings').select('value').eq('key', 'flash_deal_products').maybeSingle();

      const selectedIds: string[] = Array.isArray(settingData?.value) ? (settingData.value as any[]).map(String) : [];

      if (selectedIds.length > 0) {
        const { data } = await supabase.from('products').select('*').in('id', selectedIds).eq('is_active', true);
        setProducts(data || []);
      } else {
        const { data } = await supabase.from('products').select('*').eq('is_active', true).eq('is_featured', true).order('sold', { ascending: false }).limit(4);
        setProducts(data || []);
      }
    };
    fetchProducts();
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-border/30 bg-card/50 p-5 sm:p-8">
          {/* Header row */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Flame className="w-5 h-5 text-destructive" />
                <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">
                  {lang === 'bn' ? 'ফ্ল্যাশ ডিল' : 'Flash Deal'}
                </h2>
              </div>
              {countdown.finished ? (
                <p className="text-sm text-muted-foreground">
                  {lang === 'bn' ? 'কাউন্টডাউন শেষ!' : 'The countdown is finished!'}
                </p>
              ) : (
                <div className="flex items-center gap-1.5">
                  <Timer className="w-4 h-4 text-muted-foreground" />
                  {[
                    { v: countdown.d, l: lang === 'bn' ? 'দি' : 'd' },
                    { v: countdown.h, l: lang === 'bn' ? 'ঘ' : 'h' },
                    { v: countdown.m, l: lang === 'bn' ? 'মি' : 'm' },
                    { v: countdown.s, l: lang === 'bn' ? 'সে' : 's' },
                  ].map((t, i) => (
                    <span key={i} className="inline-flex items-center gap-0.5">
                      <span className="bg-secondary text-foreground font-bold text-sm rounded px-1.5 py-0.5 tabular-nums min-w-[28px] text-center">
                        {String(t.v).padStart(2, '0')}
                      </span>
                      <span className="text-[10px] text-muted-foreground">{t.l}</span>
                      {i < 3 && <span className="text-muted-foreground mx-0.5">:</span>}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <Link to="/shop">
              <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white border-0 rounded-lg px-5">
                {lang === 'bn' ? 'সব দেখুন' : 'View All'}
              </Button>
            </Link>
          </div>

          {/* Products grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {products.map((product, i) => {
              const discount = product.original_price ? Math.round(((product.original_price - product.price) / product.original_price) * 100) : 0;
              return (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Link to={`/product/${product.slug || product.id}`} className="group block">
                    <div className="relative rounded-xl border border-border/30 bg-card overflow-hidden hover:border-primary/30 transition-all">
                      <div className="aspect-square overflow-hidden">
                        <img src={product.image_url || '/placeholder.svg'} alt={lang === 'bn' ? (product.name_bn || product.name) : product.name} className="w-full h-full object-cover" loading="lazy" />
                        {product.badge && (
                          <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 text-[9px] font-bold rounded bg-green-500 text-white">
                            {product.badge}
                          </span>
                        )}
                        {discount > 0 && (
                          <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 text-[9px] font-bold rounded bg-destructive text-destructive-foreground">
                            {discount}% OFF
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="mt-1.5 px-0.5">
                      <h3 className="text-xs sm:text-sm font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors leading-snug">
                        {lang === 'bn' ? (product.name_bn || product.name) : product.name}
                      </h3>
                      <div className="flex items-center gap-1 mt-1 flex-wrap">
                        {[...Array(5)].map((_, j) => (
                          <Star key={j} className={`w-3 h-3 ${j < Math.round(product.rating || 4.5) ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`} />
                        ))}
                        <span className="text-[10px] text-muted-foreground">({product.reviews || 0}) · {product.sold || 0}+ Sold</span>
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="text-sm font-bold text-green-500">{formatPrice(product.price)}</span>
                        {product.original_price && <span className="text-[10px] text-muted-foreground line-through">{formatPrice(product.original_price)}</span>}
                      </div>
                    </div>
                  </Link>
                  <Button
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); setOrderProduct(product); }}
                    className="w-full mt-1.5 gradient-bg text-primary-foreground text-[10px] h-7 rounded-lg"
                  >
                    <ShoppingCart className="w-3 h-3 mr-1" />
                    {lang === 'bn' ? 'অর্ডার করুন' : 'Order Now'}
                  </Button>
                </motion.div>
              );
            })}
          </div>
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

export default FlashDealSection;
