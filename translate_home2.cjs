const fs = require('fs');

// 1. DarkHeroSection.tsx
let dhs = fs.readFileSync('src/components/home/dark/DarkHeroSection.tsx', 'utf8');
if (!dhs.includes('useLanguage')) {
  dhs = dhs.replace("import { PlayCircle, ArrowRight, Star } from 'lucide-react';", "import { PlayCircle, ArrowRight, Star } from 'lucide-react';\nimport { useLanguage } from '@/contexts/LanguageContext';");
  dhs = dhs.replace("const DarkHeroSection = () => {", "const DarkHeroSection = () => {\n  const { lang, formatPrice } = useLanguage();");
  
  dhs = dhs.replace(
    `ক্যারিয়ার গড়তে <br />
              সঠিক গাইডলাইন
              <br /> নিন আজই!`,
    `{lang === 'bn' ? <>ক্যারিয়ার গড়তে <br />সঠিক গাইডলাইন<br /> নিন আজই!</> : <>Build Your Career <br />With the Right <br />Guidelines Today!</>}`
  );
  
  dhs = dhs.replace(
    'আমাদের প্রিমিয়াম কোর্সগুলোর মাধ্যমে নিজেকে তৈরি করুন ভবিষ্যতের জন্য। প্র্যাকটিক্যাল প্রজেক্ট আর এক্সপার্ট মেন্টরদের সাথে শিখুন।',
    '{lang === \'bn\' ? \'আমাদের প্রিমিয়াম কোর্সগুলোর মাধ্যমে নিজেকে তৈরি করুন ভবিষ্যতের জন্য। প্র্যাকটিক্যাল প্রজেক্ট আর এক্সপার্ট মেন্টরদের সাথে শিখুন।\' : \'Prepare yourself for the future with our premium courses. Learn with practical projects and expert mentors.\'}'
  );
  
  dhs = dhs.replace('>সব কোর্স দেখুন <', '>{lang === \'bn\' ? \'সব কোর্স দেখুন\' : \'View All Courses\'} <');
  dhs = dhs.replace(/>\s*কিভাবে শিখবেন\?\s*</, ">{lang === 'bn' ? 'কিভাবে শিখবেন?' : 'How to learn?'}<");
  
  dhs = dhs.replace(/>শিক্ষার্থী</g, ">{lang === 'bn' ? 'শিক্ষার্থী' : 'Students'}<");
  dhs = dhs.replace(/>গড় রেটিং</g, ">{lang === 'bn' ? 'গড় রেটিং' : 'Avg Rating'}<");
  dhs = dhs.replace(/>কোর্স</g, ">{lang === 'bn' ? 'কোর্স' : 'Courses'}<");
  dhs = dhs.replace(/>জনপ্রিয় কোর্স</g, ">{lang === 'bn' ? 'জনপ্রিয় কোর্স' : 'Popular Course'}<");
  
  dhs = dhs.replace(
    'ফুল স্ট্যাক ওয়েব ডেভেলপমেন্ট',
    '{lang === \'bn\' ? \'ফুল স্ট্যাক ওয়েব ডেভেলপমেন্ট\' : \'Full Stack Web Development\'}'
  );
  
  dhs = dhs.replace(
    'শূন্য থেকে শুরু করে প্রফেশনাল ডেভেলপার হওয়ার সম্পূর্ণ গাইডলাইন।',
    '{lang === \'bn\' ? \'শূন্য থেকে শুরু করে প্রফেশনাল ডেভেলপার হওয়ার সম্পূর্ণ গাইডলাইন।\' : \'Complete guideline to become a professional developer from scratch.\'}'
  );
  
  dhs = dhs.replace(/>৳৪৫০০</, '>{formatPrice(4500)}<');
  dhs = dhs.replace(/>বিস্তারিত</, '>{lang === \'bn\' ? \'বিস্তারিত\' : \'Details\'}<');
  dhs = dhs.replace(/>১০০% স্যাটিসফ্যাকশন</, '>{lang === \'bn\' ? \'১০০% স্যাটিসফ্যাকশন\' : \'100% Satisfaction\'}<');
  dhs = dhs.replace(/>মানিব্যাক গ্যারান্টি</, '>{lang === \'bn\' ? \'মানিব্যাক গ্যারান্টি\' : \'Moneyback Guarantee\'}<');
  
  fs.writeFileSync('src/components/home/dark/DarkHeroSection.tsx', dhs, 'utf8');
}

