const fs = require('fs');
let content = fs.readFileSync('src/components/layout/Navbar.tsx', 'utf8');

// 1. Update container
content = content.replace(
  '<nav className="sticky top-0 z-50 glass border-b border-border/50">',
  '<nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/20 transition-all duration-300">'
);
content = content.replace(
  '<div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">',
  '<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">'
);
content = content.replace(
  '<div className="flex items-center justify-between h-14 sm:h-16 gap-1 sm:gap-3 flex-nowrap">',
  '<div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4 flex-nowrap">'
);

// 2. Desktop Links - dynamic menu dropdown button
content = content.replace(
  '<button className="flex items-center gap-1 px-2 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-secondary whitespace-nowrap">',
  '<button className="flex items-center gap-1 px-3 py-2 text-[14px] font-medium text-muted-foreground hover:text-primary transition-colors rounded-md whitespace-nowrap">'
);

// 3. Desktop Links - dynamic menu individual items
content = content.replace(
  'className="px-2 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-secondary whitespace-nowrap">',
  'className="px-3 py-2 text-[14px] font-medium text-muted-foreground hover:text-primary transition-colors rounded-md whitespace-nowrap">'
);

// 4. Desktop Links - active/inactive dynamic items
content = content.replace(
  /className=\{`px-2 py-2 text-sm transition-colors rounded-lg hover:bg-secondary whitespace-nowrap \$\{isActive\(url\) \? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'\}`\}/g,
  'className={`px-3 py-2 text-[14px] font-medium transition-colors whitespace-nowrap ${isActive(url) ? \'text-primary\' : \'text-muted-foreground hover:text-primary\'}`}'
);

// 5. Desktop Links - hardcoded scroll items
content = content.replace(
  'className="px-2 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-secondary whitespace-nowrap">',
  'className="px-3 py-2 text-[14px] font-medium text-muted-foreground hover:text-primary transition-colors whitespace-nowrap">'
);

// 6. Desktop Links - hardcoded links
content = content.replace(
  /className=\{`px-2 py-2 text-sm transition-colors rounded-lg hover:bg-secondary whitespace-nowrap \$\{isActive\(link\.to\) \? 'text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'\}`\}/g,
  'className={`px-3 py-2 text-[14px] font-medium transition-colors whitespace-nowrap ${isActive(link.to) ? \'text-primary\' : \'text-muted-foreground hover:text-primary\'}`}'
);

// 7. Right Actions - Language Toggle
content = content.replace(
  'className="flex items-center gap-1 h-8 px-1.5 sm:px-2.5 rounded-lg bg-secondary hover:bg-secondary/80 transition-colors"',
  'className="flex items-center gap-1.5 h-10 px-3 rounded-full hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"'
);

// 8. Right Actions - Dark Mode
content = content.replace(
  'className="flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-muted-foreground hover:text-foreground transition-colors hover:bg-secondary"',
  'className="flex items-center justify-center w-10 h-10 rounded-full text-muted-foreground hover:text-foreground transition-colors hover:bg-secondary"'
);

// 9. Right Actions - Search Button
content = content.replace(
  'className="flex items-center justify-center w-9 h-9 rounded-lg text-muted-foreground hover:text-foreground transition-colors hover:bg-secondary"',
  'className="flex items-center justify-center w-10 h-10 rounded-full text-muted-foreground hover:text-foreground transition-colors hover:bg-secondary"'
);

// 10. Right Actions - Cart
content = content.replace(
  'className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 text-muted-foreground hover:text-foreground transition-colors"',
  'className="relative flex items-center justify-center w-10 h-10 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"'
);

// 11. Right Actions - Auth buttons (Admin, Account, Login)
content = content.replace(
  'Button size="sm" variant="outline" className="text-xs border-destructive/30 text-destructive hover:bg-destructive/10 h-8 px-2 sm:px-3"',
  'Button size="sm" variant="outline" className="text-[13px] rounded-full border-destructive/30 text-destructive hover:bg-destructive/10 h-10 px-4 font-medium"'
);

content = content.replace(
  /Button size="sm" className="gradient-bg text-primary-foreground border-0 text-xs h-8 w-8 sm:w-auto px-0 sm:px-3"/g,
  'Button size="sm" className="bg-primary hover:bg-primary/90 shadow-sm text-primary-foreground border-0 text-[13px] rounded-full h-10 w-10 sm:w-auto px-0 sm:px-5 font-medium transition-all"'
);

fs.writeFileSync('src/components/layout/Navbar.tsx', content, 'utf8');
console.log('Done replacing');
