const fs = require('fs');
let content = fs.readFileSync('src/components/layout/Navbar.tsx', 'utf8');

// Header of mobile menu
content = content.replace(
  'className="flex items-center justify-between px-4 h-14 border-b border-border/30"',
  'className="flex items-center justify-between px-6 h-16 border-b border-border/10"'
);

// Search input
content = content.replace(
  'className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl bg-secondary border border-border/30 text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/30"',
  'className="w-full pl-10 pr-4 py-3 text-[15px] rounded-full bg-secondary/50 border-transparent focus:bg-background focus:border-primary/50 text-foreground placeholder:text-muted-foreground outline-none transition-all shadow-sm"'
);

// Hardcoded mobile links
content = content.replace(
  /className=\{`flex items-center gap-3 px-4 py-3 text-\[15px\] rounded-xl transition-colors \$\{isActive\(link\.to\) \? 'bg-primary\/10 text-primary font-medium' : 'text-foreground hover:bg-secondary'\}`\}/g,
  "className={`flex items-center gap-4 px-6 py-3.5 text-[15px] font-medium transition-colors ${isActive(link.to) ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}"
);

// Dynamic mobile links
content = content.replace(
  /className=\{`flex items-center gap-3 px-4 py-3 text-\[15px\] rounded-xl transition-colors \$\{isActive\(url\) \? 'bg-primary\/10 text-primary font-medium' : 'text-foreground hover:bg-secondary'\}`\}/g,
  "className={`flex items-center gap-4 px-6 py-3.5 text-[15px] font-medium transition-colors ${isActive(url) ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}"
);

fs.writeFileSync('src/components/layout/Navbar.tsx', content, 'utf8');
console.log('Mobile menu updated');
