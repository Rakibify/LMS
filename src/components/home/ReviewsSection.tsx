import { useState, useEffect, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useProducts } from '@/hooks/useProducts';
import { Star } from 'lucide-react';

const reviewerPool = [
  { name: 'রাকিব হাসান', nameEn: 'Rakib Hasan', gender: 'male' },
  { name: 'Tania Akter', nameEn: 'Tania Akter', gender: 'female' },
  { name: 'Mahmud Haque', nameEn: 'Mahmud Haque', gender: 'male' },
  { name: 'নুসরাত জাহান', nameEn: 'Nusrat Jahan', gender: 'female' },
  { name: 'Sakib Al Hasan', nameEn: 'Sakib Al Hasan', gender: 'male' },
  { name: 'ফারিয়া সুলতানা', nameEn: 'Faria Sultana', gender: 'female' },
  { name: 'আরিফ রহমান', nameEn: 'Arif Rahman', gender: 'male' },
  { name: 'Mim Akter', nameEn: 'Mim Akter', gender: 'female' },
  { name: 'তামিম ইকবাল', nameEn: 'Tamim Iqbal', gender: 'male' },
  { name: 'Sabrina Mustafiz', nameEn: 'Sabrina Mustafiz', gender: 'female' },
  { name: 'জাহিদ ইসলাম', nameEn: 'Zahid Islam', gender: 'male' },
  { name: 'রিমা খাতুন', nameEn: 'Rima Khatun', gender: 'female' },
  { name: 'Hasan Mahmud', nameEn: 'Hasan Mahmud', gender: 'male' },
  { name: 'লামিয়া আক্তার', nameEn: 'Lamia Akter', gender: 'female' },
  { name: 'শাহরিয়ার কবির', nameEn: 'Shahriar Kabir', gender: 'male' },
  { name: 'Fatema Begum', nameEn: 'Fatema Begum', gender: 'female' },
  { name: 'Rafi Ahmed', nameEn: 'Rafi Ahmed', gender: 'male' },
  { name: 'সুমাইয়া ইসলাম', nameEn: 'Sumaiya Islam', gender: 'female' },
  { name: 'ইমরান হোসেন', nameEn: 'Imran Hossain', gender: 'male' },
  { name: 'Tasnim Ara', nameEn: 'Tasnim Ara', gender: 'female' },
];

const reviewTexts = [
  { bn: 'অনেক ভালো সার্ভিস! দ্রুত ডেলিভারি পেয়ে গেলাম।', en: 'Great service! Got instant delivery. Thanks!' },
  { bn: 'দাম অনেক কম এবং কোনো সমস্যা হয়নি। রিকমেন্ড করি।', en: 'Price is very low and no issues. Recommended.' },
  { bn: 'কোনো সমস্যা ছাড়াই সব কাজ করছে, দারুণ!', en: 'Everything works without any issues, amazing!' },
  { bn: 'সবকিছু ঠিকঠাক কাজ করছে, সন্তুষ্ট!', en: 'Everything works perfectly, satisfied!' },
  { bn: 'ইন্সট্যান্ট ডেলিভারি পেয়েছি। সত্যিই দ্রুত সেবা!', en: 'Got instant delivery. Truly fast service!' },
  { bn: 'দারুণ এক্সপেরিয়েন্স! আবার কিনব ইনশাআল্লাহ।', en: 'Wonderful experience! Will buy again InshaAllah.' },
  { bn: 'প্রোডাক্ট কোয়ালিটি ভালো, সাপোর্টও দ্রুত।', en: 'Product quality is good, support is also fast.' },
  { bn: 'কোনো ঝামেলা ছাড়াই কাজ করছে!', en: 'Working without any hassle!' },
  { bn: 'অনেক সহজ হয়ে গেছে কাজ করতে!', en: 'Work has become much easier now!' },
  { bn: 'সেরা প্ল্যাটফর্ম, সবাইকে বলব ব্যবহার করতে।', en: 'Best platform, will tell everyone to use it.' },
  { bn: 'সারাদিন সাপোর্ট পাওয়া যায়, দারুণ!', en: '24/7 support available, amazing!' },
  { bn: 'আগে অন্য জায়গা থেকে নিতাম, এখন শুধু এখান থেকেই নিই।', en: 'Used to buy from elsewhere, now only buy from here.' },
  { bn: 'প্রাইস অনেক ভালো, মার্কেটে সবচেয়ে কম!', en: 'Price is great, lowest in the market!' },
  { bn: 'দ্রুত ডেলিভারি, কোনো সমস্যা নেই।', en: 'Fast delivery, no issues at all.' },
  { bn: 'পারফেক্ট কাজ করছে, ভেরি হ্যাপি!', en: 'Working perfectly, very happy!' },
  { bn: 'বন্ধুদেরও রিকমেন্ড করেছি, সবাই খুশি!', en: 'Recommended to friends too, everyone is happy!' },
  { bn: 'লাইফটাইম সাবস্ক্রিপশন নিলাম, বেস্ট ডিল!', en: 'Got lifetime subscription, best deal!' },
  { bn: 'ট্রাস্টেড প্ল্যাটফর্ম, নিশ্চিন্তে কিনতে পারেন।', en: 'Trusted platform, buy with confidence.' },
  { bn: 'কাস্টমার সার্ভিস অসাধারণ!', en: 'Customer service is outstanding!' },
  { bn: 'এত কম দামে এত ভালো প্রোডাক্ট!', en: 'Such good product at such low price!' },
];

