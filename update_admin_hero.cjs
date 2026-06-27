const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

const targetBlock = `<div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">
                            <Code className="w-4 h-4 text-primary" /> Custom HTML (ঐচ্ছিক)
                          </h3>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">আপনি চাইলে পুরো হিরো সেকশনটি নিজের ইচ্ছেমতো HTML দিয়ে তৈরি করতে পারেন। এখানে HTML কোড দিলে ডিফল্ট হিরো সেকশনের পরিবর্তে এটি শো করবে।</Label>
                            <textarea 
                              value={siteSettings.general_settings?.hero_custom_html || ''} 
                              onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_custom_html: e.target.value } }))} 
                              className="w-full h-48 bg-secondary border border-border/40 p-3 rounded-md text-sm font-mono text-foreground" 
                              placeholder="<div>আপনার কাস্টম হিরো সেকশন HTML...</div>" 
                            />
                          </div>
                        </div>`;

const newBlock = `<div className="rounded-xl bg-card border border-border/30 p-5 space-y-6">
                          <div>
                            <h3 className="font-semibold text-foreground flex items-center gap-2 mb-2">
                              <LayoutDashboard className="w-4 h-4 text-primary" /> হিরো সেকশন ডিজাইন ধরন
                            </h3>
                            <div className="flex items-center gap-4 mt-3">
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input 
                                  type="radio" 
                                  name="hero_type" 
                                  checked={(!siteSettings.general_settings?.hero_type || siteSettings.general_settings?.hero_type === 'template')}
                                  onChange={() => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_type: 'template' } }))}
                                  className="w-4 h-4 text-primary"
                                />
                                <span className="text-sm font-medium">প্রিমিয়াম টেমপ্লেট</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer">
                                <input 
                                  type="radio" 
                                  name="hero_type" 
                                  checked={siteSettings.general_settings?.hero_type === 'custom_html'}
                                  onChange={() => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_type: 'custom_html' } }))}
                                  className="w-4 h-4 text-primary"
                                />
                                <span className="text-sm font-medium">কাস্টম HTML</span>
                              </label>
                            </div>
                          </div>

                          {siteSettings.general_settings?.hero_type === 'custom_html' && (
                            <div className="space-y-4 pt-4 border-t border-border/50">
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
                                    placeholder="<div className=\\"bg-white\\">...</div>" 
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs">Dark Theme HTML (ঐচ্ছিক)</Label>
                                  <textarea 
                                    value={siteSettings.general_settings?.hero_custom_html_dark || ''} 
                                    onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_custom_html_dark: e.target.value } }))} 
                                    className="w-full h-48 bg-secondary border border-border/40 p-3 rounded-md text-sm font-mono text-foreground" 
                                    placeholder="<div className=\\"bg-black\\">...</div>" 
                                  />
                                </div>
                              </div>
                              <p className="text-xs text-muted-foreground">আপনি চাইলে শুধুমাত্র Light Theme এ কোড দিতে পারেন। যদি Dark Theme ফাঁকা থাকে, তবে ডার্ক মোডেও Light Theme এর কোডটি ব্যবহৃত হবে।</p>
                            </div>
                          )}
                        </div>`;

if (content.includes(targetBlock)) {
  content = content.replace(targetBlock, newBlock);
  fs.writeFileSync('src/pages/Admin.tsx', content);
  console.log('Success');
} else {
  console.log('Failed to find block');
}
