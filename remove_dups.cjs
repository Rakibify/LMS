const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

// Remove WhatsApp block
const waBlockStart = '                        {/* WhatsApp Number */}';
const waBlockEnd = '                        {/* Sale Booster Toggle */}';
if (content.includes(waBlockStart) && content.includes(waBlockEnd)) {
  const startIdx = content.indexOf(waBlockStart);
  const endIdx = content.indexOf(waBlockEnd);
  content = content.substring(0, startIdx) + content.substring(endIdx);
}

// Remove Email block in Footer Contact Info
const emailBlock = `<div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">ইমেইল</Label>
                              <Input value={siteSettings.footer_settings?.contact_email || defaultFooterSettings.contact_email} onChange={e => setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, contact_email: e.target.value } }))} className="bg-secondary border-border/40" placeholder="support@example.com" />
                            </div>`;

if (content.includes(emailBlock)) {
  content = content.replace(emailBlock, '');
}

fs.writeFileSync('src/pages/Admin.tsx', content);
console.log('Removed duplicate WhatsApp and Email fields');
