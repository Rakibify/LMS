import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import OrderDialog from '@/components/OrderDialog';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import { ShoppingBag, Download } from 'lucide-react';
import { Product } from '@/hooks/useProducts';
import { toast } from 'sonner';

interface Props {
  product: Product;
}

export default function DarkProductCard({ product }: Props) {
  const { lang, formatPrice } = useLanguage();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [showOrderDialog, setShowOrderDialog] = useState(false);

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowOrderDialog(true);
  };
  const isDigital = product.delivery_type === 'digital';

  return (
    <div className="glass bg-card/40 dark:bg-card/20 border border-border/50 rounded-2xl sm:rounded-3xl p-3 sm:p-4 flex flex-col h-full hover:shadow-glow hover:-translate-y-1 hover:border-primary/50 transition-all duration-300 group overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      
      {/* Badge */}
      {product.badge && (
        <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-10 gradient-bg text-white text-[9px] sm:text-[10px] font-bold px-2 sm:px-3 py-1 rounded-full shadow-sm">
          {product.badge}
        </div>
      )}
      {isDigital && !product.badge && (
        <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-10 bg-blue-500 text-white text-[9px] sm:text-[10px] font-bold px-2 sm:px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
          <Download className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> Digital
        </div>
      )}

      {/* Image Container */}
      <div className="relative aspect-video rounded-xl sm:rounded-2xl overflow-hidden mb-3 sm:mb-5 bg-muted/50 border border-border/30 flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
        {product.image_url ? (
          <img 
            src={product.image_url} 
            alt={product.name} 
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs sm:text-sm font-medium">
            No Image
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1">
        <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1 sm:mb-1.5">{product.category}</span>
        
        {/* Title */}
        <h3 className="font-bold text-foreground text-sm sm:text-base lg:text-[18px] leading-tight mb-2 sm:mb-2 line-clamp-2 group-hover:text-primary transition-colors">
          <Link to={`/product/${product.slug}`}>
            {product.name}
          </Link>
        </h3>

        {/* Pricing */}
        <div className="flex flex-wrap items-center gap-1 sm:gap-2 mb-3 sm:mb-5 mt-auto">
          <span className="text-lg sm:text-xl lg:text-2xl font-black text-primary drop-shadow-sm leading-none">{formatPrice(product.price)}</span>
          {product.original_price && product.original_price > product.price && (
            <span className="text-xs sm:text-sm font-semibold text-muted-foreground/60 line-through decoration-muted-foreground/40 leading-none">{formatPrice(product.original_price)}</span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col xl:flex-row items-stretch gap-2 sm:gap-3 mt-auto pt-3 sm:pt-4 border-t border-border/40 relative z-20">
          <button onClick={handleBuyNow} className="flex-1 flex items-center justify-center gap-1 sm:gap-1.5 glass hover:bg-secondary/80 text-foreground py-2 sm:py-2.5 px-1 sm:px-2 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold transition-all shadow-sm hover:shadow-md whitespace-nowrap">
            Buy Now <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
          </button>
          <Link 
            to={`/product/${product.slug}`} 
            className="flex-1 flex items-center justify-center gap-1 sm:gap-1.5 gradient-bg hover:opacity-90 text-primary-foreground py-2 sm:py-2.5 px-1 sm:px-2 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold transition-all shadow-md hover:shadow-glow whitespace-nowrap"
          >
            Details <Download className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
          </Link>
        </div>
      </div>
      
      <OrderDialog 
        open={showOrderDialog} 
        onOpenChange={setShowOrderDialog}
        productName={product.name}
        price={product.price}
        originalPrice={product.original_price || product.price}
        downloadUrl={product.download_url || undefined}
      />
    </div>
  );
}
