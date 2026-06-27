import MainLayout from '@/components/layout/MainLayout';
import SeoHead from '@/components/SeoHead';
import { useLanguage } from '@/contexts/LanguageContext';
import { Mail, MapPin, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { useFooterSettings } from '@/hooks/useFooterSettings';
import { pixel } from '@/lib/pixel';

const Contact = () => {
  const { lang } = useLanguage();
  const { footerSettings: settings } = useFooterSettings();
  const [sent, setSent] = useState(false);

  const contactItems = [
    { icon: Mail, label: lang === 'bn' ? 'ইমেইল' : 'Email', value: settings.contact_email || 'support@sohojsolutionbd.com' },
    { icon: MessageCircle, label: 'WhatsApp', value: settings.social_links?.whatsapp ? `+${settings.social_links.whatsapp}` : '+880 1XXX-XXXXXX' },
    { icon: MessageCircle, label: 'Telegram', value: settings.contact_telegram || '@sohojsolutionbd' },
    { icon: MapPin, label: lang === 'bn' ? 'ঠিকানা' : 'Address', value: lang === 'bn' ? (settings.contact_address_bn || 'ঢাকা, বাংলাদেশ') : (settings.contact_address_en || 'Dhaka, Bangladesh') },
  ];

  return (
    <MainLayout>
      <SeoHead page="contact" />
      <section className="py-16 sm:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground mb-4">
              {lang === 'bn' ? 'যোগাযোগ করুন' : 'Contact Us'}
            </h1>
            <p className="text-muted-foreground">
              {lang === 'bn' ? 'যেকোনো প্রশ্ন বা সহায়তার জন্য আমাদের সাথে যোগাযোগ করুন।' : 'Contact us for any questions or assistance.'}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Contact info */}
            <div className="space-y-6">
              {contactItems.map((item, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} className="flex items-center gap-4 p-4 rounded-xl bg-card border border-border/30">
                  <div className="w-10 h-10 rounded-lg gradient-bg flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{item.label}</p>
                    <p className="text-sm font-medium text-foreground">{item.value}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Contact form */}
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="p-6 rounded-2xl bg-card border border-border/30">
              {sent ? (
                <div className="text-center py-8">
                  <p className="text-2xl mb-2">✅</p>
                  <p className="text-foreground font-semibold">{lang === 'bn' ? 'মেসেজ পাঠানো হয়েছে!' : 'Message sent!'}</p>
                </div>
              ) : (
                <form onSubmit={(e) => { e.preventDefault(); pixel.contact(); setSent(true); }} className="space-y-4">
                  <input type="text" required placeholder={lang === 'bn' ? 'আপনার নাম' : 'Your Name'} className="w-full px-4 py-3 rounded-xl bg-secondary text-foreground placeholder:text-muted-foreground text-sm outline-none border border-border/30 focus:border-primary/50" />
                  <input type="email" required placeholder={lang === 'bn' ? 'ইমেইল' : 'Email'} className="w-full px-4 py-3 rounded-xl bg-secondary text-foreground placeholder:text-muted-foreground text-sm outline-none border border-border/30 focus:border-primary/50" />
                  <textarea required rows={4} placeholder={lang === 'bn' ? 'আপনার মেসেজ' : 'Your Message'} className="w-full px-4 py-3 rounded-xl bg-secondary text-foreground placeholder:text-muted-foreground text-sm outline-none border border-border/30 focus:border-primary/50 resize-none" />
                  <Button type="submit" className="w-full gradient-bg text-primary-foreground border-0">
                    {lang === 'bn' ? 'মেসেজ পাঠান' : 'Send Message'}
                  </Button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </section>
    </MainLayout>
  );
};

export default Contact;
