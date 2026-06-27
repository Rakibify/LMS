import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';
import { Star, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import OrderDialog from '@/components/OrderDialog';
import { supabase } from '@/integrations/supabase/client';

const FreeFireSection = () => {
  const { lang, formatPrice } = useLanguage();
  const [products, setProducts] = useState<any[]>([]);
  const [orderProduct, setOrderProduct] = useState<any>(null);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .eq('category', 'free-fire')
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
          <div className="h-[2px] flex-1 max-w-[120px] bg-gradient-to-r from-transparent to-destructive" />
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-foreground uppercase tracking-wide">
            FREE FIRE
          </h2>
          <div className="h-[2px] flex-1 max-w-[120px] bg-gradient-to-l from-transparent to-destructive" />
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
              <div className="group rounded-xl bg-card border border-border/30 hover:border-primary/30 transition-all duration-300 overflow-hidden hover:shadow-lg hover:-translate-y-1">
                <Link to={`/product/${product.slug || product.id}`}>
                  <div className="relative aspect-square bg-gradient-to-br from-secondary/50 to-secondary/20 flex items-center justify-center overflow-hidden">
                    <img src={product.image_url || '/placeholder.svg'} alt={lang === 'bn' ? (product.name_bn || product.name) : product.name} className="w-full h-full object-cover" />
                    {product.badge && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold rounded bg-destructive text-destructive-foreground">
                        {product.badge}
                      </span>
                    )}
                    {product.stock === 0 && (
                      <span className="absolute top-2 right-2 px-2 py-0.5 text-[10px] font-bold rounded bg-muted text-muted-foreground">
                        Stock Out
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
                      onClick={() => setOrderProduct(product)}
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

export default FreeFireSection;