// 2. DarkBooksGrid.tsx
let dbg = fs.readFileSync('src/components/home/dark/DarkBooksGrid.tsx', 'utf8');
if (!dbg.includes('useLanguage')) {
  dbg = dbg.replace("import { BookOpen, ChevronRight, Star } from 'lucide-react';", "import { BookOpen, ChevronRight, Star } from 'lucide-react';\nimport { useLanguage } from '@/contexts/LanguageContext';");
  dbg = dbg.replace("const DarkBooksGrid = () => {", "const DarkBooksGrid = () => {\n  const { lang, formatPrice } = useLanguage();");
  
  // Convert hardcoded books array prices from strings '৳৩৫০' to numbers to use formatPrice
  dbg = dbg.replace("'৳৩৫০'", "350");
  dbg = dbg.replace("'৳২৫০'", "250");
  dbg = dbg.replace("'৳৪৫০'", "450");
  dbg = dbg.replace("'৳৩০০'", "300");
  
  // Render formatPrice(book.price) instead of book.price string directly if it's rendered as {book.price}
  dbg = dbg.replace(/<span className="text-xl font-bold text-white">\{book\.price\}<\/span>/, '<span className="text-xl font-bold text-white">{formatPrice(book.price)}</span>');
  
  // Translate texts
  dbg = dbg.replace(/>ক্যারিয়ার গড়তে সহায়ক বইগুলো সংগ্রহ করুন</, ">{lang === 'bn' ? 'ক্যারিয়ার গড়তে সহায়ক বইগুলো সংগ্রহ করুন' : 'Collect helpful books to build your career'}<");
  dbg = dbg.replace(/>সব বই দেখুন<|>\s*সব বই দেখুন\s*</, ">{lang === 'bn' ? 'সব বই দেখুন' : 'View All Books'}<");
  
  // Display book title & author based on lang if we have English fields.
  // Actually, we can just replace {book.title} with {lang === 'bn' ? book.title : book.title_en || book.title}
  // But wait, the books array doesn't have title_en right now in the actual file. It has it because I saw it in my thought? No, in my thought I just saw the Bengali ones. Let me add _en fields.
  dbg = dbg.replace(
    /title: 'স্মার্ট ক্যারিয়ার গাইডলাইন', author: 'জনপ্রিয় লেখক', price: 350/,
    "title: 'স্মার্ট ক্যারিয়ার গাইডলাইন', title_en: 'Smart Career Guideline', author: 'জনপ্রিয় লেখক', author_en: 'Popular Author', price: 350"
  );
  dbg = dbg.replace(
    /title: 'প্রোডাক্টিভ হ্যাকস', author: 'জনপ্রিয় লেখক', price: 250/,
    "title: 'প্রোডাক্টিভ হ্যাকস', title_en: 'Productivity Hacks', author: 'জনপ্রিয় লেখক', author_en: 'Popular Author', price: 250"
  );
  dbg = dbg.replace(
    /title: 'ফ্রি ল্যান্সিং এ টু জেড', author: 'এক্সপার্ট', price: 450/,
    "title: 'ফ্রি ল্যান্সিং এ টু জেড', title_en: 'Freelancing A to Z', author: 'এক্সপার্ট', author_en: 'Expert', price: 450"
  );
  dbg = dbg.replace(
    /title: 'ডিজিটাল মার্কেটিং সিক্রেটস', author: 'এক্সপার্ট', price: 300/,
    "title: 'ডিজিটাল মার্কেটিং সিক্রেটস', title_en: 'Digital Marketing Secrets', author: 'এক্সপার্ট', author_en: 'Expert', price: 300"
  );
  
  dbg = dbg.replace(/<h3 className="text-lg font-bold text-white mb-1 line-clamp-2">\{book\.title\}<\/h3>/, '<h3 className="text-lg font-bold text-white mb-1 line-clamp-2">{lang === "bn" ? book.title : book.title_en || book.title}</h3>');
  dbg = dbg.replace(/<p className="text-sm text-gray-400 mb-4">\{book\.author\}<\/p>/, '<p className="text-sm text-gray-400 mb-4">{lang === "bn" ? book.author : book.author_en || book.author}</p>');

  fs.writeFileSync('src/components/home/dark/DarkBooksGrid.tsx', dbg, 'utf8');
}

console.log('Script 2 ran completely');
