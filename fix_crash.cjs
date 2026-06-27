const fs = require('fs');

const filesToFix = [
  'src/components/home/dark/DarkHeroSection.tsx',
  'src/components/home/dark/DarkCourseGrid.tsx',
  'src/components/home/dark/DarkDigitalProductsGrid.tsx',
  'src/components/home/dark/DarkBooksGrid.tsx',
  'src/components/home/dark/CourseCardDark.tsx',
  'src/components/home/dark/DarkProductCard.tsx'
];

for (const file of filesToFix) {
  let content = fs.readFileSync(file, 'utf8');

  // Add import if missing
  if (!content.includes('useLanguage')) {
    content = content.replace(
      "import { Link } from 'react-router-dom';",
      "import { Link } from 'react-router-dom';\nimport { useLanguage } from '@/contexts/LanguageContext';"
    );
  } else if (!content.includes("import { useLanguage }")) {
      // It might be using `useLanguage` without importing it, or we already added it.
      // Wait, let's just make sure it's at the top if it's missing the import
      content = "import { useLanguage } from '@/contexts/LanguageContext';\n" + content;
  }

  // Add the hook inside the component
  if (!content.includes('const { lang')) {
    // Find the export default function line
    const funcRegex = /(export default function [a-zA-Z0-9_]+\([^)]*\)\s*\{)/;
    if (funcRegex.test(content)) {
      content = content.replace(
        funcRegex,
        "$1\n  const { lang, formatPrice } = useLanguage();"
      );
    }
  }

  fs.writeFileSync(file, content, 'utf8');
}

console.log('Crash fix completed');
