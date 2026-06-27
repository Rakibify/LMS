import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { ArrowRight, Star, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import OrderDialog from '@/components/OrderDialog';
import { supabase } from '@/integrations/supabase/client';

export interface CustomSection {
  id: string;
  title_bn: string;
  title_en: string;
  product_ids: string[];
  is_active: boolean;
  color: string; // tailwind color like 'primary', 'accent', 'destructive'
  show_view_more: boolean;
  view_more_category: string;
}

interface Props {
  section: CustomSection;
}

const colorMap: Record<string, { line: string; border: string; hover: string; badge: string }> = {
  primary: { line: 'to-primary', border: 'hover:border-primary/30', hover: 'group-hover:text-primary', badge: 'bg-primary text-primary-foreground' },
  accent: { line: 'to-accent', border: 'hover:border-accent/30', hover: 'group-hover:text-accent', badge: 'bg-accent text-accent-foreground' },
  destructive: { line: 'to-destructive', border: 'hover:border-destructive/30', hover: 'group-hover:text-destructive', badge: 'bg-destructive text-destructive-foreground' },
  green: { line: 'to-green-500', border: 'hover:border-green-500/30', hover: 'group-hover:text-green-500', badge: 'bg-green-500 text-white' },
  orange: { line: 'to-orange-500', border: 'hover:border-orange-500/30', hover: 'group-hover:text-orange-500', badge: 'bg-orange-500 text-white' },
  pink: { line: 'to-pink-500', border: 'hover:border-pink-500/30', hover: 'group-hover:text-pink-500', badge: 'bg-pink-500 text-white' },
};

const CustomProductSection = ({ section }: Props) => {
  const { lang, formatPrice } = useLanguage();
  const [products, setProducts] = useState<any[]>([]);
  const [orderProduct, setOrderProduct] = useState<any>(null);

  useEffect(() => {
    if (!section.product_ids || section.product_ids.length === 0) return;
    const fetch = async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .in('id', section.product_ids)
        .eq('is_active', true);
      // Preserve order from product_ids
      if (data) {
        const ordered = section.product_ids
          .map(id => data.find(p => p.id === id))
          .filter(Boolean);
        setProducts(ordered);
      }
    };
    fetch();
  }, [section.product_ids]);

  if (products.length === 0) return null;

  const colors = colorMap[section.color] || colorMap.primary;

  return (
    <section className="py-14 sm:py-18">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-10 justify-center">
          <div className={`h-[2px] flex-1 max-w-[120px] bg-gradient-to-r from-transparent ${colors.line}`} />
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground uppercase tracking-wide">
            {lang === 'bn' ? section.title_bn : section.title_en}
          </h2>
          <div className={`h-[2px] flex-1 max-w-[120px] bg-gradient-to-l from-transparent ${colors.line}`} />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {products.map((product, i) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <div className={`group rounded-xl bg-card border border-border/30 ${colors.border} transition-all duration-300 overflow-hidden hover:shadow-lg hover:-translate-y-1`}>
                <Link to={`/product/${product.slug || product.id}`}>
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img src={product.image_url || '/placeholder.svg'} alt={lang === 'bn' ? (product.name_bn || product.name) : product.name} className="w-full h-full object-cover" loading="lazy" />
                    {product.badge && (
                      <span className={`absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold rounded ${colors.badge}`}>
                        {product.badge}
                      </span>
                    )}
                  </div>
                </Link>
                <div className="p-3 sm:p-4 border-t border-border/20">
                  <Link to={`/product/${product.slug || product.id}`}>
                    <h3 className={`font-semibold text-foreground text-sm mb-1.5 line-clamp-1 ${colors.hover} transition-colors`}>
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

        {section.show_view_more && section.view_more_category && (
          <div className="flex justify-center mt-8">
            <Link
              to={`/shop?category=${encodeURIComponent(section.view_more_category)}`}
              className="inline-flex items-center justify-center gap-3 px-10 py-3.5 rounded-full border-2 border-destructive text-destructive font-bold text-base tracking-wide hover:bg-destructive/10 hover:shadow-[0_0_20px_rgba(239,68,68,0.3)] transition-all duration-300"
            >
              {lang === 'bn' ? 'আরো দেখুন' : 'View More'}
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        )}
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

export default CustomProductSection;
