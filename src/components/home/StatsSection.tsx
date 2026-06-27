import { Zap, Users, Headphones, Shield } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { motion } from 'framer-motion';

const StatsSection = () => {
  const { t } = useLanguage();

  const stats = [
    { icon: Zap, title: t('stats.delivery'), desc: t('stats.deliveryDesc'), color: 'text-yellow-400' },
    { icon: Users, title: t('stats.customers'), desc: t('stats.customersDesc'), color: 'text-green-400' },
    { icon: Headphones, title: t('stats.support'), desc: t('stats.supportDesc'), color: 'text-blue-400' },
    { icon: Shield, title: t('stats.secure'), desc: t('stats.secureDesc'), color: 'text-purple-400' },
  ];

  return (
    <section className="py-12 border-y border-border/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-3 p-4 rounded-xl bg-card/50 border border-border/30"
            >
              <div className={`p-2.5 rounded-lg bg-secondary ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm">{stat.title}</p>
                <p className="text-xs text-muted-foreground">{stat.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;
