const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

const targetBlock = `<div className="space-y-2 sm:col-span-2">
                              <Label className="text-xs text-muted-foreground">ব্যানার ইমেজ URL</Label>
                              <Input value={siteSettings.general_settings?.hero_banner_image || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_banner_image: e.target.value } }))} className="bg-secondary" />
                            </div>`;

const newBlock = `<div className="space-y-2 sm:col-span-2">
                              <Label className="text-xs text-muted-foreground">মিডিয়া টাইপ (Image/Video)</Label>
                              <div className="flex items-center gap-4 mt-1 mb-3">
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input 
                                    type="radio" 
                                    name="hero_media_type" 
                                    checked={(!siteSettings.general_settings?.hero_media_type || siteSettings.general_settings?.hero_media_type === 'image')}
                                    onChange={() => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_media_type: 'image' } }))}
                                    className="w-4 h-4 text-primary"
                                  />
                                  <span className="text-sm">ইমেজ</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                  <input 
                                    type="radio" 
                                    name="hero_media_type" 
                                    checked={siteSettings.general_settings?.hero_media_type === 'video'}
                                    onChange={() => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_media_type: 'video' } }))}
                                    className="w-4 h-4 text-primary"
                                  />
                                  <span className="text-sm">ভিডিও</span>
                                </label>
                              </div>
                              <Label className="text-xs text-muted-foreground">ব্যানার মিডিয়া URL (Image/Video Link)</Label>
                              <Input value={siteSettings.general_settings?.hero_banner_image || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_banner_image: e.target.value } }))} className="bg-secondary" />
                            </div>`;

if (content.includes(targetBlock)) {
  content = content.replace(targetBlock, newBlock);
  fs.writeFileSync('src/pages/Admin.tsx', content);
  console.log('Updated Admin.tsx');
} else {
  console.log('Target block not found');
}
