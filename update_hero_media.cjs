const fs = require('fs');
let content = fs.readFileSync('src/components/home/dark/DarkHeroSection.tsx', 'utf8');

const targetBlock = `<img 
                  src={settings.hero_banner_image || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"} 
                  alt="Featured" 
                  className="w-full h-full object-cover opacity-90 group-hover:scale-110 transition-transform duration-1000 ease-out group-hover:opacity-100"
                />`;

const newBlock = `{settings.hero_media_type === 'video' ? (
                  <video 
                    src={settings.hero_banner_image} 
                    autoPlay 
                    loop 
                    muted 
                    playsInline 
                    className="w-full h-full object-cover opacity-90 group-hover:scale-110 transition-transform duration-1000 ease-out group-hover:opacity-100"
                  />
                ) : (
                  <img 
                    src={settings.hero_banner_image || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"} 
                    alt="Featured" 
                    className="w-full h-full object-cover opacity-90 group-hover:scale-110 transition-transform duration-1000 ease-out group-hover:opacity-100"
                  />
                )}`;

if (content.includes(targetBlock)) {
  content = content.replace(targetBlock, newBlock);
  fs.writeFileSync('src/components/home/dark/DarkHeroSection.tsx', content);
  console.log('Updated DarkHeroSection.tsx');
} else {
  console.log('Target block not found');
}
