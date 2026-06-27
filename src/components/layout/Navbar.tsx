import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, User, Search, ChevronDown, Sun, Moon, Shield, LogOut, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { useProducts, useCategories } from '@/hooks/useProducts';
import { useGeneralSettings } from '@/hooks/useSiteSettings';
import { supabase } from '@/integrations/supabase/client';

const BDFlag = () => (
  <svg viewBox="0 0 512 512" className="w-5 h-5 rounded-full" style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.15)' }}>
    <circle cx="256" cy="256" r="256" fill="#006a4e" />
    <circle cx="230" cy="256" r="100" fill="#f42a41" />
  </svg>
);

const USFlag = () => (
  <svg viewBox="0 0 512 512" className="w-5 h-5 rounded-full" style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.15)' }}>
    <circle cx="256" cy="256" r="256" fill="#fff" />
    <g>
      {[0, 1, 2, 3, 4, 5, 6].map(i => (
        <rect key={i} y={i * 39.4 + 60} width="512" height="19.7" fill="#B22234" />
      ))}
    </g>
    <rect x="0" y="60" width="205" height="138" fill="#3C3B6E" />
    {[0, 1, 2, 3, 4].map(row =>
      Array.from({ length: row % 2 === 0 ? 6 : 5 }).map((_, col) => (
        <circle
          key={`${row}-${col}`}
          cx={row % 2 === 0 ? 17 + col * 34 : 34 + col * 34}
          cy={72 + row * 28}
          r="5"
          fill="#fff"
        />
      ))
    )}
  </svg>
);

