const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

const targetBlock = `  const saveSetting = async (key: string, value: any) => {
    setSavingSettings(key);
    const { data: existing } = await supabase.from('site_settings').select('id').eq('key', key).maybeSingle();
    let error;
    if (existing) {
      const result = await supabase.from('site_settings').update({ value }).eq('key', key);
      error = result.error;
    } else {
      const result = await supabase.from('site_settings').insert({ key, value });
      error = result.error;
    }
    if (error) toast.error('সেটিং সেভ ব্যর্থ: ' + error.message);
    else toast.success('সেটিং সেভ হয়েছে!');
    setSavingSettings(null);
  };`;

const newBlock = `  const saveSetting = async (key: string, value: any) => {
    setSavingSettings(key);
    const { error } = await supabase.from('site_settings').upsert({ key, value }, { onConflict: 'key' });
    if (error) toast.error('সেটিং সেভ ব্যর্থ: ' + error.message);
    else toast.success('সেটিং সেভ হয়েছে!');
    setSavingSettings(null);
  };`;

if (content.includes(targetBlock)) {
  content = content.replace(targetBlock, newBlock);
  fs.writeFileSync('src/pages/Admin.tsx', content);
  console.log('Fixed Admin.tsx');
} else {
  console.log('Target block not found in Admin.tsx');
}
