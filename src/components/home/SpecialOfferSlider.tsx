import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Star } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const SpecialOfferSlider = () => {
  const { lang, formatPrice } = useLanguage();
  const [products, setProducts] = useState<any[]>([]);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      const { data: settingData } = await supabase
        .from('site_settings').select('value').eq('key', 'special_offer_products').maybeSingle();
      const selectedIds: string[] = Array.isArray(settingData?.value) ? (settingData.value as any[]).map(String) : [];
      if (selectedIds.length > 0) {
        const { data } = await supabase.from('products').select('*').in('id', selectedIds).eq('is_active', true);
        setProducts(data || []);
      } else {
        const { data } = await supabase.from('products').select('*').eq('is_active', true).order('sold', { ascending: false }).limit(12);
        setProducts(data || []);
      }
    };
    fetchProducts();
  }, []);

  if (products.length === 0) return null;

  const borderColors = [
    'border-cyan-400', 'border-green-400', 'border-violet-500', 'border-green-500',
    'border-red-500', 'border-orange-400', 'border-pink-400', 'border-blue-400',
    'border-purple-400', 'border-yellow-400',
  ];

  const duration = products.length * 6;

  return (
    <section className="py-14 sm:py-18">
      <div className="max-w-7xl mx-auto px-0 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-10 justify-center">
          <div className="h-[2px] flex-1 max-w-[120px] bg-gradient-to-r from-transparent to-destructive" />
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground uppercase tracking-wide">
            {lang === 'bn' ? 'স্পেশাল অফার' : 'Special Offer'}
          </h2>
          <div className="h-[2px] flex-1 max-w-[120px] bg-gradient-to-l from-transparent to-destructive" />
        </div>

        <div
          className="relative overflow-hidden"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* PC only fade */}
          <div className="hidden sm:block absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
          <div className="hidden sm:block absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />

          <div
            className="flex gap-4 sm:gap-5 w-max"
            style={{
              animation: `special-offer-marquee ${duration}s linear infinite`,
              animationPlayState: isPaused ? 'paused' : 'running',
            }}
          >
            {[...products, ...products, ...products].map((product, idx) => {
              const borderColor = borderColors[idx % borderColors.length];
              return (
                <div key={`${product.id}-${idx}`} className="flex-shrink-0 w-[140px] sm:w-[220px] lg:w-[250px]">
                  <Link to={`/product/${product.slug || product.id}`} className="group/card block">
                    <div className={`rounded-xl border-2 ${borderColor} bg-card overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-primary/10`}>
                      <div className="relative aspect-square overflow-hidden">
                        <img src={product.image_url || '/placeholder.svg'} alt={product.name} className="w-full h-full object-cover transition-transform duration-300 group-hover/card:scale-110" loading="lazy" />
                        {product.badge && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 text-[10px] font-bold rounded bg-destructive text-destructive-foreground shadow-md">
                            {product.badge}
                          </span>
                        )}
                      </div>
                      <div className="p-3 sm:p-4 bg-card border-t border-border/20">
                        <h3 className="font-semibold text-foreground text-sm mb-1.5 line-clamp-1 group-hover/card:text-primary transition-colors">
                          {lang === 'bn' ? (product.name_bn || product.name) : product.name}
                        </h3>
                        <div className="flex items-center gap-0.5 mb-1.5">
                          {[...Array(5)].map((_, j) => (
                            <Star key={j} className={`w-3 h-3 flex-shrink-0 ${j < Math.round(product.rating || 4.5) ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`} />
                          ))}
                          <span className="text-[9px] text-muted-foreground ml-1 whitespace-nowrap">({product.reviews || 0}) · {product.sold || 0}+</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-destructive">{formatPrice(product.price)}</span>
                          {product.original_price && <span className="text-xs text-muted-foreground line-through">{formatPrice(product.original_price)}</span>}
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SpecialOfferSlider;
