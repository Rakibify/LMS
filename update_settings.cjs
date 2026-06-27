const fs = require('fs');
let content = fs.readFileSync('src/hooks/useSiteSettings.ts', 'utf8');

// Update interface
content = content.replace(
  "hero_banner_image: string;",
  "hero_banner_image: string;\n  hero_type?: 'template' | 'custom_html';\n  hero_custom_html_light?: string;\n  hero_custom_html_dark?: string;"
);

// Update defaults
content = content.replace(
  "hero_banner_image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',",
  "hero_banner_image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',\n  hero_type: 'template',\n  hero_custom_html_light: '',\n  hero_custom_html_dark: '',"
);

fs.writeFileSync('src/hooks/useSiteSettings.ts', content);