const ratings = [5, 5, 4, 5, 5, 5, 4, 5, 5, 4, 5, 5];

// Male photo IDs from pravatar (1-70), female IDs separately
const maleIds = [1, 3, 5, 6, 7, 8, 10, 12, 13, 14, 15, 16, 17, 18, 19, 20];
const femaleIds = [2, 4, 9, 11, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32];

const getAvatar = (gender: string, index: number) => {
  const ids = gender === 'male' ? maleIds : femaleIds;
  const id = ids[index % ids.length];
  return `https://i.pravatar.cc/100?img=${id}`;
};

interface ReviewItem {
  name: string;
  gender: string;
  text: string;
  rating: number;
  product: string;
  avatarIndex: number;
}

const ReviewCard = ({ review }: { review: ReviewItem }) => (
  <div className="flex-shrink-0 w-[300px] sm:w-[360px] p-5 rounded-2xl bg-card border border-border/30 hover:border-primary/20 transition-all duration-300">
    <div className="flex items-center gap-3 mb-3">
      <div className="w-11 h-11 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary flex-shrink-0">
        {review.name.charAt(0)}
      </div>
      <div className="min-w-0">
        <p className="font-semibold text-foreground text-sm truncate">{review.name}</p>
        <p className="text-[11px] text-muted-foreground truncate">{review.product}</p>
      </div>
    </div>
    <div className="flex items-center gap-1 mb-2">
      <div className="flex gap-0.5">
        {[...Array(5)].map((_, j) => (
          <Star key={j} className={`w-3.5 h-3.5 ${j < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`} />
        ))}
      </div>
      <span className="text-xs text-muted-foreground ml-1">{review.rating}/5</span>
    </div>
    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">{review.text}</p>
  </div>
);

const ReviewsSection = () => {
  const { t, lang } = useLanguage();
  const { products } = useProducts();
  const totalSold = useMemo(() => products.reduce((sum, p) => sum + (p.sold || 0), 0), [products]);
  const totalReviews = useMemo(() => products.reduce((sum, p) => sum + (p.reviews || 0), 0), [products]);
  const [reviewCount, setReviewCount] = useState(1);
  const [customerCount, setCustomerCount] = useState(2);

  useEffect(() => {
    if (totalReviews > 0) setReviewCount(Math.floor(totalReviews * 0.3));
    if (totalSold > 0) setCustomerCount(900);
  }, [totalReviews, totalSold]);

  // Both counters increment every 10 seconds
  useEffect(() => {
    const t = setInterval(() => {
      setReviewCount(c => c + 1);
      setCustomerCount(c => c + 1);
    }, 10000);
    return () => clearInterval(t);
  }, []);

  const reviews = useMemo(() => {
    if (products.length === 0) return [];
    return products.map((product, i) => {
      const reviewer = reviewerPool[i % reviewerPool.length];
      const text = reviewTexts[i % reviewTexts.length];
      return {
        name: reviewer.name,
        gender: reviewer.gender,
        text: lang === 'bn' ? text.bn : text.en,
        rating: ratings[i % ratings.length],
        product: product.name,
        avatarIndex: i,
      } as ReviewItem;
    });
  }, [products, lang]);

  const midPoint = Math.ceil(reviews.length / 2);
  const topRow = reviews.length > 0 ? [...reviews.slice(0, midPoint), ...reviews.slice(0, midPoint), ...reviews.slice(0, midPoint)] : [];
  const bottomRow = reviews.length > 0 ? [...reviews.slice(midPoint), ...reviews.slice(midPoint), ...reviews.slice(midPoint)] : [];

  if (reviews.length === 0) return null;

  return (
    <section className="py-16 sm:py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-3">{t('reviews.title')}</h2>
          <p className="text-muted-foreground mb-4">{t('reviews.subtitle')}</p>
          <div className="flex items-center justify-center gap-4 flex-wrap text-sm">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}
              <span className="font-semibold text-foreground ml-1">4.8/5</span>
              <span className="text-muted-foreground ml-1">({lang === 'bn' ? reviewCount.toLocaleString('bn-BD') : reviewCount.toLocaleString()}+ reviews)</span>
            </div>
            <span className="text-muted-foreground">•</span>
            <span className="font-medium text-primary">
              {lang === 'bn' ? `${customerCount.toLocaleString('bn-BD')}+ সন্তুষ্ট গ্রাহক` : `${customerCount.toLocaleString()}+ happy customers`}
            </span>
          </div>
        </div>
      </div>

      <div className="relative mb-5">
        <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
        <div className="flex gap-5 animate-marquee-left">
          {topRow.map((review, i) => <ReviewCard key={`top-${i}`} review={review} />)}
        </div>
      </div>

      {bottomRow.length > 0 && (
        <div className="relative">
          <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
          <div className="flex gap-5 animate-marquee-right">
            {bottomRow.map((review, i) => <ReviewCard key={`bottom-${i}`} review={review} />)}
          </div>
        </div>
      )}
    </section>
  );
};

export default ReviewsSection;
