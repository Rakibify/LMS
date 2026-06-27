import MainLayout from '@/components/layout/MainLayout';
import SeoHead from '@/components/SeoHead';
import { useLanguage } from '@/contexts/LanguageContext';
import { Search, ShoppingCart, CreditCard, Download, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const HowToBuy = () => {
  const { lang } = useLanguage();

  const steps = [
    {
      icon: Search, step: '01', id: 'step-1',
      title: lang === 'bn' ? 'প্রোডাক্ট বাছাই করুন' : 'Choose Product',
      desc: lang === 'bn' ? 'আমাদের স্টোর থেকে আপনার পছন্দের ডিজিটাল প্রোডাক্ট বা সাবস্ক্রিপশন খুঁজে নিন।' : 'Browse our store and find your desired digital product or subscription.',
      color: 'from-violet-500 to-purple-600',
      details: lang === 'bn'
        ? ['শপ পেজে যান', 'ক্যাটেগরি দিয়ে ফিল্টার করুন', 'প্রোডাক্টের বিবরণ পড়ুন', 'মূল্য তুলনা করুন']
        : ['Go to Shop page', 'Filter by category', 'Read product description', 'Compare prices'],
    },
    {
      icon: ShoppingCart, step: '02', id: 'step-2',
      title: lang === 'bn' ? 'অর্ডার করুন' : 'Place Order',
      desc: lang === 'bn' ? 'প্রোডাক্ট সিলেক্ট করে অর্ডার ফর্ম পূরণ করুন। খুবই সহজ প্রক্রিয়া।' : 'Select the product and fill the order form. Very simple process.',
      color: 'from-blue-500 to-cyan-600',
      details: lang === 'bn'
        ? ['"অর্ডার করুন" বাটনে ক্লিক করুন', 'নাম ও ফোন নম্বর দিন', 'পেমেন্ট মেথড সিলেক্ট করুন', 'অর্ডার কনফার্ম করুন']
        : ['Click "Order Now" button', 'Enter name and phone', 'Select payment method', 'Confirm your order'],
    },
    {
      icon: CreditCard, step: '03', id: 'step-3',
      title: lang === 'bn' ? 'পেমেন্ট করুন' : 'Make Payment',
      desc: lang === 'bn' ? 'bKash, Nagad, Rocket বা অন্যান্য মাধ্যমে সহজে পেমেন্ট করুন।' : 'Pay easily via bKash, Nagad, Rocket or other methods.',
      color: 'from-green-500 to-emerald-600',
      details: lang === 'bn'
        ? ['দেওয়া নম্বরে Send Money করুন', 'Transaction ID সংরক্ষণ করুন', 'অর্ডার ফর্মে TrxID দিন', 'সাবমিট করুন']
        : ['Send money to given number', 'Save Transaction ID', 'Enter TrxID in order form', 'Submit the form'],
    },
    {
      icon: Download, step: '04', id: 'step-4',
      title: lang === 'bn' ? 'তাৎক্ষণিক ডেলিভারি' : 'Instant Delivery',
      desc: lang === 'bn' ? 'পেমেন্ট কনফার্ম হওয়ার সাথে সাথে আপনার প্রোডাক্ট ডেলিভারি হবে।' : 'Your product will be delivered instantly after payment confirmation.',
      color: 'from-orange-500 to-red-600',
      details: lang === 'bn'
        ? ['পেমেন্ট ভেরিফাই হবে', 'ইমেইল/WhatsApp এ পাঠানো হবে', '২৪/৭ সাপোর্ট পাবেন', 'সমস্যায় যোগাযোগ করুন']
        : ['Payment gets verified', 'Sent via Email/WhatsApp', '24/7 support available', 'Contact us for issues'],
    },
  ];

  const faqs = [
    {
      q: lang === 'bn' ? 'পেমেন্ট করার পর কতক্ষণে ডেলিভারি পাব?' : 'How long after payment will I get delivery?',
      a: lang === 'bn' ? 'সাধারণত ১০-৩০ মিনিটের মধ্যে। কিছু ক্ষেত্রে সর্বোচ্চ ২৪ ঘণ্টা লাগতে পারে।' : 'Usually within 10-30 minutes. In some cases up to 24 hours.',
    },
    {
      q: lang === 'bn' ? 'কোন পেমেন্ট মেথড সাপোর্ট করে?' : 'Which payment methods are supported?',
      a: lang === 'bn' ? 'bKash, Nagad, Rocket, Upay সহ সকল মোবাইল ব্যাংকিং সাপোর্ট করে।' : 'bKash, Nagad, Rocket, Upay and all mobile banking supported.',
    },
    {
      q: lang === 'bn' ? 'প্রোডাক্টে সমস্যা হলে কী করব?' : 'What if there is a problem with the product?',
      a: lang === 'bn' ? 'আমাদের WhatsApp বা Telegram এ যোগাযোগ করুন। আমরা ২৪/৭ সাপোর্ট দিই।' : 'Contact us on WhatsApp or Telegram. We provide 24/7 support.',
    },
    {
      q: lang === 'bn' ? 'রিফান্ড পাওয়া যাবে?' : 'Can I get a refund?',
      a: lang === 'bn' ? 'ডেলিভারি না হলে বা প্রোডাক্ট কাজ না করলে সম্পূর্ণ রিফান্ড দেওয়া হয়।' : 'Full refund if delivery fails or product does not work.',
    },
  ];

  return (
    <MainLayout>
      <SeoHead page="home" title={lang === 'bn' ? 'কিভাবে কিনবেন' : 'How to Buy'} />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-14">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-semibold border border-primary/30 text-primary bg-primary/5 mb-4">
            {lang === 'bn' ? '⚡ সহজ প্রক্রিয়া' : '⚡ Easy Process'}
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
            {lang === 'bn' ? 'কিভাবে কিনবেন?' : 'How to Buy?'}
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            {lang === 'bn' ? 'মাত্র ৪টি সহজ ধাপে আপনার পছন্দের প্রোডাক্ট কিনুন' : 'Buy your favorite product in just 4 simple steps'}
          </p>
        </motion.div>

        {/* Steps */}
        <div className="space-y-6 mb-16">
          {steps.map((step, i) => (
            <motion.div key={i} id={step.id} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="flex gap-5 p-6 rounded-2xl bg-card border border-border/30 hover:border-primary/30 transition-all">
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                <step.icon className="w-7 h-7 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{lang === 'bn' ? 'ধাপ' : 'Step'} {step.step}</span>
                </div>
                <h3 className="text-lg font-bold text-foreground mb-1">{step.title}</h3>
                <p className="text-sm text-muted-foreground mb-3">{step.desc}</p>
                <ul className="grid sm:grid-cols-2 gap-1.5">
                  {step.details.map((d, j) => (
                    <li key={j} className="flex items-center gap-2 text-xs text-muted-foreground">
                      <CheckCircle className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}
        </div>

        {/* FAQ */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="text-2xl font-bold text-foreground mb-6 text-center">
            {lang === 'bn' ? '❓ সাধারণ প্রশ্নোত্তর' : '❓ FAQ'}
          </h2>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="p-5 rounded-xl bg-card border border-border/30">
                <p className="font-semibold text-foreground mb-2">{faq.q}</p>
                <p className="text-sm text-muted-foreground">{faq.a}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
};

export default HowToBuy;
