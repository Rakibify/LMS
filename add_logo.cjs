const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

const targetStrGen = `{settingsTab === 'general' && (
                      <div className="space-y-6">`;

const replaceStrGen = `{settingsTab === 'general' && (
                      <div className="space-y-6">
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">🎨 লোগো ও ব্র্যান্ড</h3>
                          <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">সাইট লোগো</Label>
                              <ImageUpload value={siteSettings.general_settings?.logo_url || ''} onChange={url => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, logo_url: url } }))} folder="logo" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">লোগো সাইজ (px): {siteSettings.general_settings?.logo_size || 36}</Label>
                              <input type="range" min="24" max="64" value={siteSettings.general_settings?.logo_size || 36} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, logo_size: Number(e.target.value) } }))} className="w-full accent-primary" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">ব্র্যান্ড নাম</Label>
                              <Input value={siteSettings.general_settings?.brand_name || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, brand_name: e.target.value } }))} className="bg-secondary border-border/40" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">ব্র্যান্ড নাম সাইজ (px): {siteSettings.general_settings?.brand_name_size || 20}</Label>
                              <input type="range" min="16" max="40" value={siteSettings.general_settings?.brand_name_size || 20} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, brand_name_size: Number(e.target.value) } }))} className="w-full accent-primary" />
                            </div>
                          </div>
                        </div>`;

if (content.includes(targetStrGen)) {
  content = content.replace(targetStrGen, replaceStrGen);
  fs.writeFileSync('src/pages/Admin.tsx', content);
  console.log('Successfully restored logo and brand to general tab');
} else {
  console.log('Target string for general not found');
}
