import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import SeoHead from '@/components/SeoHead';
import { useLanguage } from '@/contexts/LanguageContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, ShoppingCart, SlidersHorizontal, X, ChevronDown, ChevronUp, Loader2, Eye, PlayCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { Slider } from '@/components/ui/slider';
import { useCourses, useCourseEnrollment } from '@/hooks/useCourses';
import { useAuth } from '@/contexts/AuthContext';
import OrderDialog from '@/components/OrderDialog';
import { stripHtml } from '@/lib/utils';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/components/ui/use-toast';

type SortOption = 'default' | 'price-low' | 'price-high' | 'name';

function CourseCardInline({ course, handleAddToCart, lang }: { course: any, handleAddToCart: (course: any) => void, lang: string }) {
  const { user } = useAuth();
  const { data: isEnrolled } = useCourseEnrollment(user?.id, course.id);

  return (
    <div className="group bg-card border border-border/30 rounded-2xl overflow-hidden hover:border-primary/50 transition-all flex flex-col h-full shadow-sm">
      <Link to={`/course/${course.slug}`} className="block relative aspect-[16/9] overflow-hidden bg-secondary/30">
        {course.thumbnail_url ? (
          <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">No Thumbnail</div>
        )}
      </Link>
      
      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <Link to={`/course/${course.slug}`}>
          <h3 className="font-bold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
            {course.title}
          </h3>
        </Link>
        {course.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{stripHtml(course.description)}</p>
        )}
        
        <div className="mt-auto flex items-end justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-lg font-bold text-foreground">৳{course.price}</span>
              {course.original_price && (
                <span className="text-xs text-muted-foreground line-through">৳{course.original_price}</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-stretch gap-2 mt-4 pt-4 border-t border-border/30">
          {isEnrolled ? (
            <Button 
              className="flex-1 text-[11px] sm:text-xs gradient-bg text-white border-0 glow px-1 sm:px-2 whitespace-nowrap h-9"
              asChild
            >
              <Link to={`/learn/${course.slug}`} className="flex items-center justify-center">
                <PlayCircle className="w-3.5 h-3.5 mr-1 shrink-0" /> {lang === 'bn' ? 'কোর্স শুরু করুন' : 'Start Course'}
              </Link>
            </Button>
          ) : (
            <>
              <Button 
                variant="outline" 
                className="flex-1 text-[11px] sm:text-xs border-primary/20 hover:bg-primary/5 text-primary px-1 sm:px-2 whitespace-nowrap h-9"
                onClick={(e) => { e.preventDefault(); handleAddToCart(course); }}
              >
                <ShoppingCart className="w-3.5 h-3.5 mr-1 shrink-0" /> {lang === 'bn' ? 'কার্টে যোগ করুন' : 'Add to Cart'}
              </Button>
              <Button 
                className="flex-1 text-[11px] sm:text-xs gradient-bg text-white border-0 glow px-1 sm:px-2 whitespace-nowrap h-9"
                asChild
              >
                <Link to={`/course/${course.slug}`} className="flex items-center justify-center">
                  <Eye className="w-3.5 h-3.5 mr-1 shrink-0" /> {lang === 'bn' ? 'বিস্তারিত দেখুন' : 'View Details'}
                </Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const Courses = () => {
  const { lang, formatPrice } = useLanguage();
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'All';
  const { data: courses = [], isLoading } = useCourses();
  const { addToCart } = useCart();
  const { toast } = useToast();

  const [selectedCat, setSelectedCat] = useState(initialCat);
  const [selectedType, setSelectedType] = useState('All');
  const [selectedProfession, setSelectedProfession] = useState('All');
  const [search, setSearch] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 50000]);
  const [localPriceRange, setLocalPriceRange] = useState<[number, number]>([0, 50000]);
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);
  const [orderCourse, setOrderCourse] = useState<any>(null);
  
  const [expandedSections, setExpandedSections] = useState({
    categories: true, type: true, profession: true, price: true
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const categories = ['All', 'Artificial Intelligence', 'Graphic Design', 'Digital Marketing'];
  const types = ['All', 'Pre-Recorded', 'Live Workshop', 'Offline Workshop', 'Live Batch', 'Bootcamp Training', 'Mentorship Program'];
  const professions = ['All', 'Developer', 'Student', 'Service Holder', 'Entrepreneur'];

  const handleAddToCart = (course: any) => {
    addToCart({
      id: course.id,
      name: course.title,
      price: course.price,
      originalPrice: course.original_price || course.price,
      image: course.thumbnail_url || '',
    });
    toast({
      title: lang === 'bn' ? 'কার্টে যোগ করা হয়েছে' : 'Added to Cart',
      description: `${course.title} ${lang === 'bn' ? 'আপনার কার্টে যোগ করা হয়েছে।' : 'has been added to your cart.'}`,
    });
  };

  const filtered = useMemo(() => {
    let result = courses.filter(c => {
      const matchCat = selectedCat === 'All' || c.category === selectedCat;
      const matchType = selectedType === 'All' || c.course_type === selectedType;
      const matchProf = selectedProfession === 'All' || c.profession === selectedProfession;
      const matchSearch = c.title.toLowerCase().includes(search.toLowerCase());
      const matchPrice = c.price >= priceRange[0] && c.price <= priceRange[1];
      return matchCat && matchType && matchProf && matchSearch && matchPrice;
    });

    switch (sortBy) {
      case 'price-low': result.sort((a, b) => a.price - b.price); break;
      case 'price-high': result.sort((a, b) => b.price - a.price); break;
      case 'name': result.sort((a, b) => a.title.localeCompare(b.title)); break;
    }
    return result;
  }, [courses, selectedCat, selectedType, selectedProfession, search, priceRange, sortBy]);

  const clearFilters = () => {
    setSelectedCat('All'); setSelectedType('All'); setSelectedProfession('All'); 
    setSearch(''); setPriceRange([0, 50000]); setLocalPriceRange([0, 50000]); setSortBy('default'); setVisibleCount(12);
  };

  const activeFilterCount = [
    selectedCat !== 'All', selectedType !== 'All', selectedProfession !== 'All',
    priceRange[0] > 0 || priceRange[1] < 50000, sortBy !== 'default'
  ].filter(Boolean).length;

  const FilterSidebar = () => (
    <div className="space-y-4">
      {/* Category Filter */}
      <div className="bg-card border border-border/30 rounded-xl overflow-hidden">
        <button onClick={() => toggleSection('categories')} className="w-full flex items-center justify-between p-4 text-sm font-semibold text-foreground hover:bg-secondary/30">
          <span>{lang === 'bn' ? 'ক্যাটাগরি নির্বাচন' : 'Select Category'}</span>
          {expandedSections.categories ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </button>
        {expandedSections.categories && (
          <div className="px-4 pb-4 space-y-2">
            {categories.map(cat => (
              <label key={cat} className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" name="category" checked={selectedCat === cat} onChange={() => setSelectedCat(cat)} className="text-primary focus:ring-primary h-4 w-4" />
                <span className="text-sm text-muted-foreground">{cat}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Course Type Filter */}
      <div className="bg-card border border-border/30 rounded-xl overflow-hidden">
        <button onClick={() => toggleSection('type')} className="w-full flex items-center justify-between p-4 text-sm font-semibold text-foreground hover:bg-secondary/30">
          <span>{lang === 'bn' ? 'কোর্স ধরন' : 'Course Type'}</span>
          {expandedSections.type ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </button>
        {expandedSections.type && (
          <div className="px-4 pb-4 space-y-2">
            {types.map(t => (
              <label key={t} className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" name="type" checked={selectedType === t} onChange={() => setSelectedType(t)} className="text-primary focus:ring-primary h-4 w-4" />
                <span className="text-sm text-muted-foreground">{t}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Profession Filter */}
      <div className="bg-card border border-border/30 rounded-xl overflow-hidden">
        <button onClick={() => toggleSection('profession')} className="w-full flex items-center justify-between p-4 text-sm font-semibold text-foreground hover:bg-secondary/30">
          <span>{lang === 'bn' ? 'পেশা' : 'Profession'}</span>
          {expandedSections.profession ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </button>
        {expandedSections.profession && (
          <div className="px-4 pb-4 space-y-2">
            {professions.map(p => (
              <label key={p} className="flex items-center space-x-2 cursor-pointer">
                <input type="radio" name="profession" checked={selectedProfession === p} onChange={() => setSelectedProfession(p)} className="text-primary focus:ring-primary h-4 w-4" />
                <span className="text-sm text-muted-foreground">{p}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Price Filter */}
      <div className="bg-card border border-border/30 rounded-xl overflow-hidden">
        <button onClick={() => toggleSection('price')} className="w-full flex items-center justify-between p-4 text-sm font-semibold text-foreground hover:bg-secondary/30">
          <span>{lang === 'bn' ? 'মূল্য' : 'Price'}</span>
          {expandedSections.price ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
        </button>
        {expandedSections.price && (
          <div className="px-4 pb-4 space-y-4">
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => { setLocalPriceRange([0, 0]); setPriceRange([0, 0]); }}>Free</Button>
              <Button variant="outline" size="sm" className="flex-1" onClick={() => { setLocalPriceRange([1, 50000]); setPriceRange([1, 50000]); }}>Paid</Button>
            </div>
            <Slider value={localPriceRange} onValueChange={(val) => setLocalPriceRange(val as [number, number])} onValueCommit={(val) => setPriceRange(val as [number, number])} min={0} max={50000} step={100} className="mt-4" />
            <div className="flex items-center justify-between gap-2 text-sm mt-4">
              <div className="flex items-center bg-secondary/50 rounded-md px-2 py-1.5 flex-1">
                <span className="text-muted-foreground mr-1">৳</span>
                <input type="number" value={localPriceRange[0]} onChange={(e) => { const v = [Number(e.target.value), localPriceRange[1]] as [number, number]; setLocalPriceRange(v); setPriceRange(v); }} className="bg-transparent border-none outline-none w-full text-foreground" />
              </div>
              <span className="text-muted-foreground">-</span>
              <div className="flex items-center bg-secondary/50 rounded-md px-2 py-1.5 flex-1">
                <span className="text-muted-foreground mr-1">৳</span>
                <input type="number" value={localPriceRange[1]} onChange={(e) => { const v = [localPriceRange[0], Number(e.target.value)] as [number, number]; setLocalPriceRange(v); setPriceRange(v); }} className="bg-transparent border-none outline-none w-full text-foreground" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <MainLayout>
      <SeoHead page="courses" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <div className="flex items-center text-sm text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary">Home</Link>
          <span className="mx-2">{'>'}</span>
          <span className="text-foreground font-medium">Courses</span>
        </div>

        <div className="flex gap-6">
          <div className="hidden lg:block w-[280px] shrink-0">
            <div className="sticky top-24">
              <h2 className="text-lg font-bold text-foreground mb-4">Filter</h2>
              <FilterSidebar />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
              <h1 className="text-xl font-bold text-foreground">
                {filtered.length} {lang === 'bn' ? 'টি কোর্স পাওয়া গেছে' : 'Courses Found'}
              </h1>
              <div className="flex items-center gap-2">
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortOption)} className="bg-card border border-border/30 text-sm rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-primary">
                  <option value="default">Default Sorting</option>
                  <option value="name">Name (A-Z)</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
                <Button onClick={() => setMobileFilterOpen(!mobileFilterOpen)} variant="outline" className="lg:hidden border-border/30 h-[38px]">
                  <SlidersHorizontal className="w-4 h-4 mr-2" />
                  Filter
                </Button>
              </div>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                  {filtered.slice(0, visibleCount).map((course, i) => (
                    <motion.div key={course.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                      <CourseCardInline course={course} handleAddToCart={handleAddToCart} lang={lang} />
                    </motion.div>
                  ))}
                </div>

                {filtered.length > visibleCount && (
                  <div className="mt-10 flex justify-center">
                    <Button 
                      onClick={() => setVisibleCount(prev => prev + 12)}
                      className="gradient-bg text-white shadow-lg glow border-0 px-8 h-11"
                    >
                      {lang === 'bn' ? 'আরও কোর্স দেখুন' : 'Load More Courses'}
                    </Button>
                  </div>
                )}

                {filtered.length === 0 && (
                  <div className="text-center py-20 bg-card rounded-2xl border border-border/30">
                    <p className="text-lg text-muted-foreground mb-4">No courses found matching your criteria</p>
                    <Button onClick={clearFilters} variant="outline">Reset Filters</Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </MainLayout>
  );
};

export default Courses;
