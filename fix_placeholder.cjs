const fs = require('fs');
let content = fs.readFileSync('src/pages/Admin.tsx', 'utf8');

content = content.replace(
  'placeholder="<div className=\\"bg-white\\">...</div>"',
  'placeholder={\'<div className="bg-white">...</div>\'}'
);

content = content.replace(
  'placeholder="<div className=\\"bg-black\\">...</div>"',
  'placeholder={\'<div className="bg-black">...</div>\'}'
);

fs.writeFileSync('src/pages/Admin.tsx', content);
