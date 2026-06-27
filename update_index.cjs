const fs = require('fs');
let content = fs.readFileSync('src/pages/Index.tsx', 'utf8');

const targetBlock = `        {settings?.hero_custom_html ? (
          <div dangerouslySetInnerHTML={{ __html: settings.hero_custom_html }} />
        ) : (
          <DarkHeroSection />
        )}`;

const newBlock = `        {(() => {
          const isDark = typeof window !== 'undefined' && document.documentElement.classList.contains('dark');
          const customHtmlLight = settings?.general_settings?.hero_custom_html_light || settings?.hero_custom_html || '';
          const customHtmlDark = settings?.general_settings?.hero_custom_html_dark || customHtmlLight;
          const customHtml = isDark ? customHtmlDark : customHtmlLight;
          
          if (settings?.general_settings?.hero_type === 'custom_html' && customHtml) {
            return <div dangerouslySetInnerHTML={{ __html: customHtml }} />;
          }
          
          if (settings?.hero_custom_html && !settings?.general_settings?.hero_type) {
            // Backward compatibility
            return <div dangerouslySetInnerHTML={{ __html: settings.hero_custom_html }} />;
          }
          
          return <DarkHeroSection />;
        })()}`;

if (content.includes(targetBlock)) {
  content = content.replace(targetBlock, newBlock);
  fs.writeFileSync('src/pages/Index.tsx', content);
  console.log('Index.tsx updated');
} else {
  console.log('Block not found');
}
