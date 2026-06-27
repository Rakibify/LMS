import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

const defaultBrands = [
  { name: 'ChatGPT', emoji: '🤖', desc_bn: 'AI চ্যাটবট', desc_en: 'AI Chatbot', gradient: 'from-green-500/20 to-emerald-500/20' },
  { name: 'Netflix', emoji: '🎬', desc_bn: 'স্ট্রিমিং', desc_en: 'Streaming', gradient: 'from-red-500/20 to-rose-500/20' },
  { name: 'Canva Pro', emoji: '🎨', desc_bn: 'ডিজাইন', desc_en: 'Design', gradient: 'from-cyan-500/20 to-blue-500/20' },
  { name: 'Spotify', emoji: '🎵', desc_bn: 'মিউজিক', desc_en: 'Music', gradient: 'from-green-500/20 to-lime-500/20' },
  { name: 'YouTube', emoji: '📺', desc_bn: 'ভিডিও', desc_en: 'Video', gradient: 'from-red-500/20 to-orange-500/20' },
  { name: 'NordVPN', emoji: '🛡️', desc_bn: 'সিকিউরিটি', desc_en: 'Security', gradient: 'from-blue-500/20 to-indigo-500/20' },
  { name: 'Adobe', emoji: '🖌️', desc_bn: 'ক্রিয়েটিভ', desc_en: 'Creative', gradient: 'from-red-500/20 to-pink-500/20' },
  { name: 'Midjourney', emoji: '🎭', desc_bn: 'AI আর্ট', desc_en: 'AI Art', gradient: 'from-violet-500/20 to-purple-500/20' },
];

const TopBrandsSection = () => {
  const { lang } = useLanguage();
  const [brands, setBrands] = useState(defaultBrands);

  useEffect(() => {
    const fetchBrands = async () => {
      const { data } = await supabase
        .from('site_settings')
        .select('value')
        .eq('key', 'top_brands')
        .single();
      if (data?.value && Array.isArray(data.value) && data.value.length > 0) {
        setBrands(data.value as any[]);
      }
    };
    fetchBrands();
  }, []);

  return (
    <section className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold border border-primary/30 text-primary bg-primary/5 mb-4"
          >
            {lang === 'bn' ? '⭐ টপ ব্র্যান্ড' : '⭐ Top Brands'}
          </motion.span>
          <h2 className="text-xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-3">
            {lang === 'bn' ? 'জনপ্রিয় ব্র্যান্ড সমূহ' : 'Popular Brands'}
          </h2>
          <p className="text-muted-foreground">
            {lang === 'bn' ? 'বিশ্বের সেরা ব্র্যান্ডগুলোর সাবস্ক্রিপশন পান সবচেয়ে কম দামে' : 'Get subscriptions of world\'s top brands at lowest prices'}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {brands.map((brand, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
            >
              <Link
                to={`/shop?search=${encodeURIComponent(brand.name)}`}
                className={`block p-5 rounded-2xl bg-gradient-to-br ${brand.gradient} border border-border/20 hover:border-primary/30 transition-all duration-300 text-center group hover:shadow-lg hover:-translate-y-1`}
              >
                {(brand as any).image_url ? (
                  <img src={(brand as any).image_url} alt={brand.name} className="w-10 h-10 mx-auto mb-3 rounded-lg object-cover group-hover:scale-110 transition-transform" />
                ) : (
                  <span className="text-4xl block mb-3 group-hover:scale-110 transition-transform">{brand.emoji}</span>
                )}
                <h3 className="font-bold text-foreground text-sm">{brand.name}</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {lang === 'bn' ? (brand.desc_bn || '') : (brand.desc_en || '')}
                </p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TopBrandsSection;
