const fs = require('fs');
let content = fs.readFileSync('src/components/layout/Navbar.tsx', 'utf8');

// 1. Desktop Nav container - remove flex-1 justify-center, use mr-auto to align right actions to right, or just keep flex-1 but add padding
content = content.replace(
  '<div className="hidden lg:flex items-center gap-1 flex-1 justify-center min-w-0 overflow-visible">',
  '<div className="hidden lg:flex items-center gap-0 lg:gap-1 flex-1 justify-center min-w-0 overflow-visible mr-4 lg:mr-8">'
);

// 2. Reduce desktop links padding and text size further for lg screens
content = content.replace(
  /px-2 py-2 text-\[14px\]/g,
  'px-2 py-2 text-[13px] xl:text-[14px]'
);

// 3. Hide Currency text on lg screens, show only on xl (1280px+) to save horizontal space
content = content.replace(
  '<span className="hidden sm:inline text-xs font-medium text-foreground">{currency}</span>',
  '<span className="hidden xl:inline text-xs font-medium text-foreground">{currency}</span>'
);

content = content.replace(
  '<ChevronDown className="hidden sm:block w-3 h-3 text-muted-foreground" />',
  '<ChevronDown className="hidden xl:block w-3 h-3 text-muted-foreground" />'
);

// 4. Hide Account text on lg screens, show only on xl to save space
content = content.replace(
  '<span className="hidden sm:inline">{lang === \'bn\' ? \'অ্যাকাউন্ট\' : \'Account\'}</span>',
  '<span className="hidden xl:inline">{lang === \'bn\' ? \'অ্যাকাউন্ট\' : \'Account\'}</span>'
);

content = content.replace(
  '<span className="hidden sm:inline">{t(\'nav.login\')}</span>',
  '<span className="hidden xl:inline">{t(\'nav.login\')}</span>'
);

// 5. Hide Admin text on lg screens
content = content.replace(
  '<span className="hidden sm:inline">Admin</span>',
  '<span className="hidden xl:inline">Admin</span>'
);

// 6. Reduce the gaps in the right action container
content = content.replace(
  '<div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">',
  '<div className="flex items-center gap-0.5 sm:gap-1 xl:gap-2 flex-shrink-0">'
);

fs.writeFileSync('src/components/layout/Navbar.tsx', content, 'utf8');
console.log('Fixed overlap with responsive tweaks');
