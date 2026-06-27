const fs = require('fs');
const envStr = fs.readFileSync('.env', 'utf8');
const env = {};
envStr.split('\n').forEach(line => {
  const parts = line.split('=');
  if (parts.length >= 2) {
    const key = parts[0].trim();
    const val = parts.slice(1).join('=').trim().replace(/[\r"]/g, '');
    env[key] = val;
  }
});

const url = env.VITE_SUPABASE_URL;
const key = env.VITE_SUPABASE_ANON_KEY;

Promise.all([
  fetch(`${url}/rest/v1/course_modules?select=id`, { headers: { 'apikey': key, 'Authorization': `Bearer ${key}` } }).then(res => res.json().then(data => ({ status: res.status, table: 'course_modules', data }))).catch(e => ({error: e.message})),
  fetch(`${url}/rest/v1/course_lessons?select=id`, { headers: { 'apikey': key, 'Authorization': `Bearer ${key}` } }).then(res => res.json().then(data => ({ status: res.status, table: 'course_lessons', data }))).catch(e => ({error: e.message}))
]).then(results => console.log(JSON.stringify(results, null, 2)))
.catch(console.error);
