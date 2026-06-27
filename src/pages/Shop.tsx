import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import SeoHead from '@/components/SeoHead';
import { useLanguage } from '@/contexts/LanguageContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, Star, ShoppingCart, SlidersHorizontal, X, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Slider } from '@/components/ui/slider';
import { useProducts, useCategories } from '@/hooks/useProducts';
import OrderDialog from '@/components/OrderDialog';

type SortOption = 'default' | 'price-low' | 'price-high' | 'rating' | 'discount' | 'name';

const Shop = () => {
  const { lang, formatPrice } = useLanguage();
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';
  const { products: allProducts, loading: loadingProducts } = useProducts();
  const { categories: dbCategories } = useCategories();

  const [selectedCat, setSelectedCat] = useState(initialCat);
  const [search, setSearch] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 5000]);
  const [localPriceRange, setLocalPriceRange] = useState<[number, number]>([0, 5000]);
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(9);
  const [orderProduct, setOrderProduct] = useState<any>(null);
  const [expandedSections, setExpandedSections] = useState({
    categories: true, price: true, rating: true, sort: true,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  // Build categories from DB + unique product categories
  const categories = useMemo(() => {
    const catSet = new Set<string>();
    const catList: { key: string; en: string; bn: string }[] = [
      { key: 'All', en: 'All', bn: 'সব' }
    ];
    // From DB categories
    dbCategories.forEach(c => {
      if (!catSet.has(c.name)) {
        catSet.add(c.name);
        catList.push({ key: c.name, en: c.name, bn: c.name_bn || c.name });
      }
    });
    // From product categories
    allProducts.forEach(p => {
      if (p.category && !catSet.has(p.category)) {
        catSet.add(p.category);
        catList.push({ key: p.category, en: p.category, bn: p.category });
      }
    });
    return catList;
  }, [dbCategories, allProducts]);

  const filtered = useMemo(() => {
    let result = allProducts.filter(p => {
      const matchCat = selectedCat === 'All' || p.category === selectedCat;
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || (p.name_bn && p.name_bn.includes(search));
      const matchPrice = p.price >= priceRange[0] && p.price <= priceRange[1];
      const matchRating = (p.rating || 0) >= minRating;
      return matchCat && matchSearch && matchPrice && matchRating;
    });

    switch (sortBy) {
      case 'price-low': result.sort((a, b) => a.price - b.price); break;
      case 'price-high': result.sort((a, b) => b.price - a.price); break;
      case 'rating': result.sort((a, b) => (b.rating || 0) - (a.rating || 0)); break;
      case 'discount': result.sort((a, b) => {
        const dA = a.original_price ? ((a.original_price - a.price) / a.original_price) : 0;
        const dB = b.original_price ? ((b.original_price - b.price) / b.original_price) : 0;
        return dB - dA;
      }); break;
      case 'name': result.sort((a, b) => a.name.localeCompare(b.name)); break;
    }
    return result;
  }, [allProducts, selectedCat, search, priceRange, minRating, sortBy]);

  const clearFilters = () => {
    setSelectedCat('All'); setSearch(''); setPriceRange([0, 5000]); setLocalPriceRange([0, 5000]); setMinRating(0); setSortBy('default'); setVisibleCount(9);
  };

  useEffect(() => { setVisibleCount(9); }, [selectedCat, search, priceRange, minRating, sortBy]);

  const activeFilterCount = [
    selectedCat !== 'All', priceRange[0] > 0 || priceRange[1] < 5000, minRating > 0, sortBy !== 'default',
  ].filter(Boolean).length;

  const FilterSidebar = () => (
    <div className="space-y-1">
      <div className="bg-card border border-border/30 rounded-xl overflow-hidden">
        <button onClick={() => toggleSection('categories')} className="w-full flex items-center justify-between p-4 text-sm font-semibold text-foreground hover:bg-secondary/30 transition-colors">
          <span>{lang === 'bn' ? 'ক্যাটাগরি' : 'Categories'}</span>
          {expandedSections.categories ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </button>
        {expandedSections.categories && (
          <div className="px-4 pb-4 space-y-1 max-h-[280px] overflow-y-auto">
            {categories.map(cat => {
              const count = cat.key === 'All' ? allProducts.length : allProducts.filter(p => p.category === cat.key).length;
              return (
                <button key={cat.key} onClick={() => setSelectedCat(cat.key)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-all ${selectedCat === cat.key ? 'bg-primary/15 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'}`}>
                  <span>{lang === 'bn' ? cat.bn : cat.en}</span>
                  <span className="text-xs bg-secondary/80 rounded-full px-2 py-0.5">{count}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="bg-card border border-border/30 rounded-xl overflow-hidden">
        <button onClick={() => toggleSection('price')} className="w-full flex items-center justify-between p-4 text-sm font-semibold text-foreground hover:bg-secondary/30 transition-colors">
          <span>{lang === 'bn' ? 'মূল্য পরিসীমা' : 'Price Range'}</span>
          {expandedSections.price ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </button>
        {expandedSections.price && (
          <div className="px-4 pb-4 space-y-4">
            <Slider value={localPriceRange} onValueChange={(val) => setLocalPriceRange(val as [number, number])} onValueCommit={(val) => setPriceRange(val as [number, number])} min={0} max={5000} step={50} className="mt-2" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span className="bg-secondary/50 rounded-lg px-3 py-1.5 font-medium text-foreground">{formatPrice(localPriceRange[0])}</span>
              <span>—</span>
              <span className="bg-secondary/50 rounded-lg px-3 py-1.5 font-medium text-foreground">{formatPrice(localPriceRange[1])}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { label: lang === 'bn' ? '৫০০ এর নিচে' : 'Under 500', range: [0, 500] as [number, number] },
                { label: lang === 'bn' ? '৫০০-১০০০' : '500-1000', range: [500, 1000] as [number, number] },
                { label: lang === 'bn' ? '১০০০+' : '1000+', range: [1000, 5000] as [number, number] },
                { label: lang === 'bn' ? 'সব' : 'All', range: [0, 5000] as [number, number] },
              ].map((item) => (
                <button key={item.label} onClick={() => { setPriceRange(item.range); setLocalPriceRange(item.range); }}
                  className={`text-xs px-2 py-1.5 rounded-lg transition-all ${priceRange[0] === item.range[0] && priceRange[1] === item.range[1] ? 'bg-primary/15 text-primary font-medium' : 'bg-secondary/50 text-muted-foreground hover:text-foreground'}`}>
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="bg-card border border-border/30 rounded-xl overflow-hidden">
        <button onClick={() => toggleSection('rating')} className="w-full flex items-center justify-between p-4 text-sm font-semibold text-foreground hover:bg-secondary/30 transition-colors">
          <span>{lang === 'bn' ? 'রেটিং' : 'Rating'}</span>
          {expandedSections.rating ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </button>
        {expandedSections.rating && (
          <div className="px-4 pb-4 space-y-1.5">
            {[0, 4, 4.5, 4.7, 4.8].map((rating) => (
              <button key={rating} onClick={() => setMinRating(rating)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${minRating === rating ? 'bg-primary/15 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'}`}>
                {rating === 0 ? <span>{lang === 'bn' ? 'সব রেটিং' : 'All Ratings'}</span> : (
                  <>
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < Math.floor(rating) ? 'fill-yellow-400 text-yellow-400' : 'fill-muted text-muted'}`} />
                      ))}
                    </div>
                    <span>{rating}+ {lang === 'bn' ? 'উপরে' : '& above'}</span>
                  </>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="bg-card border border-border/30 rounded-xl overflow-hidden">
        <button onClick={() => toggleSection('sort')} className="w-full flex items-center justify-between p-4 text-sm font-semibold text-foreground hover:bg-secondary/30 transition-colors">
          <span>{lang === 'bn' ? 'সর্ট করুন' : 'Sort By'}</span>
          {expandedSections.sort ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </button>
        {expandedSections.sort && (
          <div className="px-4 pb-4 space-y-1.5">
            {([
              { key: 'default', bn: 'ডিফল্ট', en: 'Default' },
              { key: 'price-low', bn: 'কম দাম আগে', en: 'Price: Low to High' },
              { key: 'price-high', bn: 'বেশি দাম আগে', en: 'Price: High to Low' },
              { key: 'rating', bn: 'সেরা রেটিং', en: 'Highest Rated' },
              { key: 'discount', bn: 'সবচেয়ে বেশি ছাড়', en: 'Biggest Discount' },
              { key: 'name', bn: 'নাম অনুযায়ী', en: 'Name (A-Z)' },
            ] as { key: SortOption; bn: string; en: string }[]).map((opt) => (
              <button key={opt.key} onClick={() => setSortBy(opt.key)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${sortBy === opt.key ? 'bg-primary/15 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'}`}>
                {lang === 'bn' ? opt.bn : opt.en}
              </button>
            ))}
          </div>
        )}
      </div>

      {activeFilterCount > 0 && (
        <Button onClick={clearFilters} variant="outline" className="w-full border-border/30 text-sm mt-2">
          <X className="w-3 h-3 mr-1" />
          {lang === 'bn' ? 'সব ফিল্টার মুছুন' : 'Clear All Filters'}
          <span className="ml-1 bg-destructive/20 text-destructive text-xs rounded-full px-1.5">{activeFilterCount}</span>
        </Button>
      )}
    </div>
  );

  return (
    <MainLayout>
      <SeoHead page="shop" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{lang === 'bn' ? 'সকল প্রোডাক্ট' : 'All Products'}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {lang === 'bn' ? `${filtered.length}টি প্রোডাক্ট পাওয়া গেছে` : `${filtered.length} products found`}
            </p>
          </div>
          <Button onClick={() => setMobileFilterOpen(!mobileFilterOpen)} variant="outline" className="lg:hidden border-border/30 h-10">
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            {lang === 'bn' ? 'ফিল্টার' : 'Filter'}
            {activeFilterCount > 0 && <span className="ml-1 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">{activeFilterCount}</span>}
          </Button>
        </div>

        <div className="flex gap-6">
          <div className="hidden lg:block w-[280px] shrink-0">
            <div className="sticky top-24"><FilterSidebar /></div>
          </div>

          {mobileFilterOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="absolute inset-0 bg-black/60" onClick={() => setMobileFilterOpen(false)} />
              <div className="absolute right-0 top-0 bottom-0 w-[320px] max-w-[85vw] bg-background p-5 overflow-y-auto">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-foreground">{lang === 'bn' ? 'ফিল্টার' : 'Filters'}</h2>
                  <button onClick={() => setMobileFilterOpen(false)} className="p-1 rounded-lg hover:bg-secondary transition-colors"><X className="w-5 h-5 text-muted-foreground" /></button>
                </div>
                <FilterSidebar />
              </div>
            </div>
          )}

          <div className="flex-1 min-w-0">
            {/* Search input - outside FilterSidebar to prevent remount */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder={lang === 'bn' ? 'প্রোডাক্ট খুঁজুন...' : 'Search products...'} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 bg-secondary/50 border-border/30 h-10 text-sm" />
            </div>
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedCat !== 'All' && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 text-xs rounded-full bg-primary/15 text-primary">
                    {lang === 'bn' ? categories.find(c => c.key === selectedCat)?.bn : selectedCat}
                    <button onClick={() => setSelectedCat('All')}><X className="w-3 h-3" /></button>
                  </span>
                )}
                {(priceRange[0] > 0 || priceRange[1] < 5000) && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary/80 text-foreground text-xs font-medium border border-border/50">
                    {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
                    <button onClick={() => { setPriceRange([0, 5000]); setLocalPriceRange([0, 5000]); }}><X className="w-3 h-3" /></button>
                  </span>
                )}
                {minRating > 0 && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 text-xs rounded-full bg-primary/15 text-primary">
                    {minRating}+ ★<button onClick={() => setMinRating(0)}><X className="w-3 h-3" /></button>
                  </span>
                )}
              </div>
            )}

            {loadingProducts ? (
              <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 items-stretch">
                  {filtered.slice(0, visibleCount).map((product, i) => {
                    const discount = product.original_price ? Math.round(((product.original_price - product.price) / product.original_price) * 100) : 0;
                    return (
                      <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="h-full">
                        <div className="group rounded-2xl bg-card border border-border/30 hover:border-primary/30 transition-all duration-300 overflow-hidden flex flex-col h-full">
                          <Link to={`/product/${product.slug}`}>
                            <div className="relative aspect-square overflow-hidden bg-secondary/30">
                              {product.image_url ? (
                                <img src={product.image_url} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">No Image</div>
                              )}
                              {product.badge && <span className="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold rounded-md gradient-bg text-primary-foreground">{product.badge}</span>}
                              {discount > 0 && <span className="absolute top-2 right-2 px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-destructive text-destructive-foreground">-{discount}%</span>}
                            </div>
                          </Link>
                          <div className="p-3 sm:p-4 flex flex-col flex-1">
                            <p className="text-[10px] text-muted-foreground uppercase tracking-wide mb-1">{product.category}</p>
                            <Link to={`/product/${product.slug}`}>
                              <h3 className="font-semibold text-foreground text-sm mb-1.5 group-hover:text-primary transition-colors line-clamp-1">
                                {lang === 'bn' ? (product.name_bn || product.name) : product.name}
                              </h3>
                            </Link>
                            <div className="flex items-center gap-1 mb-2">
                              <div className="flex gap-0.5">
                                {[...Array(5)].map((_, j) => (
                                  <Star key={j} className={`w-3 h-3 ${j < Math.floor(product.rating || 0) ? 'fill-yellow-400 text-yellow-400' : 'fill-muted text-muted'}`} />
                                ))}
                              </div>
                              <span className="text-[10px] text-muted-foreground">{product.rating || 0} ({product.reviews || 0}) · {product.sold || 0}+ Sold</span>
                            </div>
                            <div className="mt-auto flex items-center justify-between gap-1">
                              <div>
                                <span className="text-sm sm:text-base font-bold text-foreground">{formatPrice(product.price)}</span>
                                {product.original_price && <span className="text-xs text-muted-foreground line-through ml-1">{formatPrice(product.original_price)}</span>}
                              </div>
                              <Button size="sm" onClick={(e) => { e.preventDefault(); setOrderProduct(product); }}
                                className="gradient-bg text-primary-foreground text-[10px] sm:text-xs h-7 px-2 sm:px-3 rounded-lg flex-shrink-0">
                                <ShoppingCart className="w-3 h-3 mr-0.5 sm:mr-1" />
                                {lang === 'bn' ? 'অর্ডার' : 'Order'}
                              </Button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {filtered.length > 9 && (
                  <div className="flex justify-center mt-8">
                    {visibleCount < filtered.length ? (
                      <Button onClick={() => setVisibleCount(prev => Math.min(prev + 9, filtered.length))} className="gradient-bg text-primary-foreground border-0 px-8 h-11 glow">
                        {lang === 'bn' ? `আরো প্রোডাক্ট দেখুন (${filtered.length - visibleCount}টি বাকি)` : `More Products (${filtered.length - visibleCount} remaining)`}
                      </Button>
                    ) : (
                      <Button onClick={() => setVisibleCount(9)} variant="outline" className="border-border/30 px-8 h-11">
                        {lang === 'bn' ? 'কম দেখুন' : 'Show Less'}
                      </Button>
                    )}
                  </div>
                )}

                <p className="text-center text-xs text-muted-foreground mt-4">
                  {lang === 'bn' ? `${Math.min(visibleCount, filtered.length)}/${filtered.length}টি প্রোডাক্ট দেখানো হচ্ছে` : `Showing ${Math.min(visibleCount, filtered.length)} of ${filtered.length} products`}
                </p>

                {filtered.length === 0 && !loadingProducts && (
                  <div className="text-center py-20">
                    <p className="text-lg text-muted-foreground mb-4">{lang === 'bn' ? 'কোনো প্রোডাক্ট পাওয়া যায়নি' : 'No products found'}</p>
                    <Button onClick={clearFilters} variant="outline" className="border-border/30">{lang === 'bn' ? 'ফিল্টার রিসেট করুন' : 'Reset Filters'}</Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {orderProduct && (
        <OrderDialog
          open={!!orderProduct}
          onOpenChange={(open) => !open && setOrderProduct(null)}
          productName={orderProduct.name}
          price={orderProduct.price}
          originalPrice={orderProduct.original_price || orderProduct.price}
          downloadUrl={orderProduct.download_url || undefined}
          requiresEmailAccess={orderProduct.requires_email_access || false}
        />
      )}
    </MainLayout>
  );
};

export default Shop;
