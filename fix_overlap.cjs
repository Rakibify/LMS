const fs = require('fs');
let content = fs.readFileSync('src/components/layout/Navbar.tsx', 'utf8');

// 1. Center the desktop nav and allow it to shrink
content = content.replace(
  '<div className="hidden lg:flex items-center gap-0.5 flex-shrink min-w-0 overflow-visible">',
  '<div className="hidden lg:flex items-center gap-1 flex-1 justify-center min-w-0 overflow-visible">'
);

// 2. Prevent right actions from shrinking and overlapping
content = content.replace(
  '<div className="flex items-center gap-1 sm:gap-2">',
  '<div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">'
);

// 3. Reduce padding slightly on desktop links so they fit better on 1024px-1280px screens
content = content.replace(
  /px-3 py-2 text-\[14px\]/g,
  'px-2 py-2 text-[14px]'
);

// 4. Specifically fix the legal button
content = content.replace(
  'className="flex items-center gap-1 px-3 py-2 text-[14px] font-medium text-muted-foreground hover:text-primary transition-colors whitespace-nowrap"',
  'className="flex items-center gap-1 px-2 py-2 text-[14px] font-medium text-muted-foreground hover:text-primary transition-colors whitespace-nowrap"'
);

fs.writeFileSync('src/components/layout/Navbar.tsx', content, 'utf8');
console.log('Fixed overlap issue');