const Navbar = () => {
  const { t, lang, currency, switchToCurrency, formatPrice } = useLanguage();
  const { user, isAdmin, signOut } = useAuth();
  const { totalItems } = useCart();
  const { products: allProducts } = useProducts();
  const { categories: dbCategories } = useCategories();
  const { settings: gs } = useGeneralSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [legalOpen, setLegalOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileLegalOpen, setMobileLegalOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => !document.documentElement.classList.contains('light'));
  const searchRef = useRef<HTMLDivElement>(null);
  const legalRef = useRef<HTMLDivElement>(null);
  const [dbMenuItems, setDbMenuItems] = useState<any[]>([]);
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>({});

  // Load dynamic menu from database
  useEffect(() => {
    supabase.from('menu_items').select('*').eq('is_visible', true).order('sort_order')
      .then(({ data }) => { if (data && data.length > 0) setDbMenuItems(data); });
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
      if (legalRef.current && !legalRef.current.contains(e.target as Node)) setLegalOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  const filteredProducts = searchQuery.trim().length > 0
    ? allProducts.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.name_bn && p.name_bn.includes(searchQuery)) ||
        p.category.includes(searchQuery)
      ).slice(0, 8)
    : [];

  const handleProductClick = (slug: string) => {
    setSearchOpen(false);
    setSearchQuery('');
    setMobileOpen(false);
    navigate(`/product/${slug}`);
  };

  const handleCategoryClick = (catName: string) => {
    setSearchOpen(false);
    setSearchQuery('');
    navigate(`/shop?category=${encodeURIComponent(catName)}`);
  };

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem('theme_preference', next ? 'dark' : 'light');
    if (next) document.documentElement.classList.remove('light');
    else document.documentElement.classList.add('light');
  };

  const pe = gs.pages_enabled || {};

  // Main nav links (shown in both desktop & mobile)
  const mainLinks = [
    pe.home !== false && { to: '/', label: t('nav.home'), key: 'home' },
    { to: '/courses', label: lang === 'bn' ? 'কোর্স' : 'Courses', key: 'courses' },
    pe.shop !== false && { to: '/shop', label: t('nav.shop'), key: 'shop' },
    pe.howToBuy !== false && { to: '/how-to-buy', label: t('nav.howToBuy'), isScroll: true, key: 'howToBuy' },
    pe.reviews !== false && { to: '/reviews', label: lang === 'bn' ? 'রিভিউস' : 'Reviews', key: 'reviews' },
    pe.blog !== false && { to: '/blog', label: t('nav.blog'), key: 'blog' },
    pe.trackOrder !== false && { to: '/track-order', label: t('nav.trackOrder'), key: 'trackOrder' },
  ].filter(Boolean) as { to: string; label: string; key: string; isScroll?: boolean }[];

  // "More" submenu items
  const moreLinks = [
    pe.about !== false && { to: '/about', label: t('nav.about') },
    pe.contact !== false && { to: '/contact', label: t('nav.contact') },
  ].filter(Boolean) as { to: string; label: string }[];

  const legalLinks = pe.legal !== false ? [
    { to: '/privacy-policy', label: t('nav.privacy') },
    { to: '/terms', label: t('nav.terms') },
    { to: '/refund-policy', label: t('nav.refund') },
    { to: '/delivery-policy', label: t('nav.delivery') },
  ] : [];

  // Desktop nav: show mainLinks + contact if enabled
  const desktopLinks = [
    ...mainLinks.filter(l => l.key !== 'reviews'), // reviews may not have a separate page
    pe.about !== false && { to: '/about', label: t('nav.about'), key: 'about' },
  ].filter(Boolean) as { to: string; label: string; key: string; isScroll?: boolean }[];

  const handleHowToBuy = () => {
    setMobileOpen(false);
    if (window.location.pathname === '/') {
      document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/#how-it-works');
    }
  };

  const closeMobile = () => setMobileOpen(false);

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      {gs.top_bar_enabled && (
        <div className="gradient-bg text-primary-foreground text-center text-xs sm:text-sm py-2 px-4 font-medium">
          {lang === 'bn' ? gs.top_bar_text_bn : gs.top_bar_text_en}
        </div>
      )}

      
      
      
      
      <div className="sticky top-2 z-50 px-2 sm:px-4 lg:px-6 transition-all duration-300 w-full flex justify-center pointer-events-none">
        <nav className="glass w-full max-w-[1400px] rounded-2xl shadow-card pointer-events-auto transition-all duration-300 dark:bg-background/40 bg-background/60 backdrop-blur-xl border-border/50">
          <div className="px-3 sm:px-5 lg:px-6">
            <div className="flex items-center justify-between h-16 sm:h-20 gap-4 flex-nowrap">
            
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 sm:gap-3 flex-shrink-1 min-w-0 mr-2">
              {gs.logo_url ? (
                <img
                  src={gs.logo_url}
                  alt={gs.brand_name}
                  style={gs.brand_name ? { width: gs.logo_size, height: gs.logo_size } : { height: 36, maxWidth: 140 }}
                  className="rounded-lg object-contain flex-shrink-0"
                />
              ) : (
                <div className="rounded-lg gradient-bg flex items-center justify-center flex-shrink-0" style={{ width: gs.logo_size, height: gs.logo_size }}>
                  <span className="text-primary-foreground font-bold" style={{ fontSize: gs.logo_size * 0.5 }}>{gs.brand_name.charAt(0)}</span>
                </div>
              )}
              {gs.brand_name && (
                <span className="font-bold text-foreground dark:text-white tracking-wide truncate" style={{ fontSize: gs.brand_name_size }}>
                  {gs.brand_name}
                </span>
              )}
            </Link>

            {/* Inline Search Bar */}
            <div className="relative hidden xl:block flex-1 max-w-[380px]" ref={searchRef}>
              <div className="relative flex items-center w-full h-11 rounded-full bg-secondary/50 dark:bg-[#1e293b] border border-border/50 dark:border-[#334155] focus-within:border-[#0ea5e9] dark:focus-within:border-[#0ea5e9] overflow-hidden transition-colors shadow-inner z-[160]">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  onFocus={() => setSearchOpen(true)}
                  placeholder={lang === 'bn' ? 'কোর্স খুঁজুন...' : 'Search courses...'}
                  className="w-full h-full pl-5 pr-14 bg-transparent text-sm text-foreground dark:text-white outline-none placeholder:text-muted-foreground dark:placeholder:text-slate-400"
                />
                <button
                  onClick={() => setSearchOpen(true)}
                  className="absolute right-1 w-9 h-9 rounded-full bg-[#0ea5e9] hover:bg-[#0284c7] flex items-center justify-center transition-colors text-white shadow-md"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>

              {/* Search Dropdown */}
              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -5, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -5, scale: 0.95 }}
                    className="absolute left-0 top-full mt-3 w-[450px] rounded-xl bg-card border border-border/50 shadow-2xl z-[150] overflow-hidden"
                  >
                    <div className="max-h-80 overflow-y-auto">
                      {searchQuery.trim().length > 0 ? (
                        filteredProducts.length > 0 ? (
                          <div className="py-2">
                            {filteredProducts.map((p) => (
                              <button key={p.id} onClick={() => handleProductClick(p.slug)} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-secondary transition-colors text-left">
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                                  <p className="text-xs text-muted-foreground">{p.category}</p>
                                </div>
                                <span className="text-sm font-semibold text-primary flex-shrink-0">{formatPrice(p.price)}</span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <div className="py-8 text-center text-sm text-muted-foreground">{lang === 'bn' ? 'কোনো ফলাফল পাওয়া যায়নি' : 'No results found'}</div>
                        )
                      ) : (
                        <>
                          <div className="px-4 py-3">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{lang === 'bn' ? 'ক্যাটাগরি' : 'Categories'}</p>
                            <div className="flex flex-wrap gap-2">
                              {dbCategories.slice(0, 6).map((cat) => (
                                <button key={cat.id} onClick={() => handleCategoryClick(cat.name)} className="px-3 py-1.5 text-xs rounded-full bg-secondary text-secondary-foreground hover:bg-primary/20 hover:text-primary transition-colors">
                                  {lang === 'bn' ? (cat.name_bn || cat.name) : cat.name}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="px-4 py-3 border-t border-border/20">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{lang === 'bn' ? 'জনপ্রিয়' : 'Popular'}</p>
                            {allProducts
                              .filter(p => p.is_active)
                              .sort((a, b) => (b.sold || 0) - (a.sold || 0))
                              .slice(0, 4)
                              .map((p) => (
                                <button key={p.id} onClick={() => setSearchQuery(p.name)} className="flex items-center gap-2 w-full px-2 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary rounded transition-colors">
                                  <Search className="w-3 h-3" />{lang === 'bn' ? (p.name_bn || p.name) : p.name}
                                </button>
                              ))}
                          </div>
                        </>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Pill Navigation Menu */}
            <div className="hidden xl:flex items-center p-1.5 rounded-full bg-secondary/40 dark:bg-[#1e293b]/60 border border-border/40 dark:border-[#334155]/50 flex-shrink-0">
              {dbMenuItems.length > 0 ? (
                <>
                  {dbMenuItems.filter(i => !i.parent_id).slice(0, 6).map((item) => {
                    const children = dbMenuItems.filter(c => c.parent_id === item.id);
                    const label = lang === 'bn' ? (item.label_bn || item.label_en) : (item.label_en || item.label_bn);
                    const url = item.url || '#';
                    const active = isActive(url);

                    return (
                      <Link key={item.id} to={url}
                        className={`px-4 py-2 rounded-full text-[14px] font-medium transition-all duration-300 whitespace-nowrap ${active ? 'gradient-bg text-white shadow-glow' : 'text-muted-foreground hover:text-foreground hover:bg-secondary dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/5'}`}>
                        {label}
                      </Link>
                    );
                  })}
                </>
              ) : (
                <>
                  {desktopLinks.slice(0, 6).map((link) => {
                    const active = isActive(link.to);
                    return link.isScroll ? (
                      <button key={link.to} onClick={handleHowToBuy}
                        className={`px-4 py-2 rounded-full text-[14px] font-medium transition-all duration-300 whitespace-nowrap ${active ? 'gradient-bg text-white shadow-glow' : 'text-muted-foreground hover:text-foreground hover:bg-secondary dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/5'}`}>
                        {link.label}
                      </button>
                    ) : (
                      <Link key={link.to} to={link.to}
                        className={`px-4 py-2 rounded-full text-[14px] font-medium transition-all duration-300 whitespace-nowrap ${active ? 'gradient-bg text-white shadow-glow' : 'text-muted-foreground hover:text-foreground hover:bg-secondary dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/5'}`}>
                        {link.label}
                      </Link>
                    )
                  })}
                </>
              )}
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-1.5 sm:gap-3 xl:gap-4 flex-shrink-0 ml-auto">
              
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="xl:hidden flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full text-muted-foreground hover:text-foreground bg-secondary/50 dark:text-slate-300 dark:hover:text-white dark:bg-[#1e293b] transition-colors"
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <button
                onClick={() => switchToCurrency(currency === 'BDT' ? 'USD' : 'BDT')}
                className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-secondary/50 hover:bg-secondary border border-border/50 dark:bg-[#1e293b] dark:hover:bg-[#334155] dark:border-[#334155] transition-colors"
                title={currency === 'BDT' ? 'Switch to English / USD' : 'বাংলায় দেখুন / BDT'}
              >
                {currency === 'BDT' ? <BDFlag /> : <USFlag />}
              </button>

              <Link to="/cart" className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-secondary/50 hover:bg-secondary border border-border/50 dark:bg-[#1e293b] dark:hover:bg-[#334155] dark:border-[#334155] text-muted-foreground hover:text-foreground dark:text-slate-300 dark:hover:text-white transition-colors">
                <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#ff5a00] rounded-full text-[10px] font-bold text-white flex items-center justify-center shadow-sm">
                    {totalItems > 9 ? '9+' : totalItems}
                  </span>
                )}
              </Link>

              <button
                onClick={toggleDarkMode}
                className="hidden xl:flex items-center w-12 h-6 rounded-full bg-secondary/80 dark:bg-[#1e293b] border border-border/50 dark:border-[#334155] relative transition-colors"
                title="Toggle Theme"
              >
                <div className={`absolute top-[1px] w-[20px] h-[20px] rounded-full flex items-center justify-center transition-all duration-300 ${darkMode ? 'translate-x-[24px] bg-[#0ea5e9]' : 'translate-x-[2px] bg-white dark:bg-slate-400 border border-border dark:border-0'}`}>
                  {darkMode ? <Moon className="w-3 h-3 text-white" /> : <Sun className="w-3 h-3 text-foreground" />}
                </div>
              </button>

              {user ? (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {isAdmin && (
                    <Link to="/admin" className="hidden sm:block">
                      <Button size="sm" className="bg-secondary hover:bg-secondary/80 text-foreground dark:bg-[#1e293b] dark:hover:bg-[#334155] dark:text-white border border-border/50 dark:border-[#334155] rounded-full h-10 px-4 font-medium transition-all flex items-center">
                        <Shield className="w-4 h-4 xl:mr-1.5" />
                        <span className="hidden xl:inline">Admin</span>
                      </Button>
                    </Link>
                  )}
                  <Link to="/my-account">
                    <Button size="sm" className="bg-[#ff5a00] hover:bg-[#e04f00] shadow-md shadow-[#ff5a00]/20 text-white rounded-full w-9 h-9 sm:w-10 sm:h-10 xl:w-auto px-0 xl:px-6 font-medium border-0 transition-all flex items-center justify-center">
                      <User className="w-4 h-4 sm:w-5 sm:h-5 xl:mr-1.5" />
                      <span className="hidden xl:inline">{lang === 'bn' ? 'অ্যাকাউন্ট' : 'Account'}</span>
                    </Button>
                  </Link>
                </div>
              ) : (
                <Link to="/auth">
                  <Button size="sm" className="bg-[#ff5a00] hover:bg-[#e04f00] shadow-md shadow-[#ff5a00]/20 text-white rounded-full w-9 h-9 sm:w-10 sm:h-10 xl:w-auto px-0 xl:px-6 font-medium border-0 transition-all flex items-center justify-center gap-2">
                    <User className="w-4 h-4 sm:w-5 sm:h-5 xl:hidden" />
                    <span className="hidden xl:inline">{lang === 'bn' ? 'সাইন আপ/ লগইন' : 'Sign Up/ Login'}</span>
                    <ArrowRight className="hidden xl:block w-4 h-4" />
                  </Button>
                </Link>
              )}

              <button
                aria-label="Toggle menu"
                className="xl:hidden flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full text-muted-foreground hover:text-foreground dark:text-slate-300 dark:hover:text-white hover:bg-secondary dark:hover:bg-[#1e293b] transition-colors"
                onClick={(e) => { e.stopPropagation(); setMobileOpen(!mobileOpen); }}
              >
                {mobileOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>
            </div>
          </div>
          </div>
        </nav>
      </div>
      {/* ========== MOBILE FULL-SCREEN MENU ========== */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden fixed inset-0 z-[99]"
          >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={closeMobile} />

            {/* Menu panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="absolute right-0 top-0 bottom-0 w-[85%] max-w-sm bg-card shadow-2xl border-l border-border/30 flex flex-col"
            >
              {/* Menu header */}
              <div className="flex items-center justify-between px-6 h-16 border-b border-border/10">
                <div className="flex items-center gap-2">
                  {gs.logo_url ? (
                    <img src={gs.logo_url} alt="" className="w-7 h-7 rounded-lg object-contain" />
                  ) : (
                    <div className="w-7 h-7 rounded-lg gradient-bg flex items-center justify-center">
                      <span className="text-primary-foreground font-bold text-xs">{gs.brand_name.charAt(0)}</span>
                    </div>
                  )}
                  <span className="font-semibold text-foreground text-sm">{gs.brand_name || 'Menu'}</span>
                </div>
                <button onClick={closeMobile} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable content */}
              <div className="flex-1 overflow-y-auto">
                {/* Search */}
                <div className="px-4 pt-4 pb-2">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={lang === 'bn' ? 'প্রোডাক্ট খুঁজুন...' : 'Search products...'}
                      className="w-full pl-10 pr-4 py-3 text-[15px] rounded-full bg-secondary/50 border-transparent focus:bg-background focus:border-primary/50 text-foreground placeholder:text-muted-foreground outline-none transition-all shadow-sm"
                    />
                  </div>
                </div>

                {/* Search results */}
                {searchQuery.trim().length > 0 && filteredProducts.length > 0 && (
                  <div className="mx-4 mb-2 rounded-xl bg-secondary/50 border border-border/20 overflow-hidden">
                    {filteredProducts.slice(0, 5).map((p) => (
                      <button key={p.id} onClick={() => handleProductClick(p.slug)} className="w-full flex items-center justify-between gap-3 px-3 py-2.5 hover:bg-secondary transition-colors text-left border-b border-border/10 last:border-0">
                        <span className="text-sm text-foreground truncate">{lang === 'bn' ? (p.name_bn || p.name) : p.name}</span>
                        <span className="text-xs font-semibold text-primary flex-shrink-0">{formatPrice(p.price)}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Main menu items */}
                <div className="px-2 py-2">
                  {dbMenuItems.length > 0 ? (
                    /* Dynamic mobile menu */
                    <>
                      {dbMenuItems.filter(i => !i.parent_id).map(item => {
                        const children = dbMenuItems.filter(c => c.parent_id === item.id);
                        const label = lang === 'bn' ? (item.label_bn || item.label_en) : (item.label_en || item.label_bn);
                        const url = item.url || '#';

                        if (children.length > 0) {
                          const isOpen = openSubmenus[`mob_${item.id}`];
                          return (
                            <div key={item.id}>
                              <button onClick={() => setOpenSubmenus(p => ({ ...p, [`mob_${item.id}`]: !p[`mob_${item.id}`] }))}
                                className={`w-full flex items-center justify-between px-4 py-3 text-[15px] rounded-xl transition-colors ${isOpen ? 'bg-primary/5 text-primary' : 'text-foreground hover:bg-secondary'}`}>
                                <span>{label}</span>
                                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                              </button>
                              <AnimatePresence>
                                {isOpen && (
                                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                                    <div className="pl-4 border-l-2 border-primary/20 ml-6 py-1">
                                      {children.map(child => {
                                        const cLabel = lang === 'bn' ? (child.label_bn || child.label_en) : (child.label_en || child.label_bn);
                                        const cUrl = child.url || '#';
                                        return child.open_in_new_tab ? (
                                          <a key={child.id} href={cUrl} target="_blank" rel="noopener noreferrer" onClick={closeMobile}
                                            className="block px-4 py-2.5 text-sm rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">{cLabel}</a>
                                        ) : (
                                          <Link key={child.id} to={cUrl} onClick={closeMobile}
                                            className={`block px-4 py-2.5 text-sm rounded-lg transition-colors ${isActive(cUrl) ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}>{cLabel}</Link>
                                        );
                                      })}
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        }

                        return item.open_in_new_tab ? (
                          <a key={item.id} href={url} target="_blank" rel="noopener noreferrer" onClick={closeMobile}
                            className="flex items-center gap-3 px-4 py-3 text-[15px] rounded-xl text-foreground hover:bg-secondary transition-colors">{label}</a>
                        ) : (
                          <Link key={item.id} to={url} onClick={closeMobile}
                            className={`flex items-center gap-4 px-6 py-3.5 text-[15px] font-medium transition-colors ${isActive(url) ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>{label}</Link>
                        );
                      })}
                    </>
                  ) : (
                    /* Default hardcoded mobile menu */
                    <>
                      {mainLinks.map((link) => (
                        link.isScroll ? (
                          <button key={link.key} onClick={handleHowToBuy}
                            className={`w-full text-left flex items-center gap-3 px-4 py-3 text-[15px] rounded-xl transition-colors ${isActive(link.to) ? 'bg-primary/10 text-primary font-medium' : 'text-foreground hover:bg-secondary'}`}>
                            {link.label}
                          </button>
                        ) : (
                          <Link key={link.key} to={link.to} onClick={closeMobile}
                            className={`flex items-center gap-4 px-6 py-3.5 text-[15px] font-medium transition-colors ${isActive(link.to) ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                            {link.label}
                          </Link>
                        )
                      ))}
                      {moreLinks.length > 0 && (
                        <div>
                          <button onClick={() => setMoreOpen(!moreOpen)}
                            className={`w-full flex items-center justify-between px-4 py-3 text-[15px] rounded-xl transition-colors ${moreOpen ? 'bg-primary/5 text-primary' : 'text-foreground hover:bg-secondary'}`}>
                            <span>{lang === 'bn' ? 'আরো' : 'More'}</span>
                            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${moreOpen ? 'rotate-180' : ''}`} />
                          </button>
                          <AnimatePresence>
                            {moreOpen && (
                              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                                <div className="pl-4 border-l-2 border-primary/20 ml-6 py-1">
                                  {moreLinks.map((link) => (
                                    <Link key={link.to} to={link.to} onClick={closeMobile}
                                      className={`block px-4 py-2.5 text-sm rounded-lg transition-colors ${isActive(link.to) ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}>
                                      {link.label}
                                    </Link>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )}
                      {legalLinks.length > 0 && (
                        <div>
                          <button onClick={() => setMobileLegalOpen(!mobileLegalOpen)}
                            className={`w-full flex items-center justify-between px-4 py-3 text-[15px] rounded-xl transition-colors ${mobileLegalOpen ? 'bg-primary/5 text-primary' : 'text-foreground hover:bg-secondary'}`}>
                            <span>{t('nav.legal')}</span>
                            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${mobileLegalOpen ? 'rotate-180' : ''}`} />
                          </button>
                          <AnimatePresence>
                            {mobileLegalOpen && (
                              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                                <div className="pl-4 border-l-2 border-primary/20 ml-6 py-1">
                                  {legalLinks.map((link) => (
                                    <Link key={link.to} to={link.to} onClick={closeMobile}
                                      className={`block px-4 py-2.5 text-sm rounded-lg transition-colors ${isActive(link.to) ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}>
                                      {link.label}
                                    </Link>
                                  ))}
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Admin */}
                {isAdmin && (
                  <div className="px-4 pt-1 pb-2">
                    <Link
                      to="/admin"
                      onClick={closeMobile}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-destructive bg-destructive/5 hover:bg-destructive/10 rounded-xl transition-colors"
                    >
                      <Shield className="w-4 h-4" />
                      Admin Panel
                    </Link>
                  </div>
                )}
              </div>

              {/* Bottom action */}
              <div className="border-t border-border/30 p-4">
                {user ? (
                  <Link to="/my-account" onClick={closeMobile}>
                    <Button className="w-full gradient-bg text-primary-foreground border-0 h-11 text-sm font-medium">
                      <User className="w-4 h-4 mr-2" />
                      {lang === 'bn' ? 'আমার অ্যাকাউন্ট' : 'My Account'}
                    </Button>
                  </Link>
                ) : (
                  <Link to="/auth" onClick={closeMobile}>
                    <Button className="w-full gradient-bg text-primary-foreground border-0 h-11 text-sm font-medium">
                      <User className="w-4 h-4 mr-2" />
                      {t('nav.login')}
                    </Button>
                  </Link>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
