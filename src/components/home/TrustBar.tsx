import { Star, CheckCircle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

const TrustBar = () => {
  const { lang } = useLanguage();

  return (
    <div className="bg-green-500/5 border-y border-green-500/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-x-6 text-sm text-center">
          <span className="flex items-center gap-1.5 text-green-600">
            <CheckCircle className="w-4 h-4 shrink-0" />
            {lang === 'bn' ? '১০০% আসল প্রিমিয়াম সাবস্ক্রিপশন' : '100% Genuine Premium SaaS Subscriptions'}
          </span>
          <span className="flex items-center gap-1 text-foreground">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
            ))}
            <span className="ml-1 text-muted-foreground">
              {lang === 'bn' ? '২৫,০০০+ বিশ্বাসযোগ্য' : 'Trusted by 25,000+'}
            </span>
          </span>
          <span className="flex items-center gap-1.5 text-green-600">
            <CheckCircle className="w-4 h-4 shrink-0" />
            {lang === 'bn' ? 'তাৎক্ষণিক ডেলিভারি • সেরা দাম • গ্যারান্টি' : 'Instant Delivery • Best Prices • Guarantee'}
          </span>
        </div>
      </div>

      {/* Trustpilot-style bar */}
      <div className="border-t border-green-500/10 py-2.5">
        <div className="flex items-center justify-center gap-2 text-sm flex-wrap px-4">
          <div className="flex gap-0.5">
            {[...Array(5)].map((_, i) => (
              <div key={i} className={`w-6 h-6 flex items-center justify-center rounded-sm ${i < 4 ? 'bg-green-500' : 'bg-green-500/60'}`}>
                <Star className="w-3.5 h-3.5 fill-white text-white" />
              </div>
            ))}
          </div>
          <span className="text-muted-foreground text-center">
            Rated <strong className="text-foreground">4.8</strong> out of 5 with <strong className="text-foreground">3,007</strong> reviews on
          </span>
          <span className="flex items-center gap-1 font-bold text-foreground">
            <Star className="w-4 h-4 fill-green-500 text-green-500" />
            Trustpilot
          </span>
        </div>
      </div>
    </div>
  );
};

export default TrustBar;
