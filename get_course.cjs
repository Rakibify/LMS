const fs = require('fs');
const envStr = fs.readFileSync('.env', 'utf8');
const env = {};
envStr.split('\n').forEach(line => {
  const parts = line.split('=');
  if (parts.length >= 2) {
    const key = parts[0].trim();
    const val = parts.slice(1).join('=').trim().replace(/['"\r]/g, '');
    env[key] = val;
  }
});

const url = env.VITE_SUPABASE_URL;
const key = env.VITE_SUPABASE_ANON_KEY;

fetch(`${url}/rest/v1/courses?limit=1`, { headers: { 'apikey': key, 'Authorization': `Bearer ${key}` } })
  .then(res => res.json())
  .then(data => console.log(JSON.stringify(data[0] || data, null, 2)))
  .catch(console.error);
