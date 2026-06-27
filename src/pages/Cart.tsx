import { Link } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import SeoHead from '@/components/SeoHead';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { Trash2, Plus, Minus, ShoppingCart, ArrowLeft, Zap, Shield, Truck, Tag, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import OrderDialog from '@/components/OrderDialog';

const Cart = () => {
  const { lang, formatPrice } = useLanguage();
  const { items, removeFromCart, updateQuantity, clearCart, totalPrice, coupon, applyCoupon, removeCoupon, finalPrice } = useCart();
  const [orderOpen, setOrderOpen] = useState(false);
  const [couponInput, setCouponInput] = useState('');

  const totalOriginal = items.reduce((sum, i) => sum + i.originalPrice * i.quantity, 0);
  const totalSaved = totalOriginal - finalPrice;

  if (items.length === 0) {
    return (
      <MainLayout>
        <SeoHead page="cart" />
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="w-24 h-24 rounded-full bg-secondary/50 flex items-center justify-center mx-auto">
              <ShoppingCart className="w-12 h-12 text-muted-foreground" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
              {lang === 'bn' ? 'আপনার কার্ট খালি' : 'Your Cart is Empty'}
            </h1>
            <p className="text-muted-foreground max-w-md mx-auto">
              {lang === 'bn'
                ? 'এখনও কোনো প্রোডাক্ট যোগ করা হয়নি। আমাদের শপ থেকে পছন্দের প্রোডাক্ট বেছে নিন।'
                : 'No products added yet. Browse our shop and pick your favorites.'
              }
            </p>
            <Link to="/shop">
              <Button size="lg" className="gradient-bg text-primary-foreground border-0 h-12 px-8 glow">
                <ShoppingCart className="w-4 h-4 mr-2" />
                {lang === 'bn' ? 'শপে যান' : 'Go to Shop'}
              </Button>
            </Link>
          </motion.div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <SeoHead page="cart" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 pb-24 md:pb-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link to="/shop" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-2">
              <ArrowLeft className="w-4 h-4" /> {lang === 'bn' ? 'শপিং চালিয়ে যান' : 'Continue Shopping'}
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
              {lang === 'bn' ? 'শপিং কার্ট' : 'Shopping Cart'}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {lang === 'bn' ? `${items.length}টি আইটেম` : `${items.length} item${items.length > 1 ? 's' : ''}`}
            </p>
          </div>
          <Button onClick={clearCart} variant="outline" size="sm" className="border-destructive/30 text-destructive hover:bg-destructive/10">
            <Trash2 className="w-3.5 h-3.5 mr-1" />
            {lang === 'bn' ? 'সব মুছুন' : 'Clear All'}
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-3">
            <AnimatePresence>
              {items.map((item, index) => {
                const discount = Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100);
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20, height: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-card border border-border/30 rounded-2xl p-4 flex gap-4"
                  >
                    <Link to={`/product/${item.id}`} className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden shrink-0 bg-secondary/30">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link to={`/product/${item.id}`} className="font-semibold text-foreground text-sm sm:text-base hover:text-primary transition-colors line-clamp-1">
                            {item.name}
                          </Link>
                          {discount > 0 && (
                            <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold rounded-md bg-destructive/10 text-destructive">
                              -{discount}% {lang === 'bn' ? 'ছাড়' : 'OFF'}
                            </span>
                          )}
                        </div>
                        <button onClick={() => removeFromCart(item.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors shrink-0">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-end justify-between mt-3">
                        <div className="flex items-center gap-1 border border-border/30 rounded-lg">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary rounded-l-lg transition-colors"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center text-sm font-medium text-foreground">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary rounded-r-lg transition-colors"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="text-base sm:text-lg font-bold text-foreground">{formatPrice(item.price * item.quantity)}</p>
                          {item.quantity > 1 && (
                            <p className="text-xs text-muted-foreground">{formatPrice(item.price)} × {item.quantity}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-border/30 rounded-2xl overflow-hidden sticky top-24">
              <div className="p-5 border-b border-border/20">
                <h2 className="text-lg font-bold text-foreground">
                  {lang === 'bn' ? 'অর্ডার সামারি' : 'Order Summary'}
                </h2>
              </div>

              <div className="p-5 space-y-4">
                {/* Subtotal */}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{lang === 'bn' ? 'সাবটোটাল' : 'Subtotal'}</span>
                  <span className="text-foreground">{formatPrice(totalOriginal)}</span>
                </div>

                {/* Product Discount */}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{lang === 'bn' ? 'প্রোডাক্ট ডিসকাউন্ট' : 'Product Discount'}</span>
                  <span className="text-green-400 font-medium">-{formatPrice(totalOriginal - totalPrice)}</span>
                </div>

                {/* Coupon Section */}
                <div className="border-t border-border/20 pt-3 space-y-2">
                  <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-primary" />
                    {lang === 'bn' ? 'কুপন কোড' : 'Coupon Code'}
                  </p>
                  {coupon.applied ? (
                    <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 rounded-xl px-3 py-2.5">
                      <Check className="w-3.5 h-3.5 text-green-500 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-green-400">{coupon.applied.code}</p>
                        <p className="text-[10px] text-green-400/80">{lang === 'bn' ? coupon.applied.label : coupon.applied.labelEn}</p>
                      </div>
                      <button onClick={removeCoupon} className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder={lang === 'bn' ? 'কুপন কোড...' : 'Coupon...'}
                        className="flex-1 min-w-0 bg-secondary/50 border border-border/30 rounded-lg px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
                      />
                      <button
                        onClick={() => {
                          if (couponInput.trim()) applyCoupon(couponInput);
                        }}
                        className="px-3 py-2 bg-primary text-primary-foreground rounded-lg text-xs font-semibold hover:bg-primary/90 transition-colors whitespace-nowrap"
                      >
                        {lang === 'bn' ? 'যোগ' : 'Apply'}
                      </button>
                    </div>
                  )}
                  {coupon.error && !coupon.applied && (
                    <p className="text-[11px] text-destructive">{lang === 'bn' ? coupon.error : coupon.errorEn}</p>
                  )}
                  {coupon.applied && coupon.discount > 0 && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{lang === 'bn' ? 'কুপন ছাড়' : 'Coupon Discount'}</span>
                      <span className="text-green-400 font-medium">-{formatPrice(coupon.discount)}</span>
                    </div>
                  )}
                </div>

                {/* Delivery */}
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{lang === 'bn' ? 'ডেলিভারি' : 'Delivery'}</span>
                  <span className="text-green-400 font-medium">{lang === 'bn' ? 'ফ্রি' : 'Free'}</span>
                </div>

                <div className="border-t border-border/20 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-semibold text-foreground">{lang === 'bn' ? 'মোট' : 'Total'}</span>
                    <span className="text-2xl font-bold text-foreground">{formatPrice(finalPrice)}</span>
                  </div>
                  {totalSaved > 0 && (
                    <p className="text-xs text-green-400 mt-1 text-right flex items-center justify-end gap-1">
                      <Tag className="w-3 h-3" />
                      {lang === 'bn' ? `আপনি ${formatPrice(totalSaved)} সেভ করছেন!` : `You save ${formatPrice(totalSaved)}!`}
                    </p>
                  )}
                </div>

                <Button
                  onClick={() => setOrderOpen(true)}
                  size="lg"
                  className="w-full gradient-bg text-primary-foreground border-0 h-12 text-base glow"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  {lang === 'bn' ? 'চেকআউট করুন' : 'Checkout'}
                </Button>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground bg-secondary/50 rounded-lg px-2 py-2">
                    <Shield className="w-3 h-3 text-green-400 shrink-0" />
                    {lang === 'bn' ? 'নিরাপদ পেমেন্ট' : 'Secure Payment'}
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground bg-secondary/50 rounded-lg px-2 py-2">
                    <Truck className="w-3 h-3 text-blue-400 shrink-0" />
                    {lang === 'bn' ? 'তাৎক্ষণিক ডেলিভারি' : 'Instant Delivery'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile floating checkout */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-card/95 backdrop-blur-lg border-t border-border/50 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-xs text-muted-foreground">{lang === 'bn' ? 'মোট' : 'Total'}</span>
          <span className="text-xl font-bold text-foreground">{formatPrice(finalPrice)}</span>
        </div>
        <Button onClick={() => setOrderOpen(true)} size="lg" className="gradient-bg text-primary-foreground border-0 h-11 px-6 glow">
          <Zap className="w-4 h-4 mr-2" />
          {lang === 'bn' ? 'চেকআউট' : 'Checkout'}
        </Button>
      </div>

      <OrderDialog
        open={orderOpen}
        onOpenChange={setOrderOpen}
        productName={items.map(i => i.name).join(', ')}
        price={finalPrice}
        originalPrice={totalOriginal}
      />
    </MainLayout>
  );
};

export default Cart;
