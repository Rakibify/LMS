import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';
import { Product } from '@/hooks/useProducts';
import DarkProductCard from './DarkProductCard';

interface Props {
  products: Product[];
  title?: string;
  subtitle?: string;
}

export default function DarkDigitalProductsGrid({ products, title, subtitle }: Props) {
  const { lang, formatPrice } = useLanguage();
  if (!products || products.length === 0) return null;

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-10 border-b border-border pb-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground relative inline-block">
              {title || (lang === 'bn' ? 'ডিজিটাল প্রোডাক্টস' : 'Digital Products')}
              <span className="absolute -bottom-[17px] left-0 w-full h-1 bg-gradient-to-r from-primary to-transparent rounded-full"></span>
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              {subtitle || (lang === 'bn' ? 'ক্যারিয়ার ও ব্যবসার জন্য প্রয়োজনীয় ডিজিটাল টুলস' : 'Essential digital tools for career and business')}
            </p>
          </div>
          
          <Link to="/shop" className="hidden sm:flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors font-medium group">{lang === 'bn' ? 'সব দেখুন' : 'View All'} <ChevronRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
          {products.map(product => (
            <DarkProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Link to="/shop">
            <Button variant="outline" className="border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white rounded-full">{lang === 'bn' ? 'সব দেখুন' : 'View All'} <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
