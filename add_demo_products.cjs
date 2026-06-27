const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');

const envFile = fs.readFileSync('.env', 'utf-8');
const env = {};
envFile.split('\n').forEach(line => {
  const [key, ...rest] = line.split('=');
  if (key && rest.length) {
    let val = rest.join('=').trim();
    if (val.startsWith('"') && val.endsWith('"')) {
      val = val.substring(1, val.length - 1);
    }
    env[key.trim()] = val;
  }
});

const supabaseUrl = env['VITE_SUPABASE_URL'];
const supabaseKey = env['VITE_SUPABASE_PUBLISHABLE_KEY'];

const supabase = createClient(supabaseUrl, supabaseKey);

const demoProducts = [
  {
    name: 'Premium UI Kit 2026',
    name_bn: 'প্রিমিয়াম ইউআই কিট ২০২৬',
    slug: 'premium-ui-kit-2026-' + Date.now(),
    description: 'A complete modern UI kit for building beautiful dashboards and web apps. Includes 500+ components, dark mode, and React/Tailwind support.',
    price: 1500,
    original_price: 2500,
    category: 'digital',
    image_url: 'https://images.unsplash.com/photo-1618761714954-0b8cd0026356?auto=format&fit=crop&q=80&w=1000',
    features: ['500+ Components', 'Dark/Light Mode', 'Figma Files', 'React & Tailwind'],
    is_active: true,
    is_featured: true,
    stock: -1,
    delivery_type: 'digital',
    badge: 'Best Seller'
  },
  {
    name: 'SEO Mastery Guide (E-Book)',
    name_bn: 'এসইও মাস্টারি গাইড (ই-বুক)',
    slug: 'seo-mastery-guide-ebook-' + Date.now(),
    description: 'Learn everything about modern SEO strategies. Rank your website on the first page of Google with this step-by-step guide.',
    price: 350,
    original_price: 500,
    category: 'digital',
    image_url: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&q=80&w=1000',
    features: ['Step by step tutorials', 'Backlink strategies', 'Keyword research tools', 'Lifetime updates'],
    is_active: true,
    is_featured: false,
    stock: -1,
    delivery_type: 'digital',
    badge: 'Popular'
  },
  {
    name: 'Creative Agency WordPress Theme',
    name_bn: 'ক্রিয়েটিভ এজেন্সি ওয়ার্ডপ্রেস থিম',
    slug: 'creative-agency-wp-theme-' + Date.now(),
    description: 'A highly responsive, fast, and SEO-friendly WordPress theme designed for creative agencies, freelancers, and startups.',
    price: 2000,
    original_price: 3500,
    category: 'theme',
    image_url: 'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?auto=format&fit=crop&q=80&w=1000',
    features: ['Elementor Pro Compatible', '1-Click Demo Import', 'WooCommerce Ready', 'Fast Loading'],
    is_active: true,
    is_featured: true,
    stock: -1,
    delivery_type: 'digital',
    badge: 'New'
  },
  {
    name: 'Social Media Banner Templates',
    name_bn: 'সোশ্যাল মিডিয়া ব্যানার টেমপ্লেটস',
    slug: 'social-media-banner-templates-' + Date.now(),
    description: 'Boost your social media presence with these 100+ highly converting banner templates for Facebook, Instagram, and LinkedIn.',
    price: 500,
    original_price: 1000,
    category: 'digital',
    image_url: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&q=80&w=1000',
    features: ['100+ PSD Files', 'Easily Editable', 'High Resolution', 'Commercial License'],
    is_active: true,
    is_featured: false,
    stock: -1,
    delivery_type: 'digital',
    badge: '-50%'
  }
];

async function run() {
  console.log("Inserting demo products...");
  
  const { data, error } = await supabase.from('products').insert(demoProducts).select();
  
  if (error) {
    console.error("Error inserting:", error);
  } else {
    console.log("Success! Inserted:", data.length, "products.");
  }
}

run();
