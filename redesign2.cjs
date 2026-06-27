const fs = require('fs');
let content = fs.readFileSync('src/components/layout/Navbar.tsx', 'utf8');

content = content.replace(
  'className="flex items-center gap-1 px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-secondary"',
  'className="flex items-center gap-1 px-3 py-2 text-[14px] font-medium text-muted-foreground hover:text-primary transition-colors whitespace-nowrap"'
);

content = content.replace(
  'className="lg:hidden flex items-center justify-center w-9 h-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary relative z-[110]"',
  'className="lg:hidden flex items-center justify-center w-10 h-10 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary relative z-[110]"'
);

fs.writeFileSync('src/components/layout/Navbar.tsx', content, 'utf8');
console.log('Done second pass');
