import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';
import { Search, ShoppingCart, CreditCard, Download } from 'lucide-react';

const HowItWorksSection = () => {
  const { lang } = useLanguage();

  const steps = [
    {
      icon: Search, step: '01',
      title: lang === 'bn' ? 'প্রোডাক্ট বাছাই করুন' : 'Choose Product',
      desc: lang === 'bn' ? 'আমাদের স্টোর থেকে আপনার পছন্দের ডিজিটাল প্রোডাক্ট বা সাবস্ক্রিপশন খুঁজে নিন।' : 'Browse our store and find your desired digital product or subscription.',
      color: 'from-violet-500 to-purple-600',
    },
    {
      icon: ShoppingCart, step: '02',
      title: lang === 'bn' ? 'অর্ডার করুন' : 'Place Order',
      desc: lang === 'bn' ? 'প্রোডাক্ট সিলেক্ট করে অর্ডার ফর্ম পূরণ করুন। খুবই সহজ প্রক্রিয়া।' : 'Select the product and fill the order form. Very simple process.',
      color: 'from-blue-500 to-cyan-600',
    },
    {
      icon: CreditCard, step: '03',
      title: lang === 'bn' ? 'পেমেন্ট করুন' : 'Make Payment',
      desc: lang === 'bn' ? 'bKash, Nagad, Rocket বা অন্যান্য মাধ্যমে সহজে পেমেন্ট করুন।' : 'Pay easily via bKash, Nagad, Rocket or other methods.',
      color: 'from-green-500 to-emerald-600',
    },
    {
      icon: Download, step: '04',
      title: lang === 'bn' ? 'তাৎক্ষণিক ডেলিভারি' : 'Instant Delivery',
      desc: lang === 'bn' ? 'পেমেন্ট কনফার্ম হওয়ার সাথে সাথে আপনার প্রোডাক্ট ডেলিভারি হবে।' : 'Your product will be delivered instantly after payment confirmation.',
      color: 'from-orange-500 to-red-600',
    },
  ];

  return (
    <section id="how-it-works" className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold border border-primary/30 text-primary bg-primary/5 mb-4"
          >
            {lang === 'bn' ? '⚡ সহজ প্রক্রিয়া' : '⚡ Easy Process'}
          </motion.span>
          <h2 className="text-xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-3">
            {lang === 'bn' ? 'কিভাবে কিনবেন?' : 'How It Works?'}
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            {lang === 'bn' ? 'মাত্র ৪টি সহজ ধাপে আপনার পছন্দের প্রোডাক্ট কিনুন' : 'Buy your favorite product in just 4 simple steps'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12 }}
              className="relative group"
            >
              <div className="p-6 rounded-2xl bg-card border border-border/30 hover:border-primary/30 transition-all duration-300 text-center h-full">
                <div className={`w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform shadow-lg`}>
                  <step.icon className="w-7 h-7 text-white" />
                </div>
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{lang === 'bn' ? 'ধাপ' : 'Step'} {step.step}</span>
                <h3 className="text-lg font-bold text-foreground mt-2 mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-3 transform -translate-y-1/2 text-muted-foreground/30 text-2xl">→</div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
