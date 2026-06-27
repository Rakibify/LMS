const fs = require('fs');
let content = fs.readFileSync('src/hooks/useSiteSettings.ts', 'utf8');

if (!content.includes("hero_media_type?: 'image' | 'video';")) {
  content = content.replace(
    "hero_banner_image: string;",
    "hero_banner_image: string;\n  hero_media_type?: 'image' | 'video';"
  );
  
  content = content.replace(
    "hero_banner_image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',",
    "hero_banner_image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',\n  hero_media_type: 'image',"
  );

  fs.writeFileSync('src/hooks/useSiteSettings.ts', content);
  console.log('Updated useSiteSettings.ts');
}
