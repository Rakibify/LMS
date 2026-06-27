import { useLanguage } from '@/contexts/LanguageContext';
import { useGeneralSettings } from '@/hooks/useSiteSettings';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CtaBannerSection = () => {
  const { lang } = useLanguage();
  const { settings } = useGeneralSettings();
  const waNumber = settings.whatsapp_number || '8801XXXXXXX';

  return (
    <section className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-3xl overflow-hidden"
        >
          <div className="absolute inset-0 gradient-bg opacity-20" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--primary)/0.15),transparent_60%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,hsl(var(--accent)/0.1),transparent_60%)]" />

          <div className="relative border border-primary/20 rounded-3xl p-8 sm:p-12 lg:p-16 text-center">
            <h2 className="text-xl sm:text-3xl lg:text-4xl lg:text-5xl font-extrabold text-foreground mb-4 leading-tight">
              {lang === 'bn' ? (
                <>আপনার পছন্দের প্রোডাক্ট <br className="hidden sm:block" /><span className="gradient-text">খুঁজে পাচ্ছেন না?</span></>
              ) : (
                <>Can't Find Your <br className="hidden sm:block" /><span className="gradient-text">Desired Product?</span></>
              )}
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto mb-8 text-lg">
              {lang === 'bn'
                ? 'আমাদের জানান, আমরা আপনার জন্য সবচেয়ে কম দামে যোগাড় করে দেবো!'
                : 'Let us know, we will arrange it for you at the lowest price!'}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="gradient-bg text-primary-foreground font-semibold px-8 h-12 hover:opacity-90 transition-opacity">
                <Link to="/shop">
                  {lang === 'bn' ? 'শপে যান' : 'Visit Shop'} <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-primary/30 text-foreground px-8 h-12 hover:bg-primary/5">
                <a href={`https://wa.me/${waNumber}`} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="w-5 h-5 mr-2" />
                  {lang === 'bn' ? 'WhatsApp এ যোগাযোগ' : 'Contact WhatsApp'}
                </a>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CtaBannerSection;
