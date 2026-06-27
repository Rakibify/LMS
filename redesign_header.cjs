const fs = require('fs');

let content = fs.readFileSync('src/components/layout/Navbar.tsx', 'utf8');

// 1. Add ArrowRight import
if (!content.includes('ArrowRight')) {
  content = content.replace("import { ShoppingCart, Menu, X, User, Search, ChevronDown, Sun, Moon, Shield, LogOut } from 'lucide-react';", "import { ShoppingCart, Menu, X, User, Search, ChevronDown, Sun, Moon, Shield, LogOut, ArrowRight } from 'lucide-react';");
}

// 2. Replace the main nav element (from <nav ...> to its closing tag before {/* ========== MOBILE FULL-SCREEN MENU ========== */})
const navStartIdx = content.indexOf('<nav className="sticky top-0 z-50');
const mobileMenuIdx = content.indexOf('{/* ========== MOBILE FULL-SCREEN MENU ========== */}');
if (navStartIdx !== -1 && mobileMenuIdx !== -1) {
  const originalNav = content.substring(navStartIdx, mobileMenuIdx);
  
  // Extract the desktop search dropdown to reuse it
  const searchDropdownMatch = originalNav.match(/(<AnimatePresence>[\s\S]*?\{searchOpen && \([\s\S]*?<motion\.div[\s\S]*?<\/motion\.div>\s*\)\}\s*<\/AnimatePresence>)/);
  let searchDropdown = '';
  if (searchDropdownMatch) {
    searchDropdown = searchDropdownMatch[1];
    // Adjust the positioning of the dropdown since it's now under an inline input
    searchDropdown = searchDropdown.replace('absolute right-0 top-full mt-2 w-[380px]', 'absolute left-0 top-full mt-3 w-[450px]');
  }

  // Define the new Nav
  const newNav = `
      <nav className="sticky top-0 z-50 bg-[#0B1121] border-b border-[#1e293b] transition-all duration-300">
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
                <span className="font-bold text-white tracking-wide" style={{ fontSize: gs.brand_name_size }}>
                  {gs.brand_name}
                </span>
              )}
            </Link>

            {/* Inline Search Bar */}
            <div className="relative hidden xl:block flex-1 max-w-[380px]" ref={searchRef}>
              <div className="relative flex items-center w-full h-11 rounded-full bg-[#1e293b] border border-[#334155] focus-within:border-[#0ea5e9] overflow-hidden transition-colors shadow-inner">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  onFocus={() => setSearchOpen(true)}
                  placeholder={lang === 'bn' ? 'কোর্স খুঁজুন...' : 'Search courses...'}
                  className="w-full h-full pl-5 pr-14 bg-transparent text-sm text-white outline-none placeholder:text-slate-400"
                />
                <button
                  onClick={() => setSearchOpen(true)}
                  className="absolute right-1 w-9 h-9 rounded-full bg-[#0ea5e9] hover:bg-[#0284c7] flex items-center justify-center transition-colors text-white shadow-md"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
              ${searchDropdown}
            </div>

            {/* Pill Navigation Menu */}
            <div className="hidden xl:flex items-center p-1.5 rounded-full bg-[#1e293b]/60 border border-[#334155]/50 flex-shrink-0">
              {dbMenuItems.length > 0 ? (
                /* Dynamic menu from database */
                <>
                  {dbMenuItems.filter(i => !i.parent_id).slice(0, 6).map((item) => {
                    const children = dbMenuItems.filter(c => c.parent_id === item.id);
                    const label = lang === 'bn' ? (item.label_bn || item.label_en) : (item.label_en || item.label_bn);
                    const url = item.url || '#';
                    const active = isActive(url);

                    return (
                      <Link key={item.id} to={url}
                        className={\`px-4 py-2 rounded-full text-[14px] font-medium transition-all duration-300 whitespace-nowrap \${active ? 'bg-[#0ea5e9] text-white shadow-md' : 'text-slate-300 hover:text-white hover:bg-white/5'}\`}>
                        {label}
                      </Link>
                    );
                  })}
                </>
              ) : (
                /* Default hardcoded menu */
                <>
                  {desktopLinks.slice(0, 6).map((link) => {
                    const active = isActive(link.to);
                    return link.isScroll ? (
                      <button key={link.to} onClick={handleHowToBuy}
                        className={\`px-4 py-2 rounded-full text-[14px] font-medium transition-all duration-300 whitespace-nowrap \${active ? 'bg-[#0ea5e9] text-white shadow-md' : 'text-slate-300 hover:text-white hover:bg-white/5'}\`}>
                        {link.label}
                      </button>
                    ) : (
                      <Link key={link.to} to={link.to}
                        className={\`px-4 py-2 rounded-full text-[14px] font-medium transition-all duration-300 whitespace-nowrap \${active ? 'bg-[#0ea5e9] text-white shadow-md' : 'text-slate-300 hover:text-white hover:bg-white/5'}\`}>
                        {link.label}
                      </Link>
                    )
                  })}
                </>
              )}
            </div>

            {/* Right actions */}
            <div className="flex items-center gap-3 xl:gap-4 flex-shrink-0 ml-auto">
              
              {/* Desktop Search Icon (Mobile/Tablet only) */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="xl:hidden flex items-center justify-center w-10 h-10 rounded-full text-slate-300 hover:text-white transition-colors bg-[#1e293b]"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Minimal Currency Flag */}
              <button
                onClick={() => switchToCurrency(currency === 'BDT' ? 'USD' : 'BDT')}
                className="hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-[#1e293b] hover:bg-[#334155] border border-[#334155] transition-colors"
                title={currency === 'BDT' ? 'Switch to English / USD' : 'বাংলায় দেখুন / BDT'}
              >
                {currency === 'BDT' ? <BDFlag /> : <USFlag />}
              </button>

              {/* Minimal Cart */}
              <Link to="/cart" className="relative flex items-center justify-center w-9 h-9 rounded-full bg-[#1e293b] hover:bg-[#334155] border border-[#334155] text-slate-300 hover:text-white transition-colors">
                <ShoppingCart className="w-4 h-4" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#ff5a00] rounded-full text-[10px] font-bold text-white flex items-center justify-center">
                    {totalItems > 9 ? '9+' : totalItems}
                  </span>
                )}
              </Link>

              {/* iOS Style Dark Mode Toggle */}
              <button
                onClick={toggleDarkMode}
                className="hidden xl:flex items-center w-12 h-6 rounded-full bg-[#1e293b] border border-[#334155] relative transition-colors"
                title="Toggle Theme"
              >
                <div className={\`absolute top-[1px] w-[20px] h-[20px] rounded-full flex items-center justify-center transition-all duration-300 \${darkMode ? 'translate-x-[24px] bg-[#0ea5e9]' : 'translate-x-[2px] bg-slate-400'}\`}>
                  {darkMode ? <Moon className="w-3 h-3 text-white" /> : <Sun className="w-3 h-3 text-white" />}
                </div>
              </button>

              {/* Orange Auth Button */}
              {user ? (
                <div className="flex items-center gap-2">
                  {isAdmin && (
                    <Link to="/admin" className="hidden sm:block">
                      <Button size="sm" className="bg-[#1e293b] hover:bg-[#334155] text-white rounded-full h-10 px-4 font-medium border border-[#334155] transition-all flex items-center">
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

              {/* Mobile menu button */}
              <button
                aria-label="Toggle menu"
                className="xl:hidden flex items-center justify-center w-10 h-10 rounded-full text-slate-300 hover:text-white hover:bg-[#1e293b] transition-colors"
                onClick={(e) => { e.stopPropagation(); setMobileOpen(!mobileOpen); }}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </nav>
      `;

  content = content.replace(originalNav, newNav);
  fs.writeFileSync('src/components/layout/Navbar.tsx', content, 'utf8');
  console.log('Successfully redesigned header.');
} else {
  console.error('Could not find nav tags.');
}
