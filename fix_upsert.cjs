const fs = require('fs');
let content = fs.readFileSync('src/components/admin/AiChatSettings.tsx', 'utf8');

content = content.replace(
  /.upsert\(\{ key: 'ai_chat_settings', value: formData as any \}\);/g,
  ".upsert({ key: 'ai_chat_settings', value: formData as any }, { onConflict: 'key' });"
);

content = content.replace(
  /.upsert\(\{ key: 'general_settings', value: updatedGenSettings as any \}\);/g,
  ".upsert({ key: 'general_settings', value: updatedGenSettings as any }, { onConflict: 'key' });"
);

content = content.replace(
  /.upsert\(\{ key: 'footer_settings', value: updatedFootSettings as any \}\);/g,
  ".upsert({ key: 'footer_settings', value: updatedFootSettings as any }, { onConflict: 'key' });"
);

fs.writeFileSync('src/components/admin/AiChatSettings.tsx', content);
console.log('Fixed AiChatSettings.tsx');
