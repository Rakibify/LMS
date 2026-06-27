const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

const targetStrSeo = `                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">ডিফল্ট টাইটেল</Label>
                              <Input value={siteSettings.seo_settings?.default_title || defaultSeoSettings.default_title} onChange={e => setSiteSettings(s => ({ ...s, seo_settings: { ...defaultSeoSettings, ...s.seo_settings, default_title: e.target.value } }))} />
                            </div>`;

const replaceStrSeo = `                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">ওয়েবসাইটের টাইটেল (Title)</Label>
                              <Input value={siteSettings.seo_settings?.default_title || defaultSeoSettings.default_title} onChange={e => setSiteSettings(s => ({ ...s, seo_settings: { ...defaultSeoSettings, ...s.seo_settings, default_title: e.target.value } }))} />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">ওয়েবসাইটের ফেভিকন (Favicon)</Label>
                              <ImageUpload value={siteSettings.seo_settings?.favicon_url || defaultSeoSettings.favicon_url} onChange={url => setSiteSettings(s => ({ ...s, seo_settings: { ...defaultSeoSettings, ...s.seo_settings, favicon_url: url } }))} folder="logo" />
                            </div>`;

if (content.includes(targetStrSeo)) {
  content = content.replace(targetStrSeo, replaceStrSeo);
  fs.writeFileSync('src/pages/Admin.tsx', content);
  console.log('Successfully added title and favicon fields to SEO tab');
} else {
  console.log('Target string for SEO not found');
}
