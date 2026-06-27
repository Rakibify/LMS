import { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import SeoHead from '@/components/SeoHead';
import { useLanguage } from '@/contexts/LanguageContext';
import { Shield, Users, Zap, Award, Heart, Globe } from 'lucide-react';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';

const iconMap: Record<string, any> = { Shield, Users, Zap, Award, Heart, Globe };

const defaultData = {
  title_bn: 'আমাদের সম্পর্কে',
  title_en: 'About Us',
  desc_bn: 'Sohoj Solution bd বাংলাদেশের সেরা ডিজিটাল প্রোডাক্ট ও সাবস্ক্রিপশন স্টোর। আমরা সবচেয়ে কম মূল্যে প্রিমিয়াম সফটওয়্যার, AI টুলস, স্ট্রিমিং সার্ভিস এবং আরো অনেক কিছু সরবরাহ করি।',
  desc_en: "Sohoj Solution bd is Bangladesh's best digital product & subscription store. We provide premium software, AI tools, streaming services, and much more at the lowest prices.",
  boxes: [
    { icon: 'Shield', title_bn: '১০০% অরিজিনাল', title_en: '100% Original', desc_bn: 'সকল প্রোডাক্ট সরাসরি অফিসিয়াল সোর্স থেকে সংগ্রহ করা হয়।', desc_en: 'All products sourced directly from official providers.' },
    { icon: 'Zap', title_bn: 'তাৎক্ষণিক ডেলিভারি', title_en: 'Instant Delivery', desc_bn: 'অর্ডার কনফার্ম হওয়ার ০-১০ মিনিটের মধ্যে ডেলিভারি।', desc_en: 'Delivery within 0-10 minutes of order confirmation.' },
    { icon: 'Users', title_bn: '১০,০০০+ গ্রাহক', title_en: '10,000+ Customers', desc_bn: 'হাজার হাজার সন্তুষ্ট গ্রাহক আমাদের উপর ভরসা করেন।', desc_en: 'Thousands of satisfied customers trust us.' },
    { icon: 'Award', title_bn: 'সেরা মূল্য', title_en: 'Best Price', desc_bn: 'বাংলাদেশের সবচেয়ে কম মূল্যে প্রিমিয়াম প্রোডাক্ট।', desc_en: 'Premium products at the lowest prices in Bangladesh.' },
    { icon: 'Heart', title_bn: '২৪/৭ সাপোর্ট', title_en: '24/7 Support', desc_bn: 'যেকোনো সময় আমাদের সাপোর্ট টিম আপনার পাশে।', desc_en: 'Our support team is always by your side.' },
    { icon: 'Globe', title_bn: 'গ্লোবাল সার্ভিস', title_en: 'Global Service', desc_bn: 'বিশ্বের সেরা ডিজিটাল সার্ভিসগুলো এখন আপনার হাতের মুঠোয়।', desc_en: 'World-class digital services at your fingertips.' },
  ],
};

const About = () => {
  const { lang } = useLanguage();
  const [data, setData] = useState(defaultData);

  useEffect(() => {
    supabase.from('site_settings').select('value').eq('key', 'about_page').maybeSingle()
      .then(({ data: row }) => {
        if (row?.value && (row.value as any).boxes) {
          setData({ ...defaultData, ...(row.value as any) });
        }
      });
  }, []);

  return (
    <MainLayout>
      <SeoHead page="about" />
      <section className="py-16 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground mb-4">
              {lang === 'bn' ? data.title_bn : data.title_en}
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              {lang === 'bn' ? data.desc_bn : data.desc_en}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.boxes.map((v, i) => {
              const Icon = iconMap[v.icon] || Shield;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="p-6 rounded-2xl bg-card border border-border/30 text-center"
                >
                  <div className="w-12 h-12 mx-auto rounded-xl gradient-bg flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <h3 className="font-bold text-foreground mb-2">{lang === 'bn' ? v.title_bn : v.title_en}</h3>
                  <p className="text-sm text-muted-foreground">{lang === 'bn' ? v.desc_bn : v.desc_en}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </MainLayout>
  );
};

export default About;
