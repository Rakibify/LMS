const fs = require('fs');

let content = fs.readFileSync('src/components/layout/Navbar.tsx', 'utf8');

const navStartIdx = content.indexOf('<nav className="sticky top-0 z-50');
const mobileMenuIdx = content.indexOf('{/* ========== MOBILE FULL-SCREEN MENU ========== */}');

if (navStartIdx !== -1 && mobileMenuIdx !== -1) {
  const cleanNav = `
      <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 dark:bg-[#0B1121] border-b border-border/20 dark:border-[#1e293b] transition-all duration-300">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-4 flex-nowrap">
            
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 flex-shrink-0">
              {gs.logo_url ? (
                <img
                  src={gs.logo_url}
                  alt={gs.brand_name}
                  style={gs.brand_name ? { width: gs.logo_size, height: gs.logo_size } : { height: 40, maxWidth: 160 }}
                  className="rounded-lg object-contain"
                />
              ) : (
                <div className="rounded-lg gradient-bg flex items-center justify-center" style={{ width: gs.logo_size, height: gs.logo_size }}>
                  <span className="text-primary-foreground font-bold" style={{ fontSize: gs.logo_size * 0.5 }}>{gs.brand_name.charAt(0)}</span>
                </div>
              )}
              {gs.brand_name && (
                <span className="font-bold text-foreground dark:text-white tracking-wide" style={{ fontSize: gs.brand_name_size }}>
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
                        className={\`px-4 py-2 rounded-full text-[14px] font-medium transition-all duration-300 whitespace-nowrap \${active ? 'bg-[#0ea5e9] text-white shadow-md' : 'text-muted-foreground hover:text-foreground hover:bg-secondary dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/5'}\`}>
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
                        className={\`px-4 py-2 rounded-full text-[14px] font-medium transition-all duration-300 whitespace-nowrap \${active ? 'bg-[#0ea5e9] text-white shadow-md' : 'text-muted-foreground hover:text-foreground hover:bg-secondary dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/5'}\`}>
                        {link.label}
                      </button>
                    ) : (
                      <Link key={link.to} to={link.to}
                        className={\`px-4 py-2 rounded-full text-[14px] font-medium transition-all duration-300 whitespace-nowrap \${active ? 'bg-[#0ea5e9] text-white shadow-md' : 'text-muted-foreground hover:text-foreground hover:bg-secondary dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/5'}\`}>
                        {link.label}
                      </Link>
                    )
                  })}
                </>
              )}
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-3 xl:gap-4 flex-shrink-0 ml-auto">
              
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="xl:hidden flex items-center justify-center w-10 h-10 rounded-full text-muted-foreground hover:text-foreground bg-secondary/50 dark:text-slate-300 dark:hover:text-white dark:bg-[#1e293b] transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>

              <button
                onClick={() => switchToCurrency(currency === 'BDT' ? 'USD' : 'BDT')}
                className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-secondary/50 hover:bg-secondary border border-border/50 dark:bg-[#1e293b] dark:hover:bg-[#334155] dark:border-[#334155] transition-colors"
                title={currency === 'BDT' ? 'Switch to English / USD' : 'বাংলায় দেখুন / BDT'}
              >
                {currency === 'BDT' ? <BDFlag /> : <USFlag />}
              </button>

              <Link to="/cart" className="relative flex items-center justify-center w-9 h-9 rounded-full bg-secondary/50 hover:bg-secondary border border-border/50 dark:bg-[#1e293b] dark:hover:bg-[#334155] dark:border-[#334155] text-muted-foreground hover:text-foreground dark:text-slate-300 dark:hover:text-white transition-colors">
                <ShoppingCart className="w-4 h-4" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#ff5a00] rounded-full text-[10px] font-bold text-white flex items-center justify-center">
                    {totalItems > 9 ? '9+' : totalItems}
                  </span>
                )}
              </Link>

              <button
                onClick={toggleDarkMode}
                className="hidden xl:flex items-center w-12 h-6 rounded-full bg-secondary/80 dark:bg-[#1e293b] border border-border/50 dark:border-[#334155] relative transition-colors"
                title="Toggle Theme"
              >
                <div className={\`absolute top-[1px] w-[20px] h-[20px] rounded-full flex items-center justify-center transition-all duration-300 \${darkMode ? 'translate-x-[24px] bg-[#0ea5e9]' : 'translate-x-[2px] bg-white dark:bg-slate-400 border border-border dark:border-0'}\`}>
                  {darkMode ? <Moon className="w-3 h-3 text-white" /> : <Sun className="w-3 h-3 text-foreground" />}
                </div>
              </button>

              {user ? (
                <div className="flex items-center gap-2">
                  {isAdmin && (
                    <Link to="/admin" className="hidden sm:block">
                      <Button size="sm" className="bg-secondary hover:bg-secondary/80 text-foreground dark:bg-[#1e293b] dark:hover:bg-[#334155] dark:text-white border border-border/50 dark:border-[#334155] rounded-full h-10 px-4 font-medium transition-all flex items-center">
                        <Shield className="w-4 h-4 xl:mr-1.5" />
                        <span className="hidden xl:inline">Admin</span>
                      </Button>
                    </Link>
                  )}
                  <Link to="/my-account">
                    <Button size="sm" className="bg-[#ff5a00] hover:bg-[#e04f00] shadow-lg shadow-[#ff5a00]/20 text-white rounded-full h-10 px-4 xl:px-6 font-medium border-0 transition-all flex items-center">
                      <User className="w-4 h-4 xl:mr-1.5" />
                      <span className="hidden xl:inline">{lang === 'bn' ? 'অ্যাকাউন্ট' : 'Account'}</span>
                    </Button>
                  </Link>
                </div>
              ) : (
                <Link to="/auth">
                  <Button size="sm" className="bg-[#ff5a00] hover:bg-[#e04f00] shadow-lg shadow-[#ff5a00]/20 text-white rounded-full h-10 w-10 xl:w-auto px-0 xl:px-6 font-medium border-0 transition-all flex items-center gap-2">
                    <User className="w-4 h-4 xl:hidden" />
                    <span className="hidden xl:inline">{lang === 'bn' ? 'সাইন আপ/ লগইন' : 'Sign Up/ Login'}</span>
                    <ArrowRight className="hidden xl:block w-4 h-4" />
                  </Button>
                </Link>
              )}

              <button
                aria-label="Toggle menu"
                className="xl:hidden flex items-center justify-center w-10 h-10 rounded-full text-muted-foreground hover:text-foreground dark:text-slate-300 dark:hover:text-white hover:bg-secondary dark:hover:bg-[#1e293b] transition-colors"
                onClick={(e) => { e.stopPropagation(); setMobileOpen(!mobileOpen); }}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </nav>
      `;

  const finalContent = content.slice(0, navStartIdx) + cleanNav + content.slice(mobileMenuIdx);
  fs.writeFileSync('src/components/layout/Navbar.tsx', finalContent, 'utf8');
  console.log('Successfully added light mode responsive classes.');
} else {
  console.error('Could not find boundaries.');
}
