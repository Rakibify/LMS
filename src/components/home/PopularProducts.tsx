import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { ShoppingCart, ArrowRight, Star, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import OrderDialog from '@/components/OrderDialog';
import { useProducts } from '@/hooks/useProducts';

const PopularProducts = () => {
  const { t, lang, formatPrice } = useLanguage();
  const { products, loading } = useProducts();
  const [orderProduct, setOrderProduct] = useState<any>(null);

  // Show first 8 featured or all products
  const displayProducts = products.filter(p => p.is_featured).length >= 4
    ? products.filter(p => p.is_featured).slice(0, 8)
    : products.slice(0, 8);

  if (loading) {
    return (
      <section className="py-16 sm:py-20">
        <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      </section>
    );
  }

  if (displayProducts.length === 0) return null;

  return (
    <section className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-3">{t('products.title')}</h2>
            <p className="text-muted-foreground">{t('products.subtitle')}</p>
          </div>
          <Link to="/shop" className="hidden sm:flex items-center gap-1 text-sm text-primary hover:underline">
            {t('products.viewAll')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 items-stretch">
          {displayProducts.map((product, i) => {
            const discount = product.original_price ? Math.round(((product.original_price - product.price) / product.original_price) * 100) : 0;
            return (
              <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className="h-full">
                <div className="group rounded-2xl bg-card border border-border/30 hover:border-primary/30 transition-all duration-300 overflow-hidden hover:shadow-lg hover:shadow-primary/5 flex flex-col h-full">
                  <Link to={`/product/${product.slug}`}>
                    <div className="relative aspect-square bg-secondary/30 flex items-center justify-center overflow-hidden">
                      {product.image_url ? (
                        <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" loading="lazy" />
                      ) : (
                        <div className="text-muted-foreground text-sm">No Image</div>
                      )}
                      {product.badge && <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold rounded-md gradient-bg text-primary-foreground">{product.badge}</span>}
                      {discount > 0 && <span className="absolute top-2 right-2 px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-destructive text-destructive-foreground">-{discount}%</span>}
                    </div>
                  </Link>
                  <div className="p-3 sm:p-4 flex flex-col flex-1">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wide mb-1">{product.category}</p>
                    <Link to={`/product/${product.slug}`}>
                      <h3 className="font-semibold text-foreground text-sm mb-2 group-hover:text-primary transition-colors line-clamp-1">
                        {lang === 'bn' ? (product.name_bn || product.name) : product.name}
                      </h3>
                    </Link>
                    <div className="flex items-center gap-1 mb-2 flex-wrap">
                      {[...Array(5)].map((_, j) => (
                        <Star key={j} className={`w-3 h-3 ${j < Math.floor(product.rating || 0) ? 'fill-yellow-400 text-yellow-400' : 'fill-muted text-muted'}`} />
                      ))}
                      <span className="text-[10px] text-muted-foreground ml-1">({product.reviews || 0}) · {product.sold || 0}+ Sold</span>
                    </div>
                    <div className="mt-auto flex flex-col gap-1.5">
                      <div>
                        <span className="text-sm sm:text-base font-bold text-foreground">{formatPrice(product.price)}</span>
                        {product.original_price && <span className="text-xs text-muted-foreground line-through ml-1">{formatPrice(product.original_price)}</span>}
                      </div>
                      <Button size="sm" onClick={() => setOrderProduct(product)} className="gradient-bg text-primary-foreground text-[10px] sm:text-xs h-7 w-full rounded-lg">
                        <ShoppingCart className="w-3 h-3 mr-1" />
                        {lang === 'bn' ? 'অর্ডার' : 'Order'}
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="text-center mt-8 sm:hidden">
          <Link to="/shop"><Button variant="outline" className="border-border/50">{t('products.viewAll')} <ArrowRight className="w-4 h-4 ml-1" /></Button></Link>
        </div>
      </div>

      {orderProduct && (
        <OrderDialog open={!!orderProduct} onOpenChange={(open) => !open && setOrderProduct(null)} productName={orderProduct.name} price={orderProduct.price} originalPrice={orderProduct.original_price || orderProduct.price} />
      )}
    </section>
  );
};

export default PopularProducts;
