import { useLanguage } from '@/contexts/LanguageContext';

import boltLogo from '@/assets/brands/bolt.svg';
import magicpatternsLogo from '@/assets/brands/magicpatterns.svg';
import warpLogo from '@/assets/brands/warp.svg';
import descriptLogo from '@/assets/brands/descript.svg';
import n8nLogo from '@/assets/brands/n8n.svg';
import mobbinLogo from '@/assets/brands/mobbin.svg';
import superhumanLogo from '@/assets/brands/superhuman.svg';
import lovableLogo from '@/assets/brands/lovable.svg';
import chatprdLogo from '@/assets/brands/chatprd.svg';
import perplexityLogo from '@/assets/brands/perplexity.svg';
import raycastLogo from '@/assets/brands/raycast.svg';
import gammaLogo from '@/assets/brands/gamma.svg';
import replitLogo from '@/assets/brands/replit.svg';
import posthogLogo from '@/assets/brands/posthog.svg';
import wisprflowLogo from '@/assets/brands/wisprflow.svg';
import untitledLogo from '@/assets/brands/untitled.svg';
import superhuman2Logo from '@/assets/brands/superhuman2.svg';

const row1Logos = [perplexityLogo, chatprdLogo, lovableLogo, boltLogo, mobbinLogo, raycastLogo, gammaLogo, replitLogo, posthogLogo];
const row2Logos = [n8nLogo, descriptLogo, superhumanLogo, warpLogo, magicpatternsLogo, wisprflowLogo, untitledLogo, superhuman2Logo];

const MarqueeRow = ({ logos, direction }: { logos: string[]; direction: 'left' | 'right' }) => {
  // Triple the logos for seamless infinite loop
  const tripled = [...logos, ...logos, ...logos];

  return (
    <div className="overflow-hidden relative">
      {/* Fade edges */}
      <div className="absolute left-0 top-0 bottom-0 w-20 sm:w-32 z-10 bg-gradient-to-r from-background to-transparent" />
      <div className="absolute right-0 top-0 bottom-0 w-20 sm:w-32 z-10 bg-gradient-to-l from-background to-transparent" />

      <div
        className={`flex items-center gap-14 sm:gap-20 ${
          direction === 'left' ? 'animate-marquee-left' : 'animate-marquee-right'
        }`}
      >
        {tripled.map((logo, i) => (
          <img
            key={i}
            src={logo}
            alt="Brand logo"
            className="h-7 sm:h-8 w-auto flex-shrink-0 opacity-80 hover:opacity-100 transition-opacity brand-logo-invert"
            loading="lazy"
          />
        ))}
      </div>
    </div>
  );
};

const BrandMarquee = () => {
  const { lang } = useLanguage();

  return (
    <section className="py-8 sm:py-12 bg-background">
      <div className="text-center mb-7">
        <span className="inline-block px-5 py-2 rounded-full border border-border/50 bg-card text-sm font-medium text-muted-foreground">
          {lang === 'bn' ? 'সেরা ডিল ও অফার' : 'Best Deals & Offers'}
        </span>
      </div>

      <div className="space-y-6">
        <MarqueeRow logos={row1Logos} direction="left" />
        <MarqueeRow logos={row2Logos} direction="right" />
      </div>
    </section>
  );
};

export default BrandMarquee;
