const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

// Use regex to replace the entire hero_section block
// It starts at {settingsTab === 'hero_section' && (
// and ends right before {settingsTab === 'payment' && (

const startIndex = content.indexOf("{settingsTab === 'hero_section' && (");
const endIndex = content.indexOf("{settingsTab === 'payment' && (");

if (startIndex !== -1 && endIndex !== -1) {
  const newHeroBlock = `{settingsTab === 'hero_section' && (
                      <div className="space-y-6">
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">
                            <LayoutDashboard className="w-4 h-4 text-primary" /> হিরো সেকশন স্টাইল (ডিজাইন)
                          </h3>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">ডিজাইন ধরন (Theme Type)</Label>
                            <select
                              value={siteSettings.general_settings?.hero_type || 'template'}
                              onChange={(e) => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_type: e.target.value as any } }))}
                              className="w-full bg-secondary border border-border/40 text-sm rounded-md px-3 py-2"
                            >
                              <option value="template">ডিফল্ট টেমপ্লেট (টেক্সট ও বাটন)</option>
                              <option value="custom_html">কাস্টম HTML (অ্যাডভান্সড)</option>
                            </select>
                            <p className="text-xs text-muted-foreground mt-1">
                              "কাস্টম HTML" সিলেক্ট করলে আপনি নিজের ইচ্ছামতো কোড বসিয়ে ডিজাইন করতে পারবেন।
                            </p>
                          </div>
                        </div>

                        {siteSettings.general_settings?.hero_type === 'custom_html' && (
                          <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                            <h3 className="font-semibold text-foreground flex items-center gap-2">
                              <Code className="w-4 h-4 text-primary" /> কাস্টম HTML কোড
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label className="text-xs">Light Theme HTML</Label>
                                <textarea 
                                  value={siteSettings.general_settings?.hero_custom_html_light || siteSettings.general_settings?.hero_custom_html || ''} 
                                  onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_custom_html_light: e.target.value } }))} 
                                  className="w-full h-48 bg-secondary border border-border/40 p-3 rounded-md text-sm font-mono text-foreground" 
                                  placeholder={'<div className="bg-white">...</div>'} 
                                />
                              </div>
                              <div className="space-y-2">
                                <Label className="text-xs">Dark Theme HTML (ঐচ্ছিক)</Label>
                                <textarea 
                                  value={siteSettings.general_settings?.hero_custom_html_dark || ''} 
                                  onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_custom_html_dark: e.target.value } }))} 
                                  className="w-full h-48 bg-secondary border border-border/40 p-3 rounded-md text-sm font-mono text-foreground" 
                                  placeholder={'<div className="bg-black">...</div>'} 
                                />
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground">আপনি চাইলে শুধুমাত্র Light Theme এ কোড দিতে পারেন। যদি Dark Theme ফাঁকা থাকে, তবে ডার্ক মোডেও Light Theme এর কোডটি ব্যবহৃত হবে।</p>
                          </div>
                        )}

                        {(!siteSettings.general_settings?.hero_type || siteSettings.general_settings?.hero_type === 'template') && (
                          <>
                            <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                              <h3 className="font-semibold text-foreground flex items-center gap-2">
                                <LayoutDashboard className="w-4 h-4 text-primary" /> হিরো সেকশন টেক্সট (বাংলা)
                              </h3>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">ব্যাজ (Badge)</Label>
                                  <Input value={siteSettings.general_settings?.hero_badge_bn || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_badge_bn: e.target.value } }))} className="bg-secondary" placeholder="উদা: New Course Released" />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">টাইটেল (প্রথম অংশ)</Label>
                                  <Input value={siteSettings.general_settings?.hero_title1_bn || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_title1_bn: e.target.value } }))} className="bg-secondary" placeholder="উদা: ক্যারিয়ার গড়তে" />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">টাইটেল (গ্রেডিয়েন্ট/দ্বিতীয় অংশ)</Label>
                                  <Input value={siteSettings.general_settings?.hero_title2_bn || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_title2_bn: e.target.value } }))} className="bg-secondary" placeholder="উদা: সঠিক গাইডলাইন" />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">সাবটাইটেল</Label>
                                  <Textarea value={siteSettings.general_settings?.hero_subtitle_bn || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_subtitle_bn: e.target.value } }))} className="bg-secondary min-h-[40px]" />
                                </div>
                              </div>
                            </div>

                            <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                              <h3 className="font-semibold text-foreground flex items-center gap-2">
                                <LayoutDashboard className="w-4 h-4 text-primary" /> হিরো সেকশন টেক্সট (English)
                              </h3>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">Badge</Label>
                                  <Input value={siteSettings.general_settings?.hero_badge_en || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_badge_en: e.target.value } }))} className="bg-secondary" />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">Title (Part 1)</Label>
                                  <Input value={siteSettings.general_settings?.hero_title1_en || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_title1_en: e.target.value } }))} className="bg-secondary" />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">Title (Gradient/Part 2)</Label>
                                  <Input value={siteSettings.general_settings?.hero_title2_en || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_title2_en: e.target.value } }))} className="bg-secondary" />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">Subtitle</Label>
                                  <Textarea value={siteSettings.general_settings?.hero_subtitle_en || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_subtitle_en: e.target.value } }))} className="bg-secondary min-h-[40px]" />
                                </div>
                              </div>
                            </div>

                            <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                              <h3 className="font-semibold text-foreground">বাটন লিঙ্ক</h3>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">"Explore / সব কোর্স দেখুন" বাটন লিঙ্ক</Label>
                                  <Input value={siteSettings.general_settings?.hero_explore_link || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_explore_link: e.target.value } }))} className="bg-secondary" />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">"Video / কিভাবে শিখবেন" বাটন লিঙ্ক</Label>
                                  <Input value={siteSettings.general_settings?.hero_video_link || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_video_link: e.target.value } }))} className="bg-secondary" />
                                </div>
                              </div>
                            </div>

                            <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                              <h3 className="font-semibold text-foreground">স্ট্যাটস (৪ টি)</h3>
                              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                {[1, 2, 3, 4].map(i => (
                                  <div key={i} className="space-y-2 p-3 bg-secondary/30 rounded-lg">
                                    <Input value={(siteSettings.general_settings as any)?.[`hero_stat\${i}_value`] || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, [\`hero_stat\${i}_value\`]: e.target.value } }))} className="bg-secondary font-bold text-center" placeholder="Value (e.g. 10k+)" />
                                    <Input value={(siteSettings.general_settings as any)?.[`hero_stat\${i}_label`] || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, [\`hero_stat\${i}_label\`]: e.target.value } }))} className="bg-secondary text-sm text-center" placeholder="Label" />
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                              <h3 className="font-semibold text-foreground">ডানপাশের ব্যানার / মিডিয়া</h3>
                              <div className="grid grid-cols-1 gap-4">
                                <div className="space-y-2">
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
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">মিডিয়া URL (ইমেজ অথবা ভিডিও এর লিংক)</Label>
                                  <Input value={siteSettings.general_settings?.hero_banner_image || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_banner_image: e.target.value } }))} className="bg-secondary" placeholder="https://..." />
                                </div>
                              </div>
                            </div>
                          </>
                        )}

                        {/* Save Button */}
                        <div className="flex justify-end pt-4 border-t border-border/30 mt-8">
                          <Button onClick={() => saveSetting('general_settings', siteSettings.general_settings)} disabled={savingSettings === 'general_settings'} className="bg-primary text-primary-foreground gap-1.5 h-8">
                            {savingSettings === 'general_settings' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} সেটিংস সেভ করুন
                          </Button>
                        </div>
                      </div>
                    )}

                    `;

  const newContent = content.substring(0, startIndex) + newHeroBlock + content.substring(endIndex);
  fs.writeFileSync('src/pages/Admin.tsx', newContent);
  console.log('Successfully refactored hero_section tab');
} else {
  console.log('Could not find start or end index');
}
