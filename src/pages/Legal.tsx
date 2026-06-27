import { useLocation } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';

const legalContent: Record<string, { titleBn: string; titleEn: string; contentBn: string; contentEn: string }> = {
  'privacy-policy': {
    titleBn: 'গোপনীয়তা নীতি',
    titleEn: 'Privacy Policy',
    contentBn: `আমরা আপনার ব্যক্তিগত তথ্যের গোপনীয়তা রক্ষায় প্রতিশ্রুতিবদ্ধ।

**তথ্য সংগ্রহ:** আমরা আপনার নাম, ইমেইল, ফোন নম্বর এবং পেমেন্ট সংক্রান্ত তথ্য সংগ্রহ করি শুধুমাত্র অর্ডার প্রক্রিয়াকরণ এবং সেবা উন্নতির জন্য।

**তথ্য ব্যবহার:** আপনার তথ্য শুধুমাত্র অর্ডার ডেলিভারি, কাস্টমার সাপোর্ট এবং প্রমোশনাল আপডেট (আপনার সম্মতিতে) পাঠাতে ব্যবহার করা হয়।

**তথ্য সুরক্ষা:** আমরা SSL এনক্রিপশন এবং নিরাপদ সার্ভার ব্যবহার করে আপনার তথ্য সুরক্ষিত রাখি।

**তৃতীয় পক্ষ:** আমরা আপনার ব্যক্তিগত তথ্য কোনো তৃতীয় পক্ষের কাছে বিক্রি করি না।`,
    contentEn: `We are committed to protecting your personal information.

**Information Collection:** We collect your name, email, phone number, and payment details only for order processing and service improvement.

**Information Usage:** Your information is used only for order delivery, customer support, and promotional updates (with your consent).

**Data Security:** We use SSL encryption and secure servers to protect your information.

**Third Parties:** We do not sell your personal information to any third party.`,
  },
  'terms': {
    titleBn: 'শর্তাবলী',
    titleEn: 'Terms & Conditions',
    contentBn: `Sohoj Solution bd ব্যবহার করে আপনি নিম্নলিখিত শর্তাবলীতে সম্মত হচ্ছেন:

**প্রোডাক্ট:** সকল ডিজিটাল প্রোডাক্ট ব্যক্তিগত ব্যবহারের জন্য। পুনরায় বিক্রি নিষিদ্ধ।

**অর্ডার:** অর্ডার কনফার্ম হওয়ার পর ক্যান্সেল করা যাবে না যদি প্রোডাক্ট ইতিমধ্যে ডেলিভারি হয়ে থাকে।

**একাউন্ট:** আপনার একাউন্টের নিরাপত্তা আপনার দায়িত্ব। পাসওয়ার্ড শেয়ার করবেন না।

**মূল্য:** প্রোডাক্টের মূল্য যেকোনো সময় পরিবর্তন হতে পারে পূর্ব নোটিশ ছাড়াই।`,
    contentEn: `By using Sohoj Solution bd, you agree to the following terms:

**Products:** All digital products are for personal use only. Resale is prohibited.

**Orders:** Orders cannot be cancelled after confirmation if the product has already been delivered.

**Account:** You are responsible for your account security. Do not share your password.

**Pricing:** Product prices may change at any time without prior notice.`,
  },
  'refund-policy': {
    titleBn: 'রিফান্ড পলিসি',
    titleEn: 'Refund Policy',
    contentBn: `**রিফান্ড যোগ্য ক্ষেত্রে:**
- প্রোডাক্ট কাজ না করলে (ডেলিভারির ২৪ ঘন্টার মধ্যে রিপোর্ট করতে হবে)
- ভুল প্রোডাক্ট ডেলিভারি হলে
- প্রোডাক্ট বর্ণনার সাথে না মিললে

**রিফান্ড অযোগ্য ক্ষেত্রে:**
- প্রোডাক্ট ব্যবহার করার পর
- ২৪ ঘন্টা পর রিপোর্ট করলে
- ব্যক্তিগত পছন্দের কারণে

**রিফান্ড প্রক্রিয়া:** অনুমোদিত রিফান্ড ২৪-৪৮ ঘন্টার মধ্যে প্রক্রিয়া করা হবে।`,
    contentEn: `**Eligible for Refund:**
- Product not working (must report within 24 hours of delivery)
- Wrong product delivered
- Product doesn't match description

**Not Eligible for Refund:**
- After product has been used
- Reported after 24 hours
- Personal preference reasons

**Refund Process:** Approved refunds will be processed within 24-48 hours.`,
  },
  'delivery-policy': {
    titleBn: 'ডেলিভারি পলিসি',
    titleEn: 'Delivery Policy',
    contentBn: `**ডেলিভারি সময়:**
- অটোমেটিক ডেলিভারি: পেমেন্ট কনফার্ম হওয়ার সাথে সাথে (০-৫ মিনিট)
- ম্যানুয়াল ডেলিভারি: পেমেন্ট কনফার্ম হওয়ার ১০-৩০ মিনিটের মধ্যে

**ডেলিভারি মাধ্যম:**
- ইমেইলে প্রোডাক্ট ক্রেডেনশিয়াল পাঠানো হবে
- ড্যাশবোর্ডে প্রোডাক্ট দেখা যাবে
- প্রয়োজনে WhatsApp-এ ডেলিভারি

**সাপোর্ট:** ডেলিভারি সংক্রান্ত সমস্যায় আমাদের ২৪/৭ সাপোর্ট টিমের সাথে যোগাযোগ করুন।`,
    contentEn: `**Delivery Time:**
- Automatic Delivery: Instantly after payment confirmation (0-5 minutes)
- Manual Delivery: Within 10-30 minutes after payment confirmation

**Delivery Method:**
- Product credentials sent via email
- Product visible on dashboard
- WhatsApp delivery if needed

**Support:** Contact our 24/7 support team for delivery-related issues.`,
  },
};

const Legal = () => {
  const location = useLocation();
  const slug = location.pathname.replace('/', '');
  const { lang } = useLanguage();
  const page = legalContent[slug];

  if (!page) {
    return (
      <MainLayout>
        <div className="py-24 text-center text-muted-foreground">Page not found</div>
      </MainLayout>
    );
  }

  const content = lang === 'bn' ? page.contentBn : page.contentEn;

  return (
    <MainLayout>
      <section className="py-16 sm:py-24">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-8">
              {lang === 'bn' ? page.titleBn : page.titleEn}
            </h1>
            <div className="prose prose-invert max-w-none">
              {content.split('\n').map((line, i) => {
                if (line.startsWith('**') && line.endsWith('**')) {
                  return <h3 key={i} className="text-lg font-bold text-foreground mt-6 mb-2">{line.replace(/\*\*/g, '')}</h3>;
                }
                if (line.startsWith('**')) {
                  const parts = line.split('**');
                  return (
                    <p key={i} className="text-muted-foreground mb-2">
                      <strong className="text-foreground">{parts[1]}</strong>{parts[2]}
                    </p>
                  );
                }
                if (line.startsWith('- ')) {
                  return <p key={i} className="text-muted-foreground mb-1 pl-4">• {line.slice(2)}</p>;
                }
                if (line.trim() === '') return <br key={i} />;
                return <p key={i} className="text-muted-foreground mb-3 leading-relaxed">{line}</p>;
              })}
            </div>
          </motion.div>
        </div>
      </section>
    </MainLayout>
  );
};

export default Legal;
