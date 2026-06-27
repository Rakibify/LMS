import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { ArrowRight, PlayCircle, Star, Sparkles, CheckCircle2 } from 'lucide-react';
import { useGeneralSettings } from '@/hooks/useSiteSettings';
import { motion } from 'framer-motion';

export default function DarkHeroSection() {
  const { lang, formatPrice } = useLanguage();
  const { settings } = useGeneralSettings();

  const badge = lang === 'bn' ? settings.hero_badge_bn : settings.hero_badge_en;
  const title1 = lang === 'bn' ? settings.hero_title1_bn : settings.hero_title1_en;
  const title2 = lang === 'bn' ? settings.hero_title2_bn : settings.hero_title2_en;
  const subtitle = lang === 'bn' ? settings.hero_subtitle_bn : settings.hero_subtitle_en;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
  };

  return (
    <section className="relative overflow-hidden pt-24 pb-16 md:pt-32 md:pb-24">
      {/* Dynamic Background Elements */}
      <div className="absolute top-1/4 left-0 w-[500px] h-[500px] bg-primary/20 blur-[120px] rounded-full animate-pulse pointer-events-none" style={{ animationDuration: '4s' }}></div>
      <div className="absolute bottom-0 right-10 w-[400px] h-[400px] bg-indigo-500/10 blur-[120px] rounded-full animate-pulse pointer-events-none" style={{ animationDuration: '6s', animationDelay: '1s' }}></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.02)_1px,transparent_1px)] dark:bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none opacity-50"></div>
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="flex flex-col lg:flex-row items-center gap-16 lg:gap-8"
        >
          
          {/* Left Content */}
          <div className="flex-1 text-center lg:text-left space-y-8 max-w-3xl mx-auto lg:mx-0">
            <motion.div variants={itemVariants}>
              <div className="inline-flex items-center gap-2 bg-primary/10 dark:bg-primary/10 border border-primary/20 px-5 py-2 rounded-full backdrop-blur-md shadow-glow hover:border-primary/40 transition-colors cursor-default">
                <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                <span className="text-primary text-sm font-semibold tracking-wide">{badge || "Premium Tech Solutions"}</span>
              </div>
            </motion.div>
            
            <motion.h1 variants={itemVariants} className="text-4xl md:text-5xl lg:text-7xl font-extrabold text-foreground leading-[1.15] tracking-tight">
              {title1} <br />
              <span className="gradient-text drop-shadow-sm inline-block mt-2 pb-2">
                {title2}
              </span>
            </motion.h1>
            
            <motion.p variants={itemVariants} className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              {subtitle}
            </motion.p>
            
            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
              <Link 
                to={settings.hero_explore_link || "/courses"} 
                className="w-full sm:w-auto gradient-bg text-primary-foreground font-bold py-4 px-8 rounded-2xl flex items-center justify-center gap-2 transition-all duration-300 shadow-glow hover:shadow-[0_0_30px_-5px_rgba(var(--primary),0.5)] hover:scale-105"
              >
                {lang === 'bn' ? 'সব কোর্স দেখুন' : 'Explore Courses'} <ArrowRight className="w-5 h-5" />
              </Link>
              <Link 
                to={settings.hero_video_link || "/about"} 
                className="w-full sm:w-auto glass hover:bg-secondary/80 border border-border/50 text-foreground font-bold py-4 px-8 rounded-2xl flex items-center justify-center gap-2 transition-all duration-300 hover:scale-105"
              >
                <PlayCircle className="w-5 h-5 text-primary" />{lang === 'bn' ? 'কিভাবে শিখবেন?' : 'How to learn?'}
              </Link>
            </motion.div>
            
            {/* Stats */}
            <motion.div variants={itemVariants} className="pt-8 flex flex-wrap items-center justify-center lg:justify-start gap-x-8 gap-y-4 border-t border-border/40">
              <div className="flex flex-col">
                <h4 className="text-3xl font-extrabold text-foreground">{settings.hero_stat1_value || '১০k+'}</h4>
                <p className="text-sm font-medium text-muted-foreground mt-0.5">{settings.hero_stat1_label || (lang === 'bn' ? 'শিক্ষার্থী' : 'Students')}</p>
              </div>
              <div className="hidden sm:block h-10 w-px bg-border/60"></div>
              <div className="flex flex-col">
                <h4 className="text-3xl font-extrabold text-foreground flex items-center gap-1.5">
                  {settings.hero_stat2_value || '৪.৯'} <Star className="w-5 h-5 text-orange-400 fill-orange-400" />
                </h4>
                <p className="text-sm font-medium text-muted-foreground mt-0.5">{settings.hero_stat2_label || (lang === 'bn' ? 'গড় রেটিং' : 'Avg Rating')}</p>
              </div>
              <div className="hidden sm:block h-10 w-px bg-border/60"></div>
              <div className="flex flex-col">
                <h4 className="text-3xl font-extrabold text-foreground">{settings.hero_stat3_value || '৫০+'}</h4>
                <p className="text-sm font-medium text-muted-foreground mt-0.5">{settings.hero_stat3_label || (lang === 'bn' ? 'কোর্স' : 'Courses')}</p>
              </div>
            </motion.div>
          </div>

          {/* Right Content / Featured Banner */}
          <motion.div 
            variants={itemVariants}
            className="flex-1 w-full max-w-lg lg:max-w-none relative perspective-1000"
          >
            <Link to={settings.hero_banner_link || "/courses"} className="block group">
              <motion.div 
                whileHover={{ rotateY: -5, rotateX: 5, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="relative rounded-[2rem] overflow-hidden border border-white/10 dark:border-white/5 shadow-2xl bg-card aspect-[4/3] cursor-pointer transform-gpu"
              >
                {settings.hero_media_type === 'video' ? (
                  <video 
                    src={settings.hero_banner_image} 
                    autoPlay 
                    loop 
                    muted 
                    playsInline 
                    className="w-full h-full object-cover opacity-90 group-hover:scale-110 transition-transform duration-1000 ease-out group-hover:opacity-100"
                  />
                ) : (
                  <img 
                    src={settings.hero_banner_image || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"} 
                    alt="Featured" 
                    className="w-full h-full object-cover opacity-90 group-hover:scale-110 transition-transform duration-1000 ease-out group-hover:opacity-100"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
                
                <div className="absolute bottom-0 left-0 w-full p-6 lg:p-10">
                  <span className="inline-flex items-center gap-1.5 px-4 py-1.5 gradient-bg text-primary-foreground text-xs font-bold rounded-full mb-4 shadow-lg backdrop-blur-md">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {settings.hero_banner_badge || 'জনপ্রিয় কোর্স'}
                  </span>
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-2 drop-shadow-lg leading-tight">{settings.hero_banner_title || (lang === 'bn' ? 'ফুল স্ট্যাক ওয়েব ডেভেলপমেন্ট' : 'Full Stack Web Development')}</h3>
                  <p className="text-gray-300 text-sm md:text-base mb-6 drop-shadow-md max-w-[90%]">{settings.hero_banner_subtitle || (lang === 'bn' ? 'শূন্য থেকে শুরু করে প্রফেশনাল ডেভেলপার হওয়ার সম্পূর্ণ গাইডলাইন।' : 'Complete guideline to become a professional developer from scratch.')}</p>
                  <div className="flex items-center gap-4">
                    <span className="text-primary font-bold text-2xl drop-shadow-md">{settings.hero_banner_price || formatPrice(4500)}</span>
                    <span className="glass bg-white/10 hover:bg-white/20 border border-white/20 text-white px-6 py-2.5 rounded-xl text-sm font-semibold transition-all">
                      বিস্তারিত জানুন
                    </span>
                  </div>
                </div>

                {/* Play button overlay */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-black/30 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110 shadow-glow">
                  <PlayCircle className="w-10 h-10 text-white ml-1" />
                </div>
              </motion.div>
            </Link>

            {/* Decorative Floating Card */}
            <motion.div 
              animate={{ y: [0, -15, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="absolute -bottom-8 -left-8 bg-background/80 backdrop-blur-xl border border-border/50 p-5 rounded-2xl shadow-2xl flex items-center gap-4 z-20"
            >
              <div className="w-14 h-14 bg-green-500/20 rounded-2xl flex items-center justify-center">
                <Star className="w-7 h-7 text-green-500 fill-green-500" />
              </div>
              <div>
                <p className="text-foreground font-extrabold">{settings.hero_stat4_value || (lang === 'bn' ? '১০০% স্যাটিসফ্যাকশন' : '100% Satisfaction')}</p>
                <p className="text-muted-foreground text-sm font-medium">{settings.hero_stat4_label || (lang === 'bn' ? 'মানিব্যাক গ্যারান্টি' : 'Moneyback Guarantee')}</p>
              </div>
            </motion.div>
          </motion.div>

        </motion.div>
      </div>
    </section>
  );
}
