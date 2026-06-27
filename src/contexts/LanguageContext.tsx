import React, { createContext, useContext, useState, useCallback } from 'react';

type Language = 'bn' | 'en';
type Currency = 'BDT' | 'USD';

interface LanguageContextType {
  lang: Language;
  currency: Currency;
  setLang: (lang: Language) => void;
  setCurrency: (currency: Currency) => void;
  switchToCurrency: (currency: Currency) => void;
  t: (key: string) => string;
  formatPrice: (bdt: number) => string;
}

const BDT_TO_USD = 0.0083;

const translations: Record<string, Record<Language, string>> = {
  // Navbar
  'nav.home': { bn: 'হোম', en: 'Home' },
  'nav.shop': { bn: 'প্রোডাক্ট সমূহ', en: 'Products' },
  'nav.howToBuy': { bn: 'কিভাবে কিনবেন', en: 'How to Buy' },
  'nav.trackOrder': { bn: 'অর্ডার ট্র্যাক', en: 'Track Order' },
  'nav.reviews': { bn: 'রিভিউ', en: 'Reviews' },
  'nav.login': { bn: 'লগইন', en: 'Login' },
  'nav.register': { bn: 'রেজিস্টার', en: 'Register' },
  'nav.dashboard': { bn: 'ড্যাশবোর্ড', en: 'Dashboard' },
  'nav.logout': { bn: 'লগআউট', en: 'Logout' },
  'nav.cart': { bn: 'কার্ট', en: 'Cart' },
  'nav.about': { bn: 'আমাদের সম্পর্কে', en: 'About Us' },
  'nav.contact': { bn: 'যোগাযোগ করুন', en: 'Contact Us' },
  'nav.blog': { bn: 'ব্লগ', en: 'Blog' },
  'nav.legal': { bn: 'আইনি', en: 'Legal' },
  'nav.privacy': { bn: 'গোপনীয়তা নীতি', en: 'Privacy Policy' },
  'nav.terms': { bn: 'শর্তাবলী', en: 'Terms & Conditions' },
  'nav.refund': { bn: 'রিফান্ড পলিসি', en: 'Refund Policy' },
  'nav.delivery': { bn: 'ডেলিভারি পলিসি', en: 'Delivery Policy' },

  // Hero
  'hero.badge': { bn: '🔥 সেরা ডিজিটাল প্রোডাক্ট প্ল্যাটফর্ম', en: '🔥 Best Digital Product Platform' },
  'hero.title1': { bn: 'প্রিমিয়াম ডিজিটাল', en: 'Premium Digital' },
  'hero.title2': { bn: 'প্রোডাক্ট ও সাবস্ক্রিপশন', en: 'Products & Subscriptions' },
  'hero.subtitle': { bn: 'সবচেয়ে কম দামে প্রিমিয়াম সফটওয়্যার, AI টুলস, কোর্স এবং সাবস্ক্রিপশন পান। তাৎক্ষণিক ডেলিভারি ও ২৪/৭ সাপোর্ট।', en: 'Get premium software, AI tools, courses and subscriptions at the lowest prices. Instant delivery & 24/7 support.' },
  'hero.shopNow': { bn: 'এখনই কিনুন', en: 'Shop Now' },
  'hero.howToBuy': { bn: 'কিভাবে কিনবেন', en: 'How to Buy' },

  // Stats
  'stats.delivery': { bn: 'তাৎক্ষণিক ডেলিভারি', en: 'Instant Delivery' },
  'stats.deliveryDesc': { bn: 'অর্ডারের ০-১০ মিনিটের মধ্যে', en: 'Within 0-10 minutes of order' },
  'stats.customers': { bn: 'সন্তুষ্ট গ্রাহক', en: 'Happy Customers' },
  'stats.customersDesc': { bn: '১০,০০০+ সন্তুষ্ট গ্রাহক', en: '10,000+ satisfied customers' },
  'stats.support': { bn: '২৪/৭ সাপোর্ট', en: '24/7 Support' },
  'stats.supportDesc': { bn: 'যেকোনো সময় সাহায্য নিন', en: 'Get help anytime' },
  'stats.secure': { bn: 'নিরাপদ পেমেন্ট', en: 'Secure Payment' },
  'stats.secureDesc': { bn: 'bKash, Nagad ও আরো অনেক', en: 'bKash, Nagad & more' },

  // Categories
  'cat.title': { bn: 'জনপ্রিয় ক্যাটাগরি', en: 'Popular Categories' },
  'cat.subtitle': { bn: 'আপনার পছন্দের ক্যাটাগরি বেছে নিন', en: 'Choose your favorite category' },
  'cat.ai': { bn: 'AI সাবস্ক্রিপশন', en: 'AI Subscription' },
  'cat.aiDesc': { bn: 'ChatGPT, Midjourney, Copilot ও আরো', en: 'ChatGPT, Midjourney, Copilot & more' },
  'cat.streaming': { bn: 'স্ট্রিমিং সার্ভিস', en: 'Streaming Service' },
  'cat.streamingDesc': { bn: 'Netflix, Spotify, YouTube Premium', en: 'Netflix, Spotify, YouTube Premium' },
  'cat.design': { bn: 'ডিজাইন টুলস', en: 'Design Tools' },
  'cat.designDesc': { bn: 'Canva Pro, Adobe, Figma', en: 'Canva Pro, Adobe, Figma' },
  'cat.edu': { bn: 'শিক্ষা ও কোর্স', en: 'Education & Courses' },
  'cat.eduDesc': { bn: 'Udemy, Coursera, Skillshare', en: 'Udemy, Coursera, Skillshare' },
  'cat.vpn': { bn: 'VPN ও সিকিউরিটি', en: 'VPN & Security' },
  'cat.vpnDesc': { bn: 'NordVPN, Surfshark, Kaspersky', en: 'NordVPN, Surfshark, Kaspersky' },
  'cat.combo': { bn: 'কম্বো অফার', en: 'Combo Offer' },
  'cat.comboDesc': { bn: 'বান্ডেল ডিল ও বিশেষ অফার', en: 'Bundle deals & special offers' },

  // Products
  'products.title': { bn: 'জনপ্রিয় প্রোডাক্ট', en: 'Popular Products' },
  'products.subtitle': { bn: 'আমাদের সবচেয়ে বিক্রিত প্রোডাক্টগুলো', en: 'Our best-selling products' },
  'products.viewAll': { bn: 'সব দেখুন', en: 'View All' },
  'products.buyNow': { bn: 'এখনই কিনুন', en: 'Buy Now' },
  'products.addToCart': { bn: 'কার্টে যোগ করুন', en: 'Add to Cart' },

  // Reviews
  'reviews.title': { bn: 'গ্রাহকদের মতামত', en: 'Customer Reviews' },
  'reviews.subtitle': { bn: 'আমাদের সন্তুষ্ট গ্রাহকরা যা বলেন', en: 'What our satisfied customers say' },

  // FAQ
  'faq.title': { bn: 'সচরাচর জিজ্ঞাসা', en: 'FAQ' },
  'faq.subtitle': { bn: 'আপনার প্রশ্নের উত্তর খুঁজুন', en: 'Find answers to your questions' },

  // Footer
  'footer.about': { bn: 'আমাদের সম্পর্কে', en: 'About Us' },
  'footer.aboutDesc': { bn: 'বাংলাদেশের সেরা ডিজিটাল প্রোডাক্ট ও সাবস্ক্রিপশন স্টোর। সবচেয়ে কম দামে প্রিমিয়াম সেবা।', en: 'Bangladesh\'s best digital product & subscription store. Premium services at the lowest prices.' },
  'footer.quickLinks': { bn: 'দ্রুত লিংক', en: 'Quick Links' },
  'footer.legal': { bn: 'আইনি', en: 'Legal' },
  'footer.terms': { bn: 'শর্তাবলী', en: 'Terms & Conditions' },
  'footer.privacy': { bn: 'গোপনীয়তা নীতি', en: 'Privacy Policy' },
  'footer.refund': { bn: 'রিফান্ড নীতি', en: 'Refund Policy' },
  'footer.contact': { bn: 'যোগাযোগ', en: 'Contact' },
  'footer.rights': { bn: 'সর্বস্বত্ব সংরক্ষিত', en: 'All rights reserved' },

  // Auth
  'auth.login': { bn: 'লগইন', en: 'Login' },
  'auth.register': { bn: 'রেজিস্টার', en: 'Register' },
  'auth.email': { bn: 'ইমেইল', en: 'Email' },
  'auth.password': { bn: 'পাসওয়ার্ড', en: 'Password' },
  'auth.confirmPassword': { bn: 'পাসওয়ার্ড নিশ্চিত করুন', en: 'Confirm Password' },
  'auth.name': { bn: 'নাম', en: 'Name' },
  'auth.forgotPassword': { bn: 'পাসওয়ার্ড ভুলে গেছেন?', en: 'Forgot Password?' },
  'auth.noAccount': { bn: 'একাউন্ট নেই?', en: "Don't have an account?" },
  'auth.hasAccount': { bn: 'একাউন্ট আছে?', en: 'Already have an account?' },

  // Common
  'common.search': { bn: 'প্রোডাক্ট খুঁজুন...', en: 'Search products...' },
  'common.loading': { bn: 'লোড হচ্ছে...', en: 'Loading...' },
  'common.viewDetails': { bn: 'বিস্তারিত দেখুন', en: 'View Details' },
  'common.off': { bn: 'ছাড়', en: 'OFF' },

  // Search
  'search.popular': { bn: 'জনপ্রিয় সার্চ', en: 'Popular Searches' },
  'search.categories': { bn: 'ক্যাটাগরি', en: 'Categories' },
  'search.noResults': { bn: 'কোনো প্রোডাক্ট পাওয়া যায়নি', en: 'No products found' },
  'search.placeholder': { bn: 'প্রোডাক্ট খুঁজুন...', en: 'Search products...' },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>('bn');
  const [currency, setCurrency] = useState<Currency>('BDT');

  const switchToCurrency = useCallback((cur: Currency) => {
    setCurrency(cur);
    setLang(cur === 'USD' ? 'en' : 'bn');
  }, []);

  const t = useCallback((key: string) => {
    return translations[key]?.[lang] || key;
  }, [lang]);

  const formatPrice = useCallback((bdt: number) => {
    if (currency === 'USD') {
      return `$${(bdt * BDT_TO_USD).toFixed(2)}`;
    }
    return `${bdt}৳`;
  }, [currency]);

  return (
    <LanguageContext.Provider value={{ lang, currency, setLang, setCurrency, switchToCurrency, t, formatPrice }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
