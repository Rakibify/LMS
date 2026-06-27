const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

const heroBlock = `{/* Hero Section */}
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">🚀 হিরো সেকশন</h3>
                          <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">ব্যাজ (বাংলা)</Label>
                              <Input value={siteSettings.general_settings?.hero_badge_bn || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_badge_bn: e.target.value } }))} className="bg-secondary border-border/40" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">Badge (English)</Label>
                              <Input value={siteSettings.general_settings?.hero_badge_en || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_badge_en: e.target.value } }))} className="bg-secondary border-border/40" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">শিরোনাম ১ (বাংলা)</Label>
                              <Input value={siteSettings.general_settings?.hero_title1_bn || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_title1_bn: e.target.value } }))} className="bg-secondary border-border/40" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">Title 1 (English)</Label>
                              <Input value={siteSettings.general_settings?.hero_title1_en || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_title1_en: e.target.value } }))} className="bg-secondary border-border/40" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">শিরোনাম ২ (বাংলা)</Label>
                              <Input value={siteSettings.general_settings?.hero_title2_bn || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_title2_bn: e.target.value } }))} className="bg-secondary border-border/40" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">Title 2 (English)</Label>
                              <Input value={siteSettings.general_settings?.hero_title2_en || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_title2_en: e.target.value } }))} className="bg-secondary border-border/40" />
                            </div>
                          </div>
                          <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">সাবটাইটেল (বাংলা)</Label>
                              <Textarea value={siteSettings.general_settings?.hero_subtitle_bn || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_subtitle_bn: e.target.value } }))} className="bg-secondary border-border/40 min-h-[60px]" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">Subtitle (English)</Label>
                              <Textarea value={siteSettings.general_settings?.hero_subtitle_en || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_subtitle_en: e.target.value } }))} className="bg-secondary border-border/40 min-h-[60px]" />
                            </div>
                          </div>
                        </div>`;

if (content.includes(heroBlock)) {
  // 1. Remove from General
  content = content.replace(heroBlock, '');
  
  // 2. Insert into Hero Section tab
  const heroTabTarget = `{settingsTab === 'hero_section' && (
                      <div className="space-y-4">`;
  
  if (content.includes(heroTabTarget)) {
    content = content.replace(heroTabTarget, heroTabTarget + '\\n' + heroBlock);
    fs.writeFileSync('src/pages/Admin.tsx', content);
    console.log('Moved Hero block successfully.');
  } else {
    console.log('Could not find hero_section tab');
  }
} else {
  console.log('Could not find hero block in general');
}
