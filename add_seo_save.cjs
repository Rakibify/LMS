const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

const targetStr = `                              <Input value={siteSettings.seo_settings?.default_title || defaultSeoSettings.default_title} onChange={e => setSiteSettings(s => ({ ...s, seo_settings: { ...defaultSeoSettings, ...s.seo_settings, default_title: e.target.value } }))} />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}`;

const replaceStr = `                              <Input value={siteSettings.seo_settings?.default_title || defaultSeoSettings.default_title} onChange={e => setSiteSettings(s => ({ ...s, seo_settings: { ...defaultSeoSettings, ...s.seo_settings, default_title: e.target.value } }))} />
                            </div>
                          </div>
                        </div>
                        <div className="flex justify-end pt-4">
                          <Button onClick={() => { saveSetting('seo_settings', siteSettings.seo_settings); invalidateSeoSettingsAndNotify(); }} disabled={savingSettings === 'seo_settings'} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 h-8">
                            {savingSettings === 'seo_settings' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} সেটিংস সেভ করুন
                          </Button>
                        </div>
                      </div>
                    )}`;

if (content.includes(targetStr)) {
  content = content.replace(targetStr, replaceStr);
  fs.writeFileSync('src/pages/Admin.tsx', content);
  console.log('Successfully added Save button for SEO settings');
} else {
  console.log('Target string not found');
}
