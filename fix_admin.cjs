const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

// 1. Add ai_chat to tabs array
const tabsSearch = "{ id: 'about_page' as const, icon: Globe, label: 'About পেজ' },";
if (content.includes(tabsSearch) && !content.includes("{ id: 'ai_chat' as const")) {
  content = content.replace(tabsSearch, tabsSearch + '\n                    { id: \'ai_chat\' as const, icon: MessageCircle, label: \'AI Chat\' },');
}

// 2. Add <AiChatSettings /> component rendering
const compSearch = "<AboutPageSettings\n                        siteSettings={siteSettings}\n                        saveSetting={saveSetting}\n                        savingSettings={savingSettings}\n                      />\n                    )}";
if (content.includes(compSearch) && !content.includes('<AiChatSettings />')) {
  content = content.replace(compSearch, compSearch + '\n\n                    {/* ===== AI CHAT PAGE ===== */}\n                    {settingsTab === \'ai_chat\' && (\n                      <AiChatSettings />\n                    )}');
}

fs.writeFileSync('src/pages/Admin.tsx', content);
console.log('Admin.tsx updated');
