import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';
import { Zap, ShieldCheck, HeadphonesIcon, Banknote, RefreshCw, Users } from 'lucide-react';

const WhyChooseUsSection = () => {
  const { lang } = useLanguage();

  const features = [
    {
      icon: Zap,
      title: lang === 'bn' ? 'তাৎক্ষণিক ডেলিভারি' : 'Instant Delivery',
      desc: lang === 'bn' ? 'অর্ডার করার ০-১০ মিনিটের মধ্যে প্রোডাক্ট পেয়ে যান।' : 'Get your product within 0-10 minutes of ordering.',
      color: 'text-yellow-400',
      bg: 'from-yellow-500/10 to-amber-500/10',
    },
    {
      icon: ShieldCheck,
      title: lang === 'bn' ? '১০০% অরিজিনাল' : '100% Original',
      desc: lang === 'bn' ? 'সকল প্রোডাক্ট ১০০% অথেন্টিক এবং ভেরিফাইড।' : 'All products are 100% authentic and verified.',
      color: 'text-green-400',
      bg: 'from-green-500/10 to-emerald-500/10',
    },
    {
      icon: HeadphonesIcon,
      title: lang === 'bn' ? '২৪/৭ লাইভ সাপোর্ট' : '24/7 Live Support',
      desc: lang === 'bn' ? 'যেকোনো সমস্যায় তাৎক্ষণিক সাহায্য পান।' : 'Get instant help for any issue anytime.',
      color: 'text-blue-400',
      bg: 'from-blue-500/10 to-cyan-500/10',
    },
    {
      icon: Banknote,
      title: lang === 'bn' ? 'সবচেয়ে কম দাম' : 'Lowest Price',
      desc: lang === 'bn' ? 'বাংলাদেশে সবচেয়ে কম দামে প্রিমিয়াম প্রোডাক্ট।' : 'Premium products at the lowest prices in Bangladesh.',
      color: 'text-emerald-400',
      bg: 'from-emerald-500/10 to-teal-500/10',
    },
    {
      icon: RefreshCw,
      title: lang === 'bn' ? 'রিপ্লেসমেন্ট গ্যারান্টি' : 'Replacement Guarantee',
      desc: lang === 'bn' ? 'কোনো সমস্যা হলে ফ্রি রিপ্লেসমেন্ট পান।' : 'Get free replacement if any issue occurs.',
      color: 'text-orange-400',
      bg: 'from-orange-500/10 to-red-500/10',
    },
    {
      icon: Users,
      title: lang === 'bn' ? '১০,০০০+ সন্তুষ্ট গ্রাহক' : '10,000+ Happy Customers',
      desc: lang === 'bn' ? 'হাজারো গ্রাহকের বিশ্বস্ত প্ল্যাটফর্ম।' : 'Trusted platform of thousands of customers.',
      color: 'text-violet-400',
      bg: 'from-violet-500/10 to-purple-500/10',
    },
  ];

  return (
    <section className="py-16 sm:py-20 bg-secondary/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold border border-accent/30 text-accent bg-accent/5 mb-4"
          >
            {lang === 'bn' ? '🏆 কেন আমরা সেরা' : '🏆 Why We Are The Best'}
          </motion.span>
          <h2 className="text-xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-3">
            {lang === 'bn' ? 'কেন আমাদের বেছে নেবেন?' : 'Why Choose Us?'}
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            {lang === 'bn' ? 'আমরা বাংলাদেশের সবচেয়ে বিশ্বস্ত ডিজিটাল প্রোডাক্ট প্ল্যাটফর্ম' : 'We are Bangladesh\'s most trusted digital product platform'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className={`p-6 rounded-2xl bg-gradient-to-br ${feature.bg} border border-border/20 hover:border-primary/20 transition-all duration-300 group`}
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl bg-secondary/80 flex items-center justify-center flex-shrink-0 ${feature.color} group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground mb-1">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.desc}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUsSection;
