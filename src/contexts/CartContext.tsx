import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { pixel } from '@/lib/pixel';

export interface CartItem {
  id: string | number;
  name: string;
  price: number;
  originalPrice: number;
  image: string;
  quantity: number;
}

export interface CouponRule {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder?: number;
  maxDiscount?: number;
  productIds?: number[];
  expiresAt?: string;
  label: string;
  labelEn: string;
  isActive?: boolean;
}

// Coupons loaded from DB (site_settings key: 'coupons')
let _coupons: CouponRule[] = [];

export const loadCoupons = async () => {
  const { data } = await supabase.from('site_settings').select('value').eq('key', 'coupons').maybeSingle();
  _coupons = (data?.value as any as CouponRule[]) || [];
  return _coupons;
};

interface CouponState {
  applied: CouponRule | null;
  discount: number;
  error: string | null;
  errorEn: string | null;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity'>) => void;
  removeFromCart: (id: string | number) => void;
  updateQuantity: (id: string | number, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  // Coupon
  coupon: CouponState;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  finalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function validateCoupon(coupon: CouponRule, items: CartItem[], overrideTotal?: number): { valid: boolean; error: string; errorEn: string; discount: number } {
  const now = new Date();
  if (coupon.expiresAt && new Date(coupon.expiresAt) < now) {
    return { valid: false, error: 'এই কুপনের মেয়াদ শেষ হয়ে গেছে', errorEn: 'This coupon has expired', discount: 0 };
  }

  // If overrideTotal provided (product page, no cart), skip item checks
  const eligibleTotal = overrideTotal !== undefined
    ? overrideTotal
    : (() => {
        const eligibleItems = coupon.productIds && coupon.productIds.length > 0
          ? items.filter(i => coupon.productIds!.includes(i.id))
          : items;
        if (eligibleItems.length === 0) {
          return -1; // signal: no items
        }
        return eligibleItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
      })();

  if (eligibleTotal === -1) {
    return { valid: false, error: 'এই কুপন আপনার কার্টের প্রোডাক্টে প্রযোজ্য নয়', errorEn: 'This coupon is not applicable to your cart items', discount: 0 };
  }

  if (coupon.minOrder && eligibleTotal < coupon.minOrder) {
    return { valid: false, error: `সর্বনিম্ন ৳${coupon.minOrder} অর্ডার করতে হবে`, errorEn: `Minimum order ৳${coupon.minOrder} required`, discount: 0 };
  }

  let discount = 0;
  if (coupon.type === 'percent') {
    discount = Math.round(eligibleTotal * coupon.value / 100);
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  } else {
    discount = coupon.value;
  }

  discount = Math.min(discount, eligibleTotal);

  return { valid: true, error: '', errorEn: '', discount };
}

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(null);
  const [availableCoupons, setAvailableCoupons] = useState<CouponRule[]>(_coupons);

  // Load coupons from DB on mount
  useEffect(() => {
    loadCoupons().then(c => setAvailableCoupons(c));
  }, []);

  const addToCart = useCallback((item: Omit<CartItem, 'quantity'>) => {
    pixel.addToCart({
      content_name: item.name,
      content_type: 'product',
      content_ids: [item.id.toString()],
      value: item.price,
      currency: 'BDT'
    });

    setItems(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((id: string | number) => {
    setItems(prev => prev.filter(i => i.id !== id));
  }, []);

  const updateQuantity = useCallback((id: string | number, quantity: number) => {
    if (quantity <= 0) {
      setItems(prev => prev.filter(i => i.id !== id));
    } else {
      setItems(prev => prev.map(i => i.id === id ? { ...i, quantity } : i));
    }
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedCouponCode(null);
  }, []);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const coupon = useMemo<CouponState>(() => {
    if (!appliedCouponCode) return { applied: null, discount: 0, error: null, errorEn: null };
    const rule = availableCoupons.find(c => c.code === appliedCouponCode && c.isActive !== false);
    if (!rule) {
      return { applied: null, discount: 0, error: 'অবৈধ কুপন কোড', errorEn: 'Invalid coupon code' };
    }
    // If cart is empty, pass totalPrice=0 so minOrder check still works
    const overrideTotal = items.length === 0 ? 0 : undefined;
    const result = validateCoupon(rule, items, overrideTotal);
    if (!result.valid) {
      return { applied: null, discount: 0, error: result.error, errorEn: result.errorEn };
    }
    return { applied: rule, discount: result.discount, error: null, errorEn: null };
  }, [appliedCouponCode, items, availableCoupons]);

  // If coupon becomes invalid, auto-clear it
  const effectiveCouponCode = coupon.applied ? appliedCouponCode : null;
  if (effectiveCouponCode !== appliedCouponCode && coupon.applied === null && appliedCouponCode !== null) {
    // will auto-clear on next user interaction; for now state is stale but UI shows error
  }

  const applyCoupon = useCallback((code: string): boolean => {
    const upperCode = code.trim().toUpperCase();
    setAppliedCouponCode(upperCode);
    const rule = availableCoupons.find(c => c.code === upperCode && c.isActive !== false);
    return !!rule;
  }, [availableCoupons]);

  const removeCoupon = useCallback(() => {
    setAppliedCouponCode(null);
  }, []);

  const finalPrice = Math.max(0, totalPrice - coupon.discount);

  return (
    <CartContext.Provider value={{
      items, addToCart, removeFromCart, updateQuantity, clearCart,
      totalItems, totalPrice,
      coupon, applyCoupon, removeCoupon, finalPrice,
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
