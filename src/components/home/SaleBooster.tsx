import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useGeneralSettings } from '@/hooks/useSiteSettings';
import { supabase } from '@/integrations/supabase/client';

const bdDistricts = [
  'ঢাকা', 'চট্টগ্রাম', 'রাজশাহী', 'খুলনা', 'বরিশাল', 'সিলেট', 'রংপুর', 'ময়মনসিংহ',
  'কুমিল্লা', 'গাজীপুর', 'নারায়ণগঞ্জ', 'টাঙ্গাইল', 'বগুড়া', 'দিনাজপুর', 'যশোর', 'কুষ্টিয়া',
  'পাবনা', 'নোয়াখালী', 'ফেনী', 'ব্রাহ্মণবাড়িয়া', 'রাঙ্গামাটি', 'বান্দরবান', 'খাগড়াছড়ি',
  'কক্সবাজার', 'মুন্সীগঞ্জ', 'মাদারীপুর', 'শরীয়তপুর', 'ফরিদপুর', 'গোপালগঞ্জ', 'নরসিংদী',
  'কিশোরগঞ্জ', 'মানিকগঞ্জ', 'নেত্রকোণা', 'জামালপুর', 'শেরপুর', 'হবিগঞ্জ', 'মৌলভীবাজার',
  'সুনামগঞ্জ', 'চাঁপাইনবাবগঞ্জ', 'নওগাঁ', 'নাটোর', 'সিরাজগঞ্জ', 'জয়পুরহাট', 'ঠাকুরগাঁও',
  'পঞ্চগড়', 'নীলফামারী', 'লালমনিরহাট', 'কুড়িগ্রাম', 'গাইবান্ধা', 'পটুয়াখালী', 'ঝালকাঠি',
  'পিরোজপুর', 'ভোলা', 'বরগুনা', 'সাতক্ষীরা', 'নড়াইল', 'মাগুরা', 'মেহেরপুর', 'চুয়াডাঙ্গা',
  'ঝিনাইদহ', 'চাঁদপুর', 'লক্ষ্মীপুর',
];

const maleNames = [
  'রাকিব হাসান', 'তানভীর আহমেদ', 'সাকিব আল হাসান', 'রাফি ইসলাম', 'নাঈম হোসেন',
  'আরিফ রহমান', 'শাকিল আহমেদ', 'মাহবুব আলম', 'জাহিদ হাসান', 'ফাহিম চৌধুরী',
  'আশরাফুল ইসলাম', 'সজীব দাস', 'মেহেদী হাসান', 'রিয়াদ আহমেদ', 'তাসনীম আহমেদ',
  'ইমরান হোসেন', 'সাব্বির রহমান', 'জুবায়ের আলম', 'শফিকুল ইসলাম', 'আবদুল্লাহ আল মামুন',
];

const femaleNames = [
  'ফাতেমা আক্তার', 'নুসরাত জাহান', 'তাসনিম ফারিয়া', 'সুমাইয়া ইসলাম', 'মারিয়া আক্তার',
  'আফরিন সুলতানা', 'জান্নাতুল ফেরদৌসী', 'সাদিয়া রহমান', 'রুমানা আক্তার', 'তানজিলা ইসলাম',
  'নাজনীন সুলতানা', 'শারমিন আক্তার', 'ফারজানা ইয়াসমিন', 'তাহমিনা খাতুন', 'মিতু আক্তার',
];

const timeAgoOptions = [
  '২ মিনিট আগে', '৫ মিনিট আগে', '৮ মিনিট আগে', '১২ মিনিট আগে',
  '১৫ মিনিট আগে', '২০ মিনিট আগে', '২৫ মিনিট আগে', '৩০ মিনিট আগে',
];

const random = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const SaleBooster = () => {
  const { settings } = useGeneralSettings();
  const [dbProducts, setDbProducts] = useState<{ name: string; image_url: string | null; price: number }[]>([]);
  const [notification, setNotification] = useState<any | null>(null);
  const [visible, setVisible] = useState(false);

  const isAdminPage = window.location.pathname.startsWith('/admin');
  const enabled = settings.sale_booster_enabled !== false && !isAdminPage;

  useEffect(() => {
    supabase.from('products').select('name, image_url, price').eq('is_active', true).limit(30)
      .then(({ data }) => { if (data && data.length > 0) setDbProducts(data); });
  }, []);

  const generateNotification = () => {
    const isMale = Math.random() > 0.5;
    const name = isMale ? random(maleNames) : random(femaleNames);
    const district = random(bdDistricts);
    const timeAgo = random(timeAgoOptions);
    const product = dbProducts.length > 0 ? random(dbProducts) : null;
    return { name, district, product, timeAgo, id: Date.now() };
  };

  const showNotification = () => {
    setNotification(generateNotification());
    setVisible(true);
  };

  useEffect(() => {
    if (!enabled) return;
    const t = setTimeout(showNotification, 5000);
    return () => clearTimeout(t);
  }, [enabled, dbProducts]);

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => setVisible(false), 5000);
    return () => clearTimeout(t);
  }, [visible]);

  useEffect(() => {
    if (visible || !notification || !enabled) return;
    const t = setTimeout(showNotification, 10000);
    return () => clearTimeout(t);
  }, [visible, notification, enabled]);

  if (!enabled) return null;

  return (
    <AnimatePresence>
      {visible && notification && notification.product && (
        <motion.div
          initial={{ x: -350, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -350, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="fixed bottom-20 left-3 z-[100] w-72 max-w-[calc(100vw-1.5rem)] sm:bottom-6 sm:left-6 sm:w-80"
        >
          <div className="relative rounded-xl bg-card border border-border/50 shadow-2xl overflow-hidden">
            <button onClick={() => setVisible(false)} className="absolute top-2 right-2 p-1 text-muted-foreground hover:text-foreground transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
            <div className="flex items-start gap-3 p-4">
              <div className="w-12 h-12 rounded-lg bg-secondary flex-shrink-0 overflow-hidden">
                {notification.product.image_url ? (
                  <img src={notification.product.image_url} alt={notification.product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl">🛒</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground font-medium leading-snug">
                  <span className="font-bold">{notification.name}</span>
                  <span className="text-muted-foreground"> কিনেছেন</span>
                </p>
                <p className="text-sm font-semibold text-primary mt-0.5 truncate">{notification.product.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-muted-foreground">📍 {notification.district}</span>
                  <span className="text-xs text-muted-foreground">• {notification.timeAgo}</span>
                </div>
              </div>
            </div>
            <motion.div
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 5, ease: 'linear' }}
              className="h-0.5 bg-primary origin-left"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SaleBooster;
