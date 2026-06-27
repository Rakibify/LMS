import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';
import { Bell, Mail, Send, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { pixel } from '@/lib/pixel';

const NewsletterSection = () => {
  const { lang } = useLanguage();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setLoading(true);
    try {
      const { error } = await supabase
        .from('subscribers')
        .upsert({ email, name: name || null, is_active: true }, { onConflict: 'email' });
      
      if (error) throw error;
      
      pixel.lead({ content_name: 'Newsletter Subscription' });
      setSubscribed(true);
      toast.success(lang === 'bn' ? 'সাবস্ক্রাইব হয়েছে!' : 'Subscribed successfully!');
      setTimeout(() => setSubscribed(false), 3000);
      setEmail('');
      setName('');
    } catch (err: any) {
      toast.error(lang === 'bn' ? 'সাবস্ক্রাইব করতে সমস্যা হয়েছে' : 'Failed to subscribe');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-3xl overflow-hidden"
        >
          <div className="absolute inset-0 gradient-bg opacity-10" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5" />
          <div className="relative border border-border/30 rounded-3xl p-8 sm:p-12 lg:p-16">
            <div className="max-w-2xl mx-auto text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-6">
                <Bell className="w-8 h-8 text-primary" />
              </div>

              <h2 className="text-xl sm:text-3xl lg:text-4xl font-bold text-foreground mb-3">
                {lang === 'bn' ? 'অফার নোটিফিকেশন পান' : 'Get Offer Notifications'}
              </h2>
              <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
                {lang === 'bn'
                  ? 'নতুন অফার, ডিসকাউন্ট এবং ফ্ল্যাশ সেল সম্পর্কে সবার আগে জানুন। আপনার ইমেইল দিন।'
                  : 'Be the first to know about new offers, discounts and flash sales. Enter your email.'}
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <div className="relative flex-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="email"
                    required
                    placeholder={lang === 'bn' ? 'আপনার ইমেইল দিন' : 'Enter your email'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 bg-secondary/50 border-border/50 h-12"
                  />
                </div>
                <Button
                  type="submit"
                  size="lg"
                  className="h-12 gradient-bg text-primary-foreground font-semibold hover:opacity-90 transition-opacity px-8"
                  disabled={subscribed || loading}
                >
                  {subscribed ? (
                    <><CheckCircle className="w-5 h-5 mr-2" /> {lang === 'bn' ? 'সাবস্ক্রাইব হয়েছে!' : 'Subscribed!'}</>
                  ) : (
                    <><Send className="w-5 h-5 mr-2" /> {lang === 'bn' ? 'সাবস্ক্রাইব' : 'Subscribe'}</>
                  )}
                </Button>
              </form>

              <p className="text-xs text-muted-foreground mt-4">
                {lang === 'bn' ? '🔒 আপনার তথ্য সম্পূর্ণ নিরাপদ। আমরা স্প্যাম পাঠাই না।' : '🔒 Your data is completely safe. We never spam.'}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default NewsletterSection;
