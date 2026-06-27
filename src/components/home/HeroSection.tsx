import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { ArrowRight, Play } from 'lucide-react';
import { motion } from 'framer-motion';
import { useGeneralSettings } from '@/hooks/useSiteSettings';

const HeroSection = () => {
  const { lang } = useLanguage();
  const { settings } = useGeneralSettings();

  const handleHowToBuy = () => {
    if (window.location.pathname === '/') {
      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const badge = lang === 'bn' ? settings.hero_badge_bn : settings.hero_badge_en;
  const title1 = lang === 'bn' ? settings.hero_title1_bn : settings.hero_title1_en;
  const title2 = lang === 'bn' ? settings.hero_title2_bn : settings.hero_title2_en;
  const subtitle = lang === 'bn' ? settings.hero_subtitle_bn : settings.hero_subtitle_en;
  const shopNow = lang === 'bn' ? 'এখনই কিনুন' : 'Shop Now';
  const howToBuy = lang === 'bn' ? 'কিভাবে কিনবেন' : 'How to Buy';

  return (
    <section className="relative overflow-hidden py-16 sm:py-24 lg:py-32 flex items-center justify-center min-h-[80vh]">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-accent/20 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '6s', animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:24px_24px] opacity-30 dark:opacity-20" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center max-w-4xl mx-auto flex flex-col items-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full glass border border-primary/30 text-primary text-sm mb-8 shadow-glow font-medium"
          >
            <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>
            {badge}
          </motion.div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-[1.1] mb-6 tracking-tight">
            <span className="text-foreground">{title1}</span>
            <br />
            <span className="gradient-text drop-shadow-sm">{title2}</span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed px-4 font-medium">
            {subtitle}
          </p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center w-full sm:w-auto px-4"
          >
            <Link to="/shop" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto gradient-bg text-primary-foreground border-0 px-10 h-14 text-lg font-semibold rounded-2xl shadow-glow hover:scale-105 transition-transform duration-300">
                {shopNow}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <button onClick={handleHowToBuy} className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full sm:w-auto px-10 h-14 text-lg font-semibold border-border hover:bg-secondary rounded-2xl hover:scale-105 transition-transform duration-300">
                <Play className="w-5 h-5 mr-2" />
                {howToBuy}
              </Button>
            </button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
