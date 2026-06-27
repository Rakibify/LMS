const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

const targetStr = "{settingsTab === 'payment' && (";
const newTabs = `                    {/* ===== HOME PRODUCTS SELECTOR ===== */}
                    {settingsTab === 'home_products' && (
                      <div className="space-y-6">
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">
                            <LayoutDashboard className="w-4 h-4 text-primary" /> হোম প্রোডাক্টস (Home Products)
                          </h3>
                          <p className="text-xs text-muted-foreground mb-4">হোম পেইজে যে প্রোডাক্টগুলো দেখাতে চান সেগুলো সিলেক্ট করুন।</p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
                            {products.filter(p => p.is_active).map(p => {
                              const selected = (siteSettings.home_products || []).includes(p.id);
                              return (
                                <div key={p.id} className={\`p-3 rounded-xl border-2 cursor-pointer transition-all \${selected ? 'border-primary bg-primary/10' : 'border-border/40 hover:border-primary/50'}\`}
                                  onClick={() => {
                                    const current = siteSettings.home_products || [];
                                    const updated = selected ? current.filter((id) => id !== p.id) : [...current, p.id];
                                    setSiteSettings(s => ({ ...s, home_products: updated }));
                                  }}
                                >
                                  <div className="w-full aspect-square bg-background rounded-lg mb-2 overflow-hidden">
                                    {p.image_url ? <img src={p.image_url} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No Image</div>}
                                  </div>
                                  <p className="text-xs font-medium line-clamp-2 leading-tight">{p.name}</p>
                                  <div className="flex justify-between items-center mt-2">
                                    <span className="text-xs font-bold text-primary">৳{p.price}</span>
                                    <input type="checkbox" checked={selected} readOnly className="rounded border-border/50 text-primary focus:ring-primary w-4 h-4" />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          <div className="flex justify-between items-center bg-background p-4 rounded-xl border border-border/40">
                            <span className="text-sm font-medium">
                              {(siteSettings.home_products || []).length}টি প্রোডাক্ট সিলেক্ট করা হয়েছে
                            </span>
                            <Button onClick={() => saveSetting('home_products', siteSettings.home_products || [])} disabled={savingSettings === 'home_products'} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                              {savingSettings === 'home_products' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সেভ করুন
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ===== HOME COURSES SELECTOR ===== */}
                    {settingsTab === 'home_courses' && (
                      <div className="space-y-6">
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">
                            <LayoutDashboard className="w-4 h-4 text-primary" /> হোম কোর্সেস (Home Courses)
                          </h3>
                          <p className="text-xs text-muted-foreground mb-4">হোম পেইজে যে কোর্সগুলো দেখাতে চান সেগুলো সিলেক্ট করুন।</p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
                            {courses.filter(c => c.is_active).map(c => {
                              const selected = (siteSettings.home_courses || []).includes(c.id);
                              return (
                                <div key={c.id} className={\`p-3 rounded-xl border-2 cursor-pointer transition-all \${selected ? 'border-primary bg-primary/10' : 'border-border/40 hover:border-primary/50'}\`}
                                  onClick={() => {
                                    const current = siteSettings.home_courses || [];
                                    const updated = selected ? current.filter((id) => id !== c.id) : [...current, c.id];
                                    setSiteSettings(s => ({ ...s, home_courses: updated }));
                                  }}
                                >
                                  <div className="w-full aspect-[4/3] bg-background rounded-lg mb-2 overflow-hidden">
                                    {c.thumbnail_url ? <img src={c.thumbnail_url} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No Image</div>}
                                  </div>
                                  <p className="text-xs font-medium line-clamp-2 leading-tight">{c.title_en}</p>
                                  <div className="flex justify-between items-center mt-2">
                                    <span className="text-xs font-bold text-primary">৳{c.price}</span>
                                    <input type="checkbox" checked={selected} readOnly className="rounded border-border/50 text-primary focus:ring-primary w-4 h-4" />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          <div className="flex justify-between items-center bg-background p-4 rounded-xl border border-border/40">
                            <span className="text-sm font-medium">
                              {(siteSettings.home_courses || []).length}টি কোর্স সিলেক্ট করা হয়েছে
                            </span>
                            <Button onClick={() => saveSetting('home_courses', siteSettings.home_courses || [])} disabled={savingSettings === 'home_courses'} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                              {savingSettings === 'home_courses' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সেভ করুন
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    `;

if (content.includes(targetStr)) {
  content = content.replace(targetStr, newTabs + targetStr);
  fs.writeFileSync('src/pages/Admin.tsx', content);
  console.log('Successfully restored home_products and home_courses');
} else {
  console.log('Target string not found');
}
