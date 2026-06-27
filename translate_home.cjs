const fs = require('fs');

// 1. Index.tsx
let index = fs.readFileSync('src/pages/Index.tsx', 'utf8');
if (!index.includes('useLanguage')) {
  index = index.replace("import { useProducts } from '@/hooks/useProducts';", "import { useProducts } from '@/hooks/useProducts';\nimport { useLanguage } from '@/contexts/LanguageContext';");
  index = index.replace("const Index = () => {", "const Index = () => {\n  const { lang } = useLanguage();");
  index = index.replace('title="শীর্ষ জনপ্রিয় কোর্স"', 'title={lang === "bn" ? "শীর্ষ জনপ্রিয় কোর্স" : "Top Popular Courses"}');
  index = index.replace('title="আমাদের সকল কোর্স"', 'title={lang === "bn" ? "আমাদের সকল কোর্স" : "All Courses"}');
  fs.writeFileSync('src/pages/Index.tsx', index, 'utf8');
}

// 2. DarkCourseGrid.tsx
let dcg = fs.readFileSync('src/components/home/dark/DarkCourseGrid.tsx', 'utf8');
if (!dcg.includes('useLanguage')) {
  dcg = dcg.replace("import { Link } from 'react-router-dom';", "import { Link } from 'react-router-dom';\nimport { useLanguage } from '@/contexts/LanguageContext';");
  dcg = dcg.replace("const DarkCourseGrid = ({", "const DarkCourseGrid = ({\n  const { lang } = useLanguage();");
  // Wait, the function definition is `const DarkCourseGrid = ({ title, courses, columns = 3, viewAllLink }: CourseGridProps) => {`
  dcg = dcg.replace(/const DarkCourseGrid = \(\{([\s\S]*?)\}: CourseGridProps\) => \{/, "const DarkCourseGrid = ({$1}: CourseGridProps) => {\n  const { lang } = useLanguage();");
  dcg = dcg.replace(/>\s*সব দেখুন\s*</g, ">{lang === 'bn' ? 'সব দেখুন' : 'View All'} <");
  dcg = dcg.replace(/>কোন কোর্স পাওয়া যায়নি।</g, ">{lang === 'bn' ? 'কোন কোর্স পাওয়া যায়নি।' : 'No courses found.'}<");
  fs.writeFileSync('src/components/home/dark/DarkCourseGrid.tsx', dcg, 'utf8');
}

// 3. DarkDigitalProductsGrid.tsx
let ddpg = fs.readFileSync('src/components/home/dark/DarkDigitalProductsGrid.tsx', 'utf8');
if (!ddpg.includes('useLanguage')) {
  ddpg = ddpg.replace("import { Link } from 'react-router-dom';", "import { Link } from 'react-router-dom';\nimport { useLanguage } from '@/contexts/LanguageContext';");
  ddpg = ddpg.replace(/const DarkDigitalProductsGrid = \(\{ products \}: \{ products: any\[\] \}\) => \{/, "const DarkDigitalProductsGrid = ({ products }: { products: any[] }) => {\n  const { lang } = useLanguage();");
  ddpg = ddpg.replace(/>\s*ডিজিটাল প্রোডাক্টস\s*</g, ">{lang === 'bn' ? 'ডিজিটাল প্রোডাক্টস' : 'Digital Products'}<");
  ddpg = ddpg.replace(/>\s*ক্যারিয়ার ও ব্যবসার জন্য প্রয়োজনীয় ডিজিটাল টুলস\s*</g, ">{lang === 'bn' ? 'ক্যারিয়ার ও ব্যবসার জন্য প্রয়োজনীয় ডিজিটাল টুলস' : 'Essential digital tools for career and business'}<");
  ddpg = ddpg.replace(/>\s*সব দেখুন\s*</g, ">{lang === 'bn' ? 'সব দেখুন' : 'View All'} <");
  fs.writeFileSync('src/components/home/dark/DarkDigitalProductsGrid.tsx', ddpg, 'utf8');
}

// 4. CourseCardDark.tsx
let ccd = fs.readFileSync('src/components/home/dark/CourseCardDark.tsx', 'utf8');
if (!ccd.includes('useLanguage')) {
  ccd = ccd.replace("import { Link } from 'react-router-dom';", "import { Link } from 'react-router-dom';\nimport { useLanguage } from '@/contexts/LanguageContext';");
  ccd = ccd.replace(/const CourseCardDark = \(\{ course \}: \{ course: any \}\) => \{/, "const CourseCardDark = ({ course }: { course: any }) => {\n  const { formatPrice } = useLanguage();");
  ccd = ccd.replace(/৳\{course\.price\}/g, "{formatPrice(course.price)}");
  ccd = ccd.replace(/৳\{course\.original_price\}/g, "{formatPrice(course.original_price)}");
  fs.writeFileSync('src/components/home/dark/CourseCardDark.tsx', ccd, 'utf8');
}

// 5. DarkProductCard.tsx
let dpc = fs.readFileSync('src/components/home/dark/DarkProductCard.tsx', 'utf8');
if (!dpc.includes('useLanguage')) {
  dpc = dpc.replace("import { Link } from 'react-router-dom';", "import { Link } from 'react-router-dom';\nimport { useLanguage } from '@/contexts/LanguageContext';");
  dpc = dpc.replace(/const DarkProductCard = \(\{ product \}: \{ product: any \}\) => \{/, "const DarkProductCard = ({ product }: { product: any }) => {\n  const { formatPrice, lang } = useLanguage();");
  dpc = dpc.replace(/৳\{product\.price\}/g, "{formatPrice(product.price)}");
  dpc = dpc.replace(/৳\{product\.original_price\}/g, "{formatPrice(product.original_price)}");
  fs.writeFileSync('src/components/home/dark/DarkProductCard.tsx', dpc, 'utf8');
}

console.log('Script ran completely');
