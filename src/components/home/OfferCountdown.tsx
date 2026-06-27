import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Clock, ArrowRight, Flame, Star, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import OrderDialog from '@/components/OrderDialog';
import { supabase } from '@/integrations/supabase/client';

const FOUR_HOURS = 4 * 60 * 60 * 1000;

const useCountdown = () => {
  const getTarget = () => {
    const stored = localStorage.getItem('offer_countdown_target');
    if (stored) {
      const target = parseInt(stored);
      if (target > Date.now()) return target;
    }
    const newTarget = Date.now() + FOUR_HOURS;
    localStorage.setItem('offer_countdown_target', String(newTarget));
    return newTarget;
  };

  const targetRef = useRef(getTarget());
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, targetRef.current - Date.now());
      if (diff === 0) {
        const newTarget = Date.now() + FOUR_HOURS;
        localStorage.setItem('offer_countdown_target', String(newTarget));
        targetRef.current = newTarget;
      }
      const current = Math.max(0, targetRef.current - Date.now());
      setTimeLeft({
        hours: Math.floor(current / 3600000),
        minutes: Math.floor((current % 3600000) / 60000),
        seconds: Math.floor((current % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return timeLeft;
};

const OfferCountdown = () => {
  const { lang, formatPrice } = useLanguage();
  const { hours, minutes, seconds } = useCountdown();
  const [products, setProducts] = useState<any[]>([]);
  const [orderProduct, setOrderProduct] = useState<any>(null);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data: settingData } = await supabase
        .from('site_settings')
        .select('value')
        .eq('key', 'offer_products')
        .maybeSingle();

      const selectedIds: string[] = Array.isArray(settingData?.value) ? (settingData.value as any[]).map(String) : [];

      if (selectedIds.length > 0) {
        const { data } = await supabase.from('products').select('*').in('id', selectedIds).eq('is_active', true);
        setProducts(data || []);
      } else {
        const { data } = await supabase.from('products').select('*').eq('is_active', true).not('original_price', 'is', null).order('sold', { ascending: false }).limit(4);
        setProducts(data || []);
      }
    };
    fetchProducts();
  }, []);

  const getDiscountBadge = (price: number, originalPrice?: number | null) => {
    if (!originalPrice || originalPrice <= price) return null;
    const pct = Math.round(((originalPrice - price) / originalPrice) * 100);
    return `${pct}% OFF`;
  };

  const TimeBox = ({ value, label }: { value: number; label: string }) => (
    <div className="flex flex-col items-center">
      <span className="text-lg sm:text-xl font-extrabold text-foreground bg-secondary rounded-md w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center tabular-nums">
        {String(value).padStart(2, '0')}
      </span>
      <span className="text-[9px] text-muted-foreground mt-0.5 uppercase tracking-wide">{label}</span>
    </div>
  );

  if (products.length === 0) return null;

  return (
    <section className="py-14 sm:py-18">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mb-10">
          <div className="hidden sm:block h-[2px] flex-1 max-w-[80px] bg-gradient-to-r from-transparent to-destructive" />
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground uppercase tracking-wide flex items-center gap-2">
            <Flame className="w-7 h-7 text-destructive" />
            {lang === 'bn' ? 'অফার চলছে' : 'Offers Running'}
          </h2>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-destructive" />
            <span className="text-xs text-muted-foreground">{lang === 'bn' ? 'শেষ হবে:' : 'Ends in:'}</span>
            <TimeBox value={hours} label={lang === 'bn' ? 'ঘন্টা' : 'Hrs'} />
            <span className="text-lg font-bold text-muted-foreground">:</span>
            <TimeBox value={minutes} label={lang === 'bn' ? 'মিনিট' : 'Min'} />
            <span className="text-lg font-bold text-muted-foreground">:</span>
            <TimeBox value={seconds} label={lang === 'bn' ? 'সেকেন্ড' : 'Sec'} />
          </div>
          <div className="hidden sm:block h-[2px] flex-1 max-w-[80px] bg-gradient-to-l from-transparent to-destructive" />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {products.map((product, i) => {
            const discountBadge = getDiscountBadge(product.price, product.original_price);
            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <div className="group rounded-2xl bg-card border border-destructive/20 hover:border-destructive/50 transition-all duration-300 overflow-hidden hover:shadow-lg hover:shadow-destructive/10 hover:-translate-y-1">
                  <Link to={`/product/${product.slug || product.id}`}>
                    <div className="relative aspect-square bg-gradient-to-br from-secondary/50 to-secondary/20 flex items-center justify-center overflow-hidden">
                      <img src={product.image_url || '/placeholder.svg'} alt={lang === 'bn' ? (product.name_bn || product.name) : product.name} className="w-full h-full object-cover" loading="lazy" />
                      {discountBadge && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold rounded bg-destructive text-destructive-foreground shadow-md">
                          {discountBadge}
                        </span>
                      )}
                    </div>
                  </Link>
                  <div className="p-3 sm:p-4 border-t border-border/20">
                    <Link to={`/product/${product.slug || product.id}`}>
                      <h3 className="font-semibold text-foreground text-sm mb-1.5 line-clamp-1 group-hover:text-primary transition-colors">
                        {lang === 'bn' ? (product.name_bn || product.name) : product.name}
                      </h3>
                    </Link>
                    <div className="flex items-center gap-1 mb-2 flex-wrap">
                      {[...Array(5)].map((_, j) => (
                        <Star key={j} className={`w-3 h-3 ${j < Math.round(product.rating || 4.5) ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`} />
                      ))}
                      <span className="text-[10px] text-muted-foreground ml-1">({product.reviews || 0})</span>
                      <span className="text-[10px] text-muted-foreground">· {product.sold || 0}+ Sold</span>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-destructive">{formatPrice(product.price)}</span>
                        {product.original_price && <span className="text-xs text-muted-foreground line-through">{formatPrice(product.original_price)}</span>}
                      </div>
                      <Button
                        size="sm"
                        onClick={(e) => { e.preventDefault(); setOrderProduct(product); }}
                        className="gradient-bg text-primary-foreground text-[10px] sm:text-xs h-7 w-full rounded-lg"
                      >
                        <ShoppingCart className="w-3 h-3 mr-1" />
                        {lang === 'bn' ? 'অর্ডার করুন' : 'Order Now'}
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <Link to="/shop?filter=offers">
            <Button variant="outline" className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive px-8">
              {lang === 'bn' ? 'আরো অফার দেখুন' : 'More Offers'}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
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

export default OfferCountdown;
