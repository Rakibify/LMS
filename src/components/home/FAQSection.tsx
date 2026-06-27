import { useLanguage } from '@/contexts/LanguageContext';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const faqs = [
  {
    q: { bn: 'প্রোডাক্ট ডেলিভারি কতক্ষণ সময় নেয়?', en: 'How long does product delivery take?' },
    a: { bn: 'অটো ডেলিভারি প্রোডাক্ট তাৎক্ষণিক ডেলিভারি হয়। ম্যানুয়াল ডেলিভারি সাধারণত ০-১০ মিনিটের মধ্যে সম্পন্ন হয়।', en: 'Auto delivery products are delivered instantly. Manual delivery is usually completed within 0-10 minutes.' },
  },
  {
    q: { bn: 'পেমেন্ট কিভাবে করবো?', en: 'How do I make a payment?' },
    a: { bn: 'bKash, Nagad বা পিঁপড়া পে দিয়ে পেমেন্ট করতে পারবেন। অর্ডার করার সময় পেমেন্ট মেথড বেছে নিন।', en: 'You can pay via bKash, Nagad, or Pipra Pay. Choose your payment method during checkout.' },
  },
  {
    q: { bn: 'রিফান্ড পলিসি কি?', en: 'What is the refund policy?' },
    a: { bn: 'প্রোডাক্টে কোনো সমস্যা হলে ২৪ ঘন্টার মধ্যে আমাদের জানান। আমরা রিপ্লেসমেন্ট বা রিফান্ড দিয়ে থাকি।', en: 'If there is any issue with the product, let us know within 24 hours. We provide replacement or refund.' },
  },
  {
    q: { bn: 'কয়েন কি এবং কিভাবে কাজ করে?', en: 'What are coins and how do they work?' },
    a: { bn: 'কয়েন হলো আমাদের রিওয়ার্ড সিস্টেম। প্রতিটি অর্ডারে আপনি কয়েন পান যা পরবর্তী অর্ডারে ডিসকাউন্ট হিসেবে ব্যবহার করতে পারবেন।', en: 'Coins are our reward system. You earn coins with every order which can be used as a discount on your next order.' },
  },
  {
    q: { bn: 'সাবস্ক্রিপশন কতদিন পর্যন্ত কাজ করবে?', en: 'How long will the subscription work?' },
    a: { bn: 'প্রতিটি প্রোডাক্টের ডেসক্রিপশনে সাবস্ক্রিপশনের মেয়াদ উল্লেখ করা আছে। সাধারণত ১ মাস থেকে ১ বছর পর্যন্ত পাওয়া যায়।', en: 'The subscription duration is mentioned in each product description. Usually available from 1 month to 1 year.' },
  },
];

const FAQSection = () => {
  const { t, lang } = useLanguage();

  return (
    <section className="py-16 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-3">{t('faq.title')}</h2>
          <p className="text-muted-foreground">{t('faq.subtitle')}</p>
        </div>

        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`} className="rounded-xl border border-border/30 bg-card px-5 data-[state=open]:border-primary/30">
              <AccordionTrigger className="text-sm font-medium text-foreground hover:no-underline py-4">
                {lang === 'bn' ? faq.q.bn : faq.q.en}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground pb-4 leading-relaxed">
                {lang === 'bn' ? faq.a.bn : faq.a.en}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default FAQSection;
