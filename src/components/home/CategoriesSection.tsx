import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';
import { useCategories } from '@/hooks/useProducts';
import { Loader2 } from 'lucide-react';

// Fallback images for categories without images
import aiImg from '@/assets/categories/ai-subscription.jpg';
import streamingImg from '@/assets/categories/streaming.jpg';
import designImg from '@/assets/categories/design-tools.jpg';
import educationImg from '@/assets/categories/education.jpg';
import vpnImg from '@/assets/categories/vpn-security.jpg';
import comboImg from '@/assets/categories/combo-offer.jpg';

const fallbackImages = [aiImg, streamingImg, designImg, educationImg, vpnImg, comboImg];

const CategoriesSection = () => {
  const { t, lang } = useLanguage();
  const { categories, loading } = useCategories();

  // Show max 6 categories
  const displayCategories = categories.slice(0, 6);

  if (loading) {
    return (
      <section className="py-16 sm:py-20">
        <div className="flex items-center justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
      </section>
    );
  }

  if (displayCategories.length === 0) return null;

  return (
    <section className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-3">{t('cat.title')}</h2>
          <p className="text-muted-foreground">{t('cat.subtitle')}</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
          {displayCategories.map((cat, i) => (
            <motion.div key={cat.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
              <Link
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="block rounded-2xl overflow-hidden border border-border/30 hover:border-primary/30 transition-all duration-300 group hover:shadow-lg hover:shadow-primary/5 relative"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={cat.image_url || fallbackImages[i % fallbackImages.length]}
                    alt={lang === 'bn' ? (cat.name_bn || cat.name) : cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
                  {cat.badge && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 text-[10px] font-bold rounded-md bg-destructive text-destructive-foreground shadow-lg">
                      {cat.badge}
                    </span>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="font-bold text-white text-base sm:text-lg mb-1 drop-shadow-lg">
                      {lang === 'bn' ? (cat.name_bn || cat.name) : cat.name}
                    </h3>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoriesSection;
