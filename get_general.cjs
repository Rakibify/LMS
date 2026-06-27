const fs = require('fs');
const lines = fs.readFileSync('src/pages/Admin.tsx', 'utf8').split('\n');
const start = lines.findIndex(l => l.indexOf("settingsTab === 'general'") !== -1);
let end = start;
let braces = 0;
for(let i=start; i<lines.length; i++) {
  braces += (lines[i].match(/\{/g) || []).length;
  braces -= (lines[i].match(/\}/g) || []).length;
  if (braces === 0 && i > start) {
    end = i;
    break;
  }
}
console.log(lines.slice(start, end + 1).join('\n'));
