const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

// Normalize line endings
content = content.replace(/\r\n/g, '\n');

const target = `                        <div className="flex justify-end pt-4">
                            </div>
                          </div>
                        </div>

                        {/* Per-Page SEO */}`;

const replacement = `                        <div className="flex justify-end pt-4">
                          <Button onClick={() => saveSetting('general_settings', siteSettings.general_settings)} disabled={savingSettings === 'general_settings'} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
                            {savingSettings === 'general_settings' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save
                          </Button>
                        </div>
                      </div>
                    )}
                    {settingsTab === 'seo' && (
                      <div className="space-y-6">
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">Google Search Console Code</Label>
                              <Input value={siteSettings.seo_settings?.google_verification || ''} onChange={e => setSiteSettings(s => ({ ...s, seo_settings: { ...defaultSeoSettings, ...s.seo_settings, google_verification: e.target.value } }))} className="bg-secondary border-border/40" placeholder="google-site-verification code" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">Bing Webmaster Code</Label>
                              <Input value={siteSettings.seo_settings?.bing_verification || ''} onChange={e => setSiteSettings(s => ({ ...s, seo_settings: { ...defaultSeoSettings, ...s.seo_settings, bing_verification: e.target.value } }))} className="bg-secondary border-border/40" placeholder="msvalidate.01 code" />
                            </div>
                          </div>
                        </div>

                        {/* Per-Page SEO */}`;

if (content.includes(target)) {
  fs.writeFileSync('src/pages/Admin.tsx', content.replace(target, replacement), 'utf8');
  console.log('Replaced successfully');
} else {
  console.log('Target not found');
}
