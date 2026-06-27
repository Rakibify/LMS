import { useParams, Link, useNavigate } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import SeoHead from '@/components/SeoHead';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Star, Zap, Shield, Clock, Check, ChevronDown, ChevronUp, MessageSquare, ShoppingCart, Tag, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import OrderDialog from '@/components/OrderDialog';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { pixel } from '@/lib/pixel';

import chatgptImg from '@/assets/products/chatgpt-pro.jpg';
import canvaImg from '@/assets/products/canva-pro.jpg';
import envatoImg from '@/assets/products/envato-elements.jpg';
import googleMeetImg from '@/assets/products/google-meet.jpg';
import elementorImg from '@/assets/products/elementor-pro.jpg';
import amazonImg from '@/assets/products/amazon-prime.jpg';
import netflixImg from '@/assets/products/netflix-bd.jpg';
import spotifyImg from '@/assets/products/spotify-premium.jpg';
import truecallerImg from '@/assets/products/truecaller.jpg';
import capcutImg from '@/assets/products/capcut-pro.jpg';
import idmImg from '@/assets/products/idm.jpg';
import geminiImg from '@/assets/products/gemini-pro.jpg';
import fbBinImg from '@/assets/products/facebook-bin.jpg';
import wpThemesImg from '@/assets/products/wp-themes-bundle.jpg';
import laravelImg from '@/assets/products/laravel-source.jpg';
import logoImg from '@/assets/products/logo-templates.jpg';
import digitalImg from '@/assets/products/digital-products-bundle.jpg';
import promptsImg from '@/assets/products/chatgpt-prompts.jpg';
import landingImg from '@/assets/products/landing-pages.jpg';
import rankmathImg from '@/assets/products/rankmath-pro.jpg';

interface AccountType {
  label: string;
  labelEn: string;
  price: number;
  originalPrice: number;
}

interface Variation {
  label: string;
  labelEn: string;
  price: number;
  originalPrice: number;
  accountTypes?: AccountType[];
}

interface ProductData {
  name: string;
  subtitle: string;
  subtitleEn: string;
  price: number;
  originalPrice: number;
  image: string;
  category: string;
  categoryEn: string;
  badge: string;
  badgeEn: string;
  desc: string;
  descEn: string;
  features: string[];
  featuresEn: string[];
  rating: number;
  reviews: number;
  sold: number;
  variations?: Variation[];
  faq: { q: string; qEn: string; a: string; aEn: string }[];
}

const productData: Record<string, ProductData> = {
  '1': {
    name: 'ChatGPT Pro', subtitle: '100% Personal Account | Instant Delivery', subtitleEn: '100% Personal Account | Instant Delivery',
    price: 250, originalPrice: 585, image: chatgptImg, category: 'AI সাবস্ক্রিপশন', categoryEn: 'AI Subscription',
    badge: 'Best Seller', badgeEn: 'Best Seller',
    desc: 'ChatGPT Pro সাবস্ক্রিপশন - GPT-4, DALL·E 3, Advanced Data Analysis সহ সকল প্রিমিয়াম ফিচার। পার্সোনাল একাউন্টে ফুল অ্যাক্সেস পাবেন।',
    descEn: 'ChatGPT Pro subscription - Full access to GPT-4, DALL·E 3, Advanced Data Analysis and all premium features on your personal account.',
    features: ['GPT-4o Access', 'DALL·E 3 Image Generation', 'Advanced Data Analysis', '1 Month Validity', 'Instant Delivery'],
    featuresEn: ['GPT-4o Access', 'DALL·E 3 Image Generation', 'Advanced Data Analysis', '1 Month Validity', 'Instant Delivery'],
    rating: 4.9, reviews: 128, sold: 850,
    variations: [
      { label: 'ChatGPT Plus - 1 Month', labelEn: 'ChatGPT Plus - 1 Month', price: 250, originalPrice: 585,
        accountTypes: [
          { label: 'পার্সোনাল একাউন্ট', labelEn: 'Personal Account', price: 250, originalPrice: 585 },
          { label: 'শেয়ার্ড একাউন্ট', labelEn: 'Shared Account', price: 150, originalPrice: 400 },
        ]
      },
      { label: 'ChatGPT Plus - 3 Month', labelEn: 'ChatGPT Plus - 3 Month', price: 699, originalPrice: 1755,
        accountTypes: [
          { label: 'পার্সোনাল একাউন্ট', labelEn: 'Personal Account', price: 699, originalPrice: 1755 },
          { label: 'শেয়ার্ড একাউন্ট', labelEn: 'Shared Account', price: 450, originalPrice: 1200 },
        ]
      },
      { label: 'ChatGPT Pro - 1 Month', labelEn: 'ChatGPT Pro - 1 Month', price: 585, originalPrice: 1200,
        accountTypes: [
          { label: 'পার্সোনাল একাউন্ট', labelEn: 'Personal Account', price: 585, originalPrice: 1200 },
          { label: 'শেয়ার্ড একাউন্ট', labelEn: 'Shared Account', price: 350, originalPrice: 800 },
        ]
      },
    ],
    faq: [
      { q: 'ChatGPT Pro কি পার্সোনাল একাউন্ট?', qEn: 'Is this a personal account?', a: 'হ্যাঁ, এটি আপনার নিজস্ব ইমেইলে পার্সোনাল একাউন্ট।', aEn: 'Yes, this is a personal account on your own email.' },
      { q: 'মেয়াদ শেষ হলে কি হবে?', qEn: 'What happens when it expires?', a: '১ মাস পর রিনিউ করতে হবে। রিনিউ প্রাইস একই থাকবে।', aEn: 'You need to renew after 1 month. Renewal price stays the same.' },
    ]
  },
  '2': {
    name: 'Envato Elements Premium', subtitle: 'Personal Email Panel | Licensed Downloads', subtitleEn: 'Personal Email Panel | Licensed Downloads',
    price: 350, originalPrice: 700, image: envatoImg, category: 'ডিজাইন টুলস', categoryEn: 'Design Tools',
    badge: 'Popular', badgeEn: 'Popular',
    desc: 'Envato Elements প্রিমিয়াম - লাইসেন্সড ডাউনলোড, পার্সোনাল ইমেইল প্যানেল।',
    descEn: 'Envato Elements Premium - Licensed downloads with personal email panel.',
    features: ['পার্সোনাল ইমেইল প্যানেল', 'লাইসেন্সড ডাউনলোড', '৩০ দিন মেয়াদ', '৩০ ফাইল/দিন'],
    featuresEn: ['Personal Email Panel', 'Licensed Downloads', '30 Days Duration', '30 Files/Day'],
    rating: 4.8, reviews: 198, sold: 890,
    variations: [
      { label: 'Package 01 - 1 Device', labelEn: 'Package 01 - 1 Device', price: 350, originalPrice: 700 },
      { label: 'Package 02 - 2 Devices', labelEn: 'Package 02 - 2 Devices', price: 550, originalPrice: 1100 },
    ],
    faq: [
      { q: 'কতটি ডিভাইসে ব্যবহার করা যাবে?', qEn: 'How many devices?', a: 'Package 01 এ ১টি, Package 02 এ ২টি ডিভাইসে।', aEn: 'Package 01: 1 device, Package 02: 2 devices.' },
    ]
  },
  '3': {
    name: 'Canva Pro - 1 Year', subtitle: 'Personal Account | All Features Unlocked', subtitleEn: 'Personal Account | All Features Unlocked',
    price: 99, originalPrice: 500, image: canvaImg, category: 'ডিজাইন টুলস', categoryEn: 'Design Tools',
    badge: 'Hot Deal', badgeEn: 'Hot Deal',
    desc: 'Canva Pro ১ বছরের সাবস্ক্রিপশন - সকল প্রিমিয়াম টেমপ্লেট, স্টক ফটো, ব্র্যান্ড কিট সহ সকল ফিচার।',
    descEn: 'Canva Pro 1 Year subscription - All premium templates, stock photos, Brand Kit and all features.',
    features: ['All Premium Templates', '100M+ Stock Photos', 'Brand Kit', '1 Year Validity', 'Personal Account'],
    featuresEn: ['All Premium Templates', '100M+ Stock Photos', 'Brand Kit', '1 Year Validity', 'Personal Account'],
    rating: 4.8, reviews: 142, sold: 670,
    faq: [
      { q: 'Canva Pro কি পার্সোনাল একাউন্ট?', qEn: 'Is this a personal account?', a: 'হ্যাঁ, আপনার নিজের ইমেইলে পার্সোনাল একাউন্ট।', aEn: 'Yes, personal account on your own email.' },
    ]
  },
  '4': {
    name: 'Google Meet Premium', subtitle: '100-500 Participants', subtitleEn: '100-500 Participants',
    price: 450, originalPrice: 800, image: googleMeetImg, category: 'মিটিং টুলস', categoryEn: 'Meeting Tools',
    badge: 'Top Rated', badgeEn: 'Top Rated',
    desc: 'Google Meet প্রিমিয়াম - ১০০ থেকে ৫০০ পার্টিসিপেন্ট পর্যন্ত মিটিং হোস্ট করুন।',
    descEn: 'Google Meet Premium - Host meetings with 100 to 500 participants.',
    features: ['১০০+ পার্টিসিপেন্ট', 'HD ভিডিও কোয়ালিটি', 'স্ক্রিন শেয়ারিং', 'রেকর্ডিং ফিচার'],
    featuresEn: ['100+ Participants', 'HD Video Quality', 'Screen Sharing', 'Recording Feature'],
    rating: 4.7, reviews: 89, sold: 340,
    variations: [
      { label: '100 Participants - 1 Month', labelEn: '100 Participants - 1 Month', price: 450, originalPrice: 800 },
      { label: '500 Participants - 1 Month', labelEn: '500 Participants - 1 Month', price: 850, originalPrice: 1500 },
    ],
    faq: [{ q: 'কত জন পার্টিসিপেন্ট যোগ হবে?', qEn: 'How many participants?', a: 'প্যাকেজ অনুযায়ী ১০০ বা ৫০০ জন।', aEn: '100 or 500 based on package.' }]
  },
  '5': {
    name: 'Elementor Pro', subtitle: '1 Year License | Single Activation', subtitleEn: '1 Year License | Single Activation',
    price: 399, originalPrice: 700, image: elementorImg, category: 'ওয়ার্ডপ্রেস', categoryEn: 'WordPress',
    badge: 'Top Rated', badgeEn: 'Top Rated',
    desc: 'Elementor Pro - ১ বছরের অরিজিনাল লাইসেন্স।',
    descEn: 'Elementor Pro - 1 Year original license.',
    features: ['১ বছর মেয়াদ', 'সিঙ্গেল অ্যাক্টিভেশন', 'ফুল ওয়ারেন্টি', '১০০% অরিজিনাল'],
    featuresEn: ['1 Year Validity', 'Single Activation', 'Full Warranty', '100% Original'],
    rating: 4.8, reviews: 156, sold: 520,
    faq: [{ q: 'কতটি ওয়েবসাইটে?', qEn: 'How many websites?', a: 'সিঙ্গেল অ্যাক্টিভেশন - ১টি।', aEn: 'Single activation - 1 website.' }]
  },
  '6': {
    name: 'Amazon Prime Video', subtitle: 'BD Account | 30 Days - 6 Months', subtitleEn: 'BD Account | 30 Days - 6 Months',
    price: 199, originalPrice: 400, image: amazonImg, category: 'স্ট্রিমিং', categoryEn: 'Streaming',
    badge: 'Sale', badgeEn: 'Sale',
    desc: 'Amazon Prime Video - বাংলাদেশ একাউন্ট। ৩০ দিন থেকে ৬ মাস পর্যন্ত।',
    descEn: 'Amazon Prime Video - BD account. 30 days to 6 months.',
    features: ['HD/4K স্ট্রিমিং', 'সকল কন্টেন্ট', 'মাল্টি ডিভাইস', 'ডাউনলোড অপশন'],
    featuresEn: ['HD/4K Streaming', 'All Content', 'Multi Device', 'Download Option'],
    rating: 4.6, reviews: 234, sold: 980,
    variations: [
      { label: '30 দিন - Shared', labelEn: '30 Days - Shared', price: 199, originalPrice: 400 },
      { label: '3 মাস - Shared', labelEn: '3 Months - Shared', price: 499, originalPrice: 1000 },
      { label: '6 মাস - Personal', labelEn: '6 Months - Personal', price: 899, originalPrice: 1800 },
    ],
    faq: [{ q: 'টিভিতে চলবে?', qEn: 'Works on TV?', a: 'হ্যাঁ, Smart TV, Fire Stick সবকিছুতে।', aEn: 'Yes, Smart TV, Fire Stick and all.' }]
  },
  '7': {
    name: 'Netflix Bangladesh', subtitle: 'Shared/Personal Profile', subtitleEn: 'Shared/Personal Profile',
    price: 250, originalPrice: 500, image: netflixImg, category: 'স্ট্রিমিং', categoryEn: 'Streaming',
    badge: 'Popular', badgeEn: 'Popular',
    desc: 'Netflix বাংলাদেশ - শেয়ার্ড বা পার্সোনাল প্রোফাইলে HD স্ট্রিমিং।',
    descEn: 'Netflix Bangladesh - HD streaming on shared or personal profile.',
    features: ['১ স্ক্রিন', '৩০ দিন', 'HD কোয়ালিটি', 'সকল কন্টেন্ট'],
    featuresEn: ['1 Screen', '30 Days', 'HD Quality', 'All Content'],
    rating: 4.7, reviews: 312, sold: 1100,
    variations: [
      { label: 'Shared Profile - 1 Month', labelEn: 'Shared Profile - 1 Month', price: 250, originalPrice: 500 },
      { label: 'Personal Profile - 1 Month', labelEn: 'Personal Profile - 1 Month', price: 450, originalPrice: 900 },
    ],
    faq: [{ q: 'শেয়ার্ড আর পার্সোনাল এর পার্থক্য?', qEn: 'Difference?', a: 'শেয়ার্ডে TV login issue হতে পারে, পার্সোনালে নেই।', aEn: 'Shared may have TV issues, Personal has none.' }]
  },
  '8': {
    name: 'Spotify Premium', subtitle: 'Personal Account | 320kbps', subtitleEn: 'Personal Account | 320kbps',
    price: 179, originalPrice: 350, image: spotifyImg, category: 'মিউজিক', categoryEn: 'Music',
    badge: 'Hot', badgeEn: 'Hot',
    desc: 'Spotify Premium - পার্সোনাল একাউন্ট, ৩২০kbps হাই কোয়ালিটি অডিও।',
    descEn: 'Spotify Premium - Personal account with 320kbps high quality audio.',
    features: ['পার্সোনাল একাউন্ট', '৩২০kbps অডিও', 'অ্যাড ফ্রি', 'ফুল ওয়ারেন্টি'],
    featuresEn: ['Personal Account', '320kbps Audio', 'Ad Free', 'Full Warranty'],
    rating: 4.8, reviews: 267, sold: 890,
    variations: [
      { label: '1 Month', labelEn: '1 Month', price: 179, originalPrice: 350 },
      { label: '3 Months', labelEn: '3 Months', price: 450, originalPrice: 900 },
      { label: '6 Months', labelEn: '6 Months', price: 799, originalPrice: 1600 },
    ],
    faq: [{ q: 'অর্ডার করতে কি দরকার?', qEn: 'What do I need?', a: 'আপনার Spotify ইউজার পাসওয়ার্ড।', aEn: 'Your Spotify credentials.' }]
  },
  '9': {
    name: 'Truecaller Premium', subtitle: '1 Year Premium', subtitleEn: '1 Year Premium',
    price: 299, originalPrice: 500, image: truecallerImg, category: 'অ্যাপ সাবস্ক্রিপশন', categoryEn: 'App Subscription',
    badge: 'Popular', badgeEn: 'Popular',
    desc: 'Truecaller Premium ১ বছর - আননোন নম্বর ইনফো, প্রোফাইল হাইড।',
    descEn: 'Truecaller Premium 1 Year - Unknown number info, profile hide.',
    features: ['আননোন নম্বর ইনফো', 'প্রোফাইল হাইড', 'স্প্যাম ব্লক', 'নো অ্যাডস', '১ বছর'],
    featuresEn: ['Unknown Number Info', 'Profile Hide', 'Spam Block', 'No Ads', '1 Year'],
    rating: 4.7, reviews: 178, sold: 560,
    faq: [{ q: 'কি কি ফিচার?', qEn: 'What features?', a: 'আননোন নম্বর ইনফো, প্রোফাইল ভিউ, স্প্যাম ব্লক।', aEn: 'Unknown number info, profile view, spam block.' }]
  },
  '10': {
    name: 'CapCut Pro', subtitle: 'Shared/Personal Package', subtitleEn: 'Shared/Personal Package',
    price: 350, originalPrice: 600, image: capcutImg, category: 'ভিডিও এডিটিং', categoryEn: 'Video Editing',
    badge: 'Top Rated', badgeEn: 'Top Rated',
    desc: 'CapCut Pro - প্রফেশনাল ভিডিও এডিটিং।',
    descEn: 'CapCut Pro - Professional video editing.',
    features: ['প্রো ইফেক্টস', 'প্রিমিয়াম ফিল্টার', 'নো ওয়াটারমার্ক', '১ মাস মেয়াদ'],
    featuresEn: ['Pro Effects', 'Premium Filters', 'No Watermark', '1 Month Duration'],
    rating: 4.6, reviews: 134, sold: 450,
    variations: [
      { label: 'Shared Package - 1 Month', labelEn: 'Shared Package - 1 Month', price: 350, originalPrice: 600 },
      { label: 'Personal Package - 1 Month', labelEn: 'Personal Package - 1 Month', price: 550, originalPrice: 1000 },
    ],
    faq: [{ q: 'শেয়ার্ডে সমস্যা হয়?', qEn: 'Issues with shared?', a: 'মাঝে মাঝে লগআউট হতে পারে।', aEn: 'May occasionally log out.' }]
  },
  '11': {
    name: 'IDM - Internet Download Manager', subtitle: '2 Years License | 1 PC', subtitleEn: '2 Years License | 1 PC',
    price: 1399, originalPrice: 2000, image: idmImg, category: 'সফটওয়্যার', categoryEn: 'Software',
    badge: 'Official', badgeEn: 'Official',
    desc: 'IDM অফিসিয়াল লাইসেন্স - ২ বছর মেয়াদ, ৫X ফাস্টার ডাউনলোড স্পিড।',
    descEn: 'IDM Official License - 2 years duration, 5X faster download speed.',
    features: ['২ বছর মেয়াদ', 'অফিসিয়াল লাইসেন্স', '১ পিসি', '৫X ফাস্ট'],
    featuresEn: ['2 Years Duration', 'Official License', '1 PC', '5X Faster'],
    rating: 4.9, reviews: 89, sold: 320,
    faq: [{ q: 'কতটি পিসিতে?', qEn: 'How many PCs?', a: '১টি পিসিতে।', aEn: '1 PC.' }]
  },
  '12': {
    name: 'Gemini Pro with VEO 3', subtitle: 'AI Video Creation | 1 Month', subtitleEn: 'AI Video Creation | 1 Month',
    price: 999, originalPrice: 1500, image: geminiImg, category: 'AI সাবস্ক্রিপশন', categoryEn: 'AI Subscription',
    badge: 'New', badgeEn: 'New',
    desc: 'Gemini Pro with VEO 3 - AI ভিডিও ক্রিয়েশন, পার্সোনাল ইমেইল অ্যাক্সেস।',
    descEn: 'Gemini Pro with VEO 3 - AI Video Creation, personal email access.',
    features: ['VEO 3 ভিডিও', 'পার্সোনাল ইমেইল', '১ মাস মেয়াদ', '২৪/৭ সাপোর্ট'],
    featuresEn: ['VEO 3 Video', 'Personal Email', '1 Month Duration', '24/7 Support'],
    rating: 4.8, reviews: 67, sold: 210,
    faq: [{ q: 'VEO 3 কি?', qEn: 'What is VEO 3?', a: 'Google এর AI ভিডিও জেনারেশন টুল।', aEn: "Google's AI video generation tool." }]
  },
  '13': {
    name: 'Facebook BIN Number', subtitle: 'Lifetime Access | Save 15% VAT', subtitleEn: 'Lifetime Access | Save 15% VAT',
    price: 250, originalPrice: 500, image: fbBinImg, category: 'মার্কেটিং', categoryEn: 'Marketing',
    badge: 'Best Value', badgeEn: 'Best Value',
    desc: 'Facebook BIN Number - লাইফটাইম অ্যাক্সেস, ফেসবুক অ্যাডসে ১৫% VAT সেভ।',
    descEn: 'Facebook BIN Number - Lifetime access, save 15% VAT on Facebook Ads.',
    features: ['লাইফটাইম অ্যাক্সেস', '১৫% VAT সেভ', 'অ্যাড একাউন্ট সিকিউর', 'ইনস্ট্যান্ট ডেলিভারি'],
    featuresEn: ['Lifetime Access', 'Save 15% VAT', 'Secure Ad Account', 'Instant Delivery'],
    rating: 4.5, reviews: 98, sold: 430,
    faq: [{ q: 'কিভাবে কাজ করে?', qEn: 'How does it work?', a: 'BIN নম্বর দিয়ে ফেসবুক অ্যাডসে VAT ছাড়া পেমেন্ট।', aEn: 'Use BIN to pay without VAT on FB Ads.' }]
  },
  '14': {
    name: '9 Premium Themes & Plugins', subtitle: 'GPL Licensed | Unlimited Websites', subtitleEn: 'GPL Licensed | Unlimited Websites',
    price: 199, originalPrice: 400, image: wpThemesImg, category: 'ওয়ার্ডপ্রেস', categoryEn: 'WordPress',
    badge: 'Bundle', badgeEn: 'Bundle',
    desc: '৯টি প্রিমিয়াম থিম ও প্লাগইন - GPL লাইসেন্সড।',
    descEn: '9 Premium themes & plugins - GPL licensed.',
    features: ['GPL লাইসেন্সড', 'ক্লিন সোর্স কোড', 'আনলিমিটেড ওয়েবসাইট', 'অটো ডেলিভারি'],
    featuresEn: ['GPL Licensed', 'Clean Source Code', 'Unlimited Websites', 'Auto Delivery'],
    rating: 4.6, reviews: 76, sold: 290,
    faq: [{ q: 'আপডেট পাবো?', qEn: 'Updates?', a: 'হ্যাঁ, রেগুলার আপডেট।', aEn: 'Yes, regular updates.' }]
  },
  '15': {
    name: '35 Laravel Source Code', subtitle: 'Complete Projects', subtitleEn: 'Complete Projects',
    price: 399, originalPrice: 700, image: laravelImg, category: 'সোর্স কোড', categoryEn: 'Source Code',
    badge: 'Dev Pack', badgeEn: 'Dev Pack',
    desc: '৩৫টি Laravel সোর্স কোড - সম্পূর্ণ প্রজেক্ট।',
    descEn: '35 Laravel Source Code - Complete projects.',
    features: ['৩৫টি প্রজেক্ট', 'সম্পূর্ণ সোর্স কোড', 'ডকুমেন্টেশন', 'ইনস্ট্যান্ট ডেলিভারি'],
    featuresEn: ['35 Projects', 'Complete Source Code', 'Documentation', 'Instant Delivery'],
    rating: 4.5, reviews: 54, sold: 180,
    faq: [{ q: 'কি ধরনের প্রজেক্ট?', qEn: 'What projects?', a: 'E-commerce, CRM, School Management।', aEn: 'E-commerce, CRM, School Management.' }]
  },
  '16': {
    name: '100+ WordPress Templates', subtitle: 'Mobile Responsive | SEO Optimized', subtitleEn: 'Mobile Responsive | SEO Optimized',
    price: 199, originalPrice: 400, image: wpThemesImg, category: 'ওয়ার্ডপ্রেস', categoryEn: 'WordPress',
    badge: 'New', badgeEn: 'New',
    desc: '১০০+ ওয়ার্ডপ্রেস টেমপ্লেট।',
    descEn: '100+ WordPress templates.',
    features: ['১০০+ থিম', 'মোবাইল রেসপন্সিভ', 'ফাস্ট লোডিং', 'SEO অপটিমাইজড'],
    featuresEn: ['100+ Themes', 'Mobile Responsive', 'Fast Loading', 'SEO Optimized'],
    rating: 4.6, reviews: 112, sold: 450,
    faq: [{ q: 'ইনস্টল সহজ?', qEn: 'Easy to install?', a: 'হ্যাঁ, ওয়ান-ক্লিক ইনস্টল।', aEn: 'Yes, one-click install.' }]
  },
  '17': {
    name: '1500+ Logo Templates', subtitle: 'Editable PSD & AI Files', subtitleEn: 'Editable PSD & AI Files',
    price: 199, originalPrice: 400, image: logoImg, category: 'ডিজাইন বান্ডেল', categoryEn: 'Design Bundle',
    badge: 'Best Seller', badgeEn: 'Best Seller',
    desc: '১৫০০+ ইউনিক লোগো টেমপ্লেট।',
    descEn: '1500+ Unique logo templates.',
    features: ['১৫০০+ লোগো', 'PSD & AI ফাইল', 'মাল্টিপল ক্যাটাগরি', 'ইনস্ট্যান্ট অ্যাক্সেস'],
    featuresEn: ['1500+ Logos', 'PSD & AI Files', 'Multiple Categories', 'Instant Access'],
    rating: 4.5, reviews: 87, sold: 340,
    faq: [{ q: 'কি সফটওয়্যার লাগবে?', qEn: 'What software?', a: 'Adobe Photoshop বা Illustrator।', aEn: 'Adobe Photoshop or Illustrator.' }]
  },
  '18': {
    name: '30M+ Digital Products Bundle', subtitle: 'PLR & MRR License | Lifetime', subtitleEn: 'PLR & MRR License | Lifetime',
    price: 199, originalPrice: 500, image: digitalImg, category: 'ডিজিটাল বান্ডেল', categoryEn: 'Digital Bundle',
    badge: 'Mega Deal', badgeEn: 'Mega Deal',
    desc: '৩০ মিলিয়ন+ রিসেলেবল ডিজিটাল প্রোডাক্ট।',
    descEn: '30 Million+ resellable digital products.',
    features: ['৩০M+ প্রোডাক্ট', 'PLR & MRR লাইসেন্স', 'গুগল ড্রাইভ অ্যাক্সেস', 'রিব্র্যান্ডিং রাইটস'],
    featuresEn: ['30M+ Products', 'PLR & MRR License', 'Google Drive Access', 'Rebranding Rights'],
    rating: 4.7, reviews: 145, sold: 670,
    faq: [{ q: 'লাইফটাইম?', qEn: 'Lifetime?', a: 'হ্যাঁ, একবার কিনলে আজীবন।', aEn: 'Yes, buy once, access forever.' }]
  },
  '19': {
    name: '10,000+ ChatGPT Prompts', subtitle: 'DFY Reseller Kit', subtitleEn: 'DFY Reseller Kit',
    price: 99, originalPrice: 300, image: promptsImg, category: 'AI বান্ডেল', categoryEn: 'AI Bundle',
    badge: 'Hot', badgeEn: 'Hot',
    desc: '১০,০০০+ ChatGPT প্রম্পট - DFY রিসেলার কিট।',
    descEn: '10,000+ ChatGPT Prompts - DFY Reseller Kit.',
    features: ['১০,০০০+ প্রম্পট', 'রিসেলার কিট', 'ল্যান্ডিং পেজ', '১০০% প্রফিট'],
    featuresEn: ['10,000+ Prompts', 'Reseller Kit', 'Landing Pages', '100% Profit'],
    rating: 4.6, reviews: 203, sold: 890,
    faq: [{ q: 'রিসেল করতে পারবো?', qEn: 'Can I resell?', a: 'হ্যাঁ, ১০০% প্রফিট আপনার।', aEn: 'Yes, 100% profit yours.' }]
  },
  '20': {
    name: '300+ Landing Pages', subtitle: 'Responsive & SEO Optimized', subtitleEn: 'Responsive & SEO Optimized',
    price: 288, originalPrice: 500, image: landingImg, category: 'ওয়েব টেমপ্লেট', categoryEn: 'Web Templates',
    badge: 'New', badgeEn: 'New',
    desc: '৩০০+ ল্যান্ডিং পেজ টেমপ্লেট।',
    descEn: '300+ Landing page templates.',
    features: ['৩০০+ টেমপ্লেট', 'রেসপন্সিভ', 'SEO অপটিমাইজড', 'ফাস্ট লোডিং'],
    featuresEn: ['300+ Templates', 'Responsive', 'SEO Optimized', 'Fast Loading'],
    rating: 4.5, reviews: 67, sold: 230,
    faq: [{ q: 'কাস্টমাইজ সহজ?', qEn: 'Easy to customize?', a: 'হ্যাঁ, HTML/CSS দিয়ে।', aEn: 'Yes, with HTML/CSS.' }]
  },
  '21': {
    name: 'RankMath Pro', subtitle: 'Unlimited Websites | SEO Plugin', subtitleEn: 'Unlimited Websites | SEO Plugin',
    price: 299, originalPrice: 500, image: rankmathImg, category: 'ওয়ার্ডপ্রেস', categoryEn: 'WordPress',
    badge: 'Popular', badgeEn: 'Popular',
    desc: 'RankMath Pro - আনলিমিটেড ওয়েবসাইটে।',
    descEn: 'RankMath Pro - Use on unlimited websites.',
    features: ['আনলিমিটেড ওয়েবসাইট', 'Advanced Schema', 'কীওয়ার্ড ট্র্যাকিং', 'রেগুলার আপডেট'],
    featuresEn: ['Unlimited Websites', 'Advanced Schema', 'Keyword Tracking', 'Regular Updates'],
    rating: 4.8, reviews: 134, sold: 490,
    faq: [{ q: 'Yoast এর চেয়ে ভালো?', qEn: 'Better than Yoast?', a: 'RankMath এ অনেক বেশি ফিচার।', aEn: 'RankMath offers many more features.' }]
  },
  '22': {
    name: 'Cinematic Sound Pack', subtitle: '400+ Sound Transitions | WAV', subtitleEn: '400+ Sound Transitions | WAV',
    price: 59, originalPrice: 150, image: capcutImg, category: 'অডিও', categoryEn: 'Audio',
    badge: 'Sale', badgeEn: 'Sale',
    desc: '৪০০+ সিনেমাটিক সাউন্ড ট্রানজিশন।',
    descEn: '400+ Cinematic sound transitions.',
    features: ['৪০০+ সাউন্ড', 'WAV ফরম্যাট', 'সব এডিটরে চলে', 'ইনস্ট্যান্ট ডাউনলোড'],
    featuresEn: ['400+ Sounds', 'WAV Format', 'All Editors Compatible', 'Instant Download'],
    rating: 4.7, reviews: 56, sold: 210,
    faq: [{ q: 'কোন সফটওয়্যারে চলবে?', qEn: 'Which software?', a: 'Premiere Pro, DaVinci, CapCut সবকিছুতে।', aEn: 'Works with Premiere Pro, DaVinci, CapCut etc.' }]
  },
  '23': {
    name: 'Woodmart Theme', subtitle: 'Premium WooCommerce Theme', subtitleEn: 'Premium WooCommerce Theme',
    price: 499, originalPrice: 800, image: wpThemesImg, category: 'ওয়ার্ডপ্রেস', categoryEn: 'WordPress',
    badge: 'Top Rated', badgeEn: 'Top Rated',
    desc: 'Woodmart - প্রিমিয়াম WooCommerce থিম।',
    descEn: 'Woodmart - Premium WooCommerce theme.',
    features: ['WooCommerce রেডি', 'মাল্টি-ভেন্ডর', 'স্পিড অপটিমাইজড', 'রেগুলার আপডেট'],
    featuresEn: ['WooCommerce Ready', 'Multi-Vendor', 'Speed Optimized', 'Regular Updates'],
    rating: 4.9, reviews: 98, sold: 380,
    faq: [{ q: 'ইনস্টলেশন সাপোর্ট?', qEn: 'Installation support?', a: 'হ্যাঁ, সাপোর্ট আছে।', aEn: 'Yes, support provided.' }]
  },
  '24': {
    name: 'XStore Theme', subtitle: 'Premium eCommerce Theme', subtitleEn: 'Premium eCommerce Theme',
    price: 499, originalPrice: 800, image: wpThemesImg, category: 'ওয়ার্ডপ্রেস', categoryEn: 'WordPress',
    badge: 'Popular', badgeEn: 'Popular',
    desc: 'XStore - প্রিমিয়াম ই-কমার্স থিম।',
    descEn: 'XStore - Premium eCommerce theme.',
    features: ['১০০+ শপ ডেমো', 'ওয়ান-ক্লিক ইমপোর্ট', 'WooCommerce রেডি', 'রেসপন্সিভ'],
    featuresEn: ['100+ Shop Demos', 'One-Click Import', 'WooCommerce Ready', 'Responsive'],
    rating: 4.8, reviews: 76, sold: 290,
    faq: [{ q: 'কতগুলো ডেমো?', qEn: 'How many demos?', a: '১০০+ রেডিমেড শপ ডেমো।', aEn: '100+ readymade shop demos.' }]
  },
  '25': {
    name: 'NewsPaper Theme', subtitle: 'Premium News/Magazine Theme', subtitleEn: 'Premium News/Magazine Theme',
    price: 499, originalPrice: 800, image: wpThemesImg, category: 'ওয়ার্ডপ্রেস', categoryEn: 'WordPress',
    badge: 'Best Seller', badgeEn: 'Best Seller',
    desc: 'NewsPaper - নিউজ ও ম্যাগাজিন সাইটের জন্য সেরা।',
    descEn: 'NewsPaper - Best for news & magazine sites.',
    features: ['TagDiv Composer', 'AMP সাপোর্ট', 'AdSense রেডি', 'স্পিড অপটিমাইজড'],
    featuresEn: ['TagDiv Composer', 'AMP Support', 'AdSense Ready', 'Speed Optimized'],
    rating: 4.9, reviews: 112, sold: 420,
    faq: [{ q: 'AdSense দিয়ে আর্নিং?', qEn: 'Earn with AdSense?', a: 'হ্যাঁ, AdSense সাপোর্ট করে।', aEn: 'Yes, supports AdSense.' }]
  },
};

const customerReviews = [
  { name: 'আরিফ হোসেন', nameEn: 'Arif Hossain', time: '২ দিন আগে', timeEn: '2 days ago', text: 'অসাধারণ সার্ভিস! খুব দ্রুত ডেলিভারি পেয়েছি।', textEn: 'Amazing service! Got very fast delivery.', rating: 5 },
  { name: 'ফাতেমা আক্তার', nameEn: 'Fatema Akter', time: '৩ দিন আগে', timeEn: '3 days ago', text: 'দারুণ কাজ করেছে, ধন্যবাদ Sohoj Solution bd!', textEn: 'Worked great, thanks Sohoj Solution bd!', rating: 5 },
  { name: 'মাহমুদুল হাসান', nameEn: 'Mahmudul Hasan', time: '৫ দিন আগে', timeEn: '5 days ago', text: 'সবকিছু ঠিকঠাক পেয়েছি, ভালো সার্ভিস।', textEn: 'Got everything fine, good service.', rating: 4 },
  { name: 'রাফি আহমেদ', nameEn: 'Rafi Ahmed', time: '১ সপ্তাহ আগে', timeEn: '1 week ago', text: 'প্রোডাক্ট কোয়ালিটি খুবই ভালো। রিকমেন্ড করছি।', textEn: 'Product quality is very good. Recommended.', rating: 5 },
  { name: 'সাবরিনা ইসলাম', nameEn: 'Sabrina Islam', time: '১ সপ্তাহ আগে', timeEn: '1 week ago', text: 'দ্রুত সাপোর্ট পেয়েছি, সন্তুষ্ট।', textEn: 'Got quick support, satisfied.', rating: 5 },
];

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lang, formatPrice } = useLanguage();
  const { addToCart, coupon, applyCoupon, removeCoupon } = useCart();
  const { toast } = useToast();
  
  const hardcodedProduct = productData[id || ''];
  const [dbProduct, setDbProduct] = useState<any>(null);
  const [loadingDb, setLoadingDb] = useState(!hardcodedProduct);
  // Reviews state
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewName, setReviewName] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchReviews = async (productId: string) => {
    const { data } = await supabase.from('product_reviews').select('*').eq('product_id', productId).eq('is_approved', true).order('created_at', { ascending: false });
    setReviews(data || []);
  };

  useEffect(() => {
    if (hardcodedProduct) return;
    const fetchProduct = async () => {
      setLoadingDb(true);
      let { data } = await supabase.from('products').select('*').eq('slug', id || '').eq('is_active', true).maybeSingle();
      if (!data) {
        const result = await supabase.from('products').select('*').eq('id', id || '').eq('is_active', true).maybeSingle();
        data = result.data;
      }
      setDbProduct(data);
      if (data?.id) fetchReviews(data.id);
      setLoadingDb(false);
    };
    fetchProduct();
  }, [id, hardcodedProduct]);
  
  // Use hardcoded or DB product
  const product = hardcodedProduct || (dbProduct ? {
    name: dbProduct.name,
    subtitle: dbProduct.description || '',
    subtitleEn: dbProduct.description || '',
    price: dbProduct.price,
    originalPrice: dbProduct.original_price || dbProduct.price,
    image: dbProduct.image_url || '/placeholder.svg',
    category: dbProduct.category,
    categoryEn: dbProduct.category,
    badge: dbProduct.badge || '',
    badgeEn: dbProduct.badge || '',
    desc: dbProduct.description || '',
    descEn: dbProduct.description || '',
    features: dbProduct.features || [],
    featuresEn: dbProduct.features || [],
    rating: dbProduct.rating || 4.5,
    reviews: dbProduct.reviews || 0,
    sold: dbProduct.sold || 0,
    variations: (dbProduct.variations || []).map((v: any) => ({
      label: v.name_bn || v.name,
      labelEn: v.name || v.name_bn,
      price: v.price,
      originalPrice: v.original_price || v.price,
    })),
    faq: [],
  } as ProductData : null);

  const [selectedVariation, setSelectedVariation] = useState(0);
  const [selectedAccountType, setSelectedAccountType] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [orderOpen, setOrderOpen] = useState(false);
  const [countdown, setCountdown] = useState({ h: 0, m: 46, s: 51 });
  const [couponInput, setCouponInput] = useState('');
  const [accessEmail, setAccessEmail] = useState('');
  const [reviewsVisible, setReviewsVisible] = useState(5);

  // Show toast when coupon is successfully applied
  useEffect(() => {
    if (coupon.applied) {
      toast({ title: lang === 'bn' ? 'কুপন যোগ হয়েছে!' : 'Coupon applied!' });
    }
  }, [coupon.applied?.code]);

  useEffect(() => {
    setSelectedVariation(0);
    setSelectedAccountType(0);
    setQuantity(1);
  }, [id]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        let { h, m, s } = prev;
        if (s > 0) { s--; }
        else if (m > 0) { m--; s = 59; }
        else if (h > 0) { h--; m = 59; s = 59; }
        else { h = 0; m = 46; s = 51; }
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  if (loadingDb) {
    return <MainLayout><div className="flex items-center justify-center min-h-[60vh]"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div></MainLayout>;
  }
  
  if (!product) {
    return <MainLayout><div className="flex flex-col items-center justify-center min-h-[60vh] gap-4"><h2 className="text-xl font-bold text-foreground">{lang === 'bn' ? 'প্রোডাক্ট পাওয়া যায়নি' : 'Product Not Found'}</h2><Button onClick={() => navigate('/shop')}>{lang === 'bn' ? 'শপে যান' : 'Go to Shop'}</Button></div></MainLayout>;
  }

  // Get current price based on variation + account type
  const productVariations = product.variations || [];
  const currentVariation = productVariations.length > 0 ? productVariations[selectedVariation] : null;
  const hasAccountTypes = currentVariation?.accountTypes && currentVariation.accountTypes.length > 0;
  const currentPrice = hasAccountTypes
    ? currentVariation!.accountTypes![selectedAccountType].price
    : (currentVariation ? currentVariation.price : product.price);
  const currentOriginalPrice = hasAccountTypes
    ? currentVariation!.accountTypes![selectedAccountType].originalPrice
    : (currentVariation ? currentVariation.originalPrice : product.originalPrice);
  const discount = currentOriginalPrice > currentPrice ? Math.round(((currentOriginalPrice - currentPrice) / currentOriginalPrice) * 100) : 0;
  const totalPrice = currentPrice * quantity;

  // Calculate coupon discount for this product page (cart may be empty)
  const couponDiscount = (() => {
    if (!coupon.applied) return 0;
    const rule = coupon.applied;
    if (rule.expiresAt && new Date(rule.expiresAt) < new Date()) return 0;
    if (rule.minOrder && totalPrice < rule.minOrder) return 0;
    if (rule.type === 'percent') {
      const d = Math.round(totalPrice * rule.value / 100);
      return rule.maxDiscount ? Math.min(d, rule.maxDiscount) : d;
    }
    return Math.min(rule.value, totalPrice);
  })();
  const finalTotalPrice = Math.max(0, totalPrice - couponDiscount);

  const handleAddToCart = () => {
    const accountLabel = hasAccountTypes
      ? ` | ${lang === 'bn' ? currentVariation!.accountTypes![selectedAccountType].label : currentVariation!.accountTypes![selectedAccountType].labelEn}`
      : '';
    for (let i = 0; i < quantity; i++) {
      addToCart({
        id: Number(id) || 1,
        name: product.name + (product.variations ? ` (${lang === 'bn' ? product.variations[selectedVariation].label : product.variations[selectedVariation].labelEn}${accountLabel})` : ''),
        price: currentPrice,
        originalPrice: currentOriginalPrice,
        image: product.image,
      });
    }
    toast({
      title: lang === 'bn' ? 'কার্টে যোগ হয়েছে!' : 'Added to Cart!',
      description: `${product.name} × ${quantity}`,
    });
  };

  return (
    <MainLayout>
      <SeoHead title={product.name} page="product" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 pb-28 md:pb-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-6">
          <Link to="/" className="hover:text-primary transition-colors">{lang === 'bn' ? 'হোম' : 'Home'}</Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-primary transition-colors">{lang === 'bn' ? 'প্রোডাক্ট' : 'Products'}</Link>
          <span>/</span>
          <span className="text-primary">{product.name}</span>
        </div>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* Image */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <div className="aspect-square rounded-2xl bg-card border border-border/30 overflow-hidden">
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
            </div>
          </motion.div>

          {/* Details */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">

            {/* Product Title */}
            <div>
              {(lang === 'bn' ? product.badge : product.badgeEn) && (
                <span className="inline-block px-3 py-1 text-xs font-semibold rounded-full bg-primary/20 text-primary mb-3">
                  {lang === 'bn' ? product.badge : product.badgeEn}
                </span>
              )}
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{product.name}</h1>
              {/* Features as inline badges under title */}
              {(lang === 'bn' ? product.features : product.featuresEn).length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {(lang === 'bn' ? product.features : product.featuresEn).map((f, i) => (
                    <span key={i} className="inline-flex items-center gap-1 text-xs bg-secondary/60 border border-border/30 rounded-full px-2.5 py-1 text-foreground">
                      <Check className="w-3 h-3 text-green-400 shrink-0" />{f}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'fill-yellow-400 text-yellow-400' : 'fill-muted text-muted'}`} />
                ))}
              </div>
              <span className="text-sm font-medium text-foreground">{product.rating}</span>
              <span className="text-sm text-muted-foreground">({product.reviews} {lang === 'bn' ? 'রিভিউ' : 'reviews'})</span>
            </div>

            {/* Price Box */}
            <div className="bg-secondary/50 border border-border/30 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{lang === 'bn' ? 'মূল্য বিবরণী' : 'Price Details'}</span>
                {/* Quantity controls */}
                <div className="flex items-center gap-2 border border-border/30 rounded-lg px-2 py-1">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-6 h-6 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  >-</button>
                  <span className="text-sm font-medium w-6 text-center text-foreground">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => Math.min(10, q + 1))}
                    className="w-6 h-6 flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                  >+</button>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">{lang === 'bn' ? 'একক:' : 'Unit:'}</span>
                <span className="font-semibold text-foreground">{formatPrice(currentPrice)}</span>
                <span className="text-sm text-muted-foreground line-through">{formatPrice(currentOriginalPrice)}</span>
                <span className="text-xs font-bold text-destructive px-2 py-0.5 bg-destructive/10 rounded">{discount}% {lang === 'bn' ? 'ছাড়' : 'off'}</span>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-border/20">
                <span className="text-sm text-muted-foreground">{lang === 'bn' ? 'মোট:' : 'Total:'}</span>
                <span className="text-2xl font-bold text-foreground">{formatPrice(finalTotalPrice)}</span>
                {couponDiscount > 0 && (
                  <span className="text-sm text-green-400 font-medium">(-{formatPrice(couponDiscount)})</span>
                )}
              </div>
            </div>

            {/* Variations */}
            {product.variations && product.variations.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-semibold text-foreground">{lang === 'bn' ? 'প্যাকেজ নির্বাচন করুন' : 'Select Package'}</p>
                <div className="grid gap-2">
                  {productVariations.map((v, i) => (
                    <button
                      key={i}
                      onClick={() => { setSelectedVariation(i); setSelectedAccountType(0); setQuantity(1); }}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 text-sm transition-all ${
                        selectedVariation === i
                          ? 'border-primary bg-primary/10 text-foreground'
                          : 'border-border/30 bg-secondary/30 text-muted-foreground hover:border-primary/40 hover:bg-secondary/50'
                      }`}
                    >
                      <span className="font-medium">{lang === 'bn' ? v.label : v.labelEn}</span>
                      <div className="flex items-center gap-2">
                        {v.originalPrice > v.price && (
                          <span className="text-xs line-through text-muted-foreground">{formatPrice(v.originalPrice)}</span>
                        )}
                        <span className="font-bold text-foreground">{formatPrice(v.price)}</span>
                        {selectedVariation === i && <Check className="w-4 h-4 text-primary" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Account Type Selection */}
            {hasAccountTypes && (
              <div className="space-y-2">
                <p className="text-sm font-semibold text-foreground">{lang === 'bn' ? 'একাউন্ট টাইপ নির্বাচন করুন' : 'Select Account Type'}</p>
                <div className="grid grid-cols-2 gap-2">
                  {currentVariation!.accountTypes!.map((at, i) => (
                    <button
                      key={i}
                      onClick={() => { setSelectedAccountType(i); setQuantity(1); }}
                      className={`relative flex flex-col items-center gap-1 rounded-xl border-2 px-3 py-3 text-sm transition-all cursor-pointer ${
                        selectedAccountType === i
                          ? 'border-primary bg-primary/10 text-foreground'
                          : 'border-border/30 bg-secondary/30 text-muted-foreground hover:border-primary/40'
                      }`}
                    >
                      {selectedAccountType === i && (
                        <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-primary-foreground" />
                        </span>
                      )}
                      <span className="font-medium text-xs">{lang === 'bn' ? at.label : at.labelEn}</span>
                      <span className="font-bold text-foreground">{formatPrice(at.price)}</span>
                      <span className="text-[10px] line-through text-muted-foreground">{formatPrice(at.originalPrice)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Email Access Input — only for products that require it */}
            {dbProduct?.requires_email_access && (
              <div className="space-y-2">
                <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                  📧 {lang === 'bn' ? 'অ্যাক্সেস ইমেইল' : 'Access Email'}
                </p>
                <input
                  type="email"
                  value={accessEmail}
                  onChange={e => setAccessEmail(e.target.value)}
                  placeholder={lang === 'bn' ? 'কোন ইমেইলে অ্যাক্সেস নেবেন?' : 'Which email to receive access?'}
                  className="w-full bg-secondary/50 border border-border/30 rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
                />
                <p className="text-xs text-muted-foreground">এই ইমেইলে আপনার প্রোডাক্ট অ্যাক্সেস পাঠানো হবে।</p>
              </div>
            )}

            {/* Coupon Input */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-primary" />
                {lang === 'bn' ? 'কুপন কোড' : 'Coupon Code'}
              </p>
              {coupon.applied ? (
                <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 rounded-xl px-4 py-3">
                  <Check className="w-4 h-4 text-green-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-green-400">{coupon.applied.code}</p>
                    <p className="text-[11px] text-green-400/80">{lang === 'bn' ? coupon.applied.label : coupon.applied.labelEn}</p>
                  </div>
                  <button onClick={removeCoupon} className="p-1 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder={lang === 'bn' ? 'কুপন কোড লিখুন...' : 'Enter coupon code...'}
                    className="flex-1 bg-secondary/50 border border-border/30 rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
                  />
                  <button
                    onClick={() => {
                      if (couponInput.trim()) {
                        applyCoupon(couponInput);
                        setCouponInput('');
                      }
                    }}
                    className="px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 transition-colors"
                  >
                    {lang === 'bn' ? 'যোগ করুন' : 'Apply'}
                  </button>
                </div>
              )}
              {coupon.error && !coupon.applied && (
                <p className="text-xs text-destructive">{lang === 'bn' ? coupon.error : coupon.errorEn}</p>
              )}
            </div>


            <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3">
              <div className="mb-2 flex items-center justify-center gap-1 text-[11px] font-semibold text-destructive sm:justify-start">
                <span>{lang === 'bn' ? 'অফার শেষ হতে বাকি!' : 'Offer ends soon!'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-destructive" />
                <div className="flex flex-1 items-center gap-2 sm:gap-3">
                  {[
                    { val: String(countdown.h).padStart(2, '0'), label: lang === 'bn' ? 'ঘন্টা' : 'Hours' },
                    { val: String(countdown.m).padStart(2, '0'), label: lang === 'bn' ? 'মিনিট' : 'Minutes' },
                    { val: String(countdown.s).padStart(2, '0'), label: lang === 'bn' ? 'সেকেন্ড' : 'Seconds' },
                  ].map((t, i) => (
                    <div
                      key={i}
                      className="flex min-w-[56px] flex-1 flex-col items-center rounded-lg bg-destructive px-2 py-2 text-center text-destructive-foreground sm:min-w-[64px] sm:flex-none"
                    >
                      <span className="text-base font-bold leading-none sm:text-lg">{t.val}</span>
                      <span className="mt-1 text-[10px] leading-none text-destructive-foreground/90">{t.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>



            {/* Trust badges */}
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5 text-green-400" /> {lang === 'bn' ? '১০০% অরিজিনাল' : '100% Original'}</span>
              <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-yellow-400" /> {lang === 'bn' ? 'তাৎক্ষণিক ডেলিভারি' : 'Instant Delivery'}</span>
              <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5 text-yellow-400" /> {product.sold}+ Sold</span>
            </div>

            {/* Buy Button - Desktop */}
            <div className="hidden md:block">
              <Button onClick={() => setOrderOpen(true)} size="lg" className="w-full gradient-bg text-primary-foreground border-0 h-12 text-base glow">
                <Zap className="w-4 h-4 mr-2" />
                {lang === 'bn' ? '⚡ এখনই কিনুন' : '⚡ Order Now'}
              </Button>
              <Button onClick={handleAddToCart} size="lg" variant="outline" className="w-full mt-2 h-11 border-border/50">
                <ShoppingCart className="w-4 h-4 mr-2" />
                {lang === 'bn' ? 'কার্টে যোগ করুন' : 'Add to Cart'}
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Detailed Description */}
        <div className="mt-12 space-y-8">
          <div className="bg-card border border-border/30 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
              <span className="w-1 h-6 bg-primary rounded-full" />
              {lang === 'bn' ? 'বিস্তারিত বিবরণ' : 'Detailed Description'}
            </h2>
            <div className="text-sm text-muted-foreground leading-relaxed rich-content"
              dangerouslySetInnerHTML={{ __html: (lang === 'bn' ? product.desc : product.descEn) || '' }}
            />
          </div>

          {/* FAQ */}
          <div className="bg-card border border-border/30 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <span className="w-1 h-6 bg-primary rounded-full" />
              {lang === 'bn' ? 'সাধারণ প্রশ্নোত্তর' : 'FAQ'}
            </h2>
            <div className="space-y-2">
              {product.faq.map((item, i) => (
                <div key={i} className="border border-border/20 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full flex items-center justify-between p-4 text-sm font-medium text-foreground hover:bg-secondary/30 transition-colors"
                  >
                    {lang === 'bn' ? item.q : item.qEn}
                    {openFaq === i ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </button>
                  {openFaq === i && (
                    <div className="px-4 pb-4 text-sm text-muted-foreground">
                      {lang === 'bn' ? item.a : item.aEn}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Customer Reviews */}
          <div className="bg-card border border-border/30 rounded-2xl p-6" id="reviews">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                <span className="w-1 h-6 bg-primary rounded-full" />
                {lang === 'bn' ? 'কাস্টমার রিভিউ' : 'Customer Reviews'}
              </h2>
            </div>

            {/* Rating Summary Chart */}
            {(() => {
              const allR = reviews.length > 0 ? reviews : customerReviews;
              const total = allR.length || product.reviews || 0;
              const counts = [5,4,3,2,1].map(star => ({
                star,
                count: allR.filter((r: any) => (r.rating || 5) === star).length,
              }));
              const avgRating = allR.length > 0
                ? (allR.reduce((s: number, r: any) => s + (r.rating || 5), 0) / allR.length).toFixed(1)
                : product.rating?.toFixed(1) || '4.5';
              return (
                <div className="flex gap-6 mb-6 p-4 bg-secondary/30 rounded-xl">
                  <div className="text-center">
                    <p className="text-4xl font-bold text-foreground">{avgRating}</p>
                    <div className="flex gap-0.5 justify-center my-1">
                      {[...Array(5)].map((_, i) => <Star key={i} className={`w-3.5 h-3.5 ${i < Math.round(Number(avgRating)) ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`} />)}
                    </div>
                    <p className="text-xs text-muted-foreground">{total} {lang === 'bn' ? 'রিভিউ' : 'reviews'}</p>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {counts.map(({ star, count }) => (
                      <div key={star} className="flex items-center gap-2 text-xs">
                        <span className="text-muted-foreground w-4">{star}★</span>
                        <div className="flex-1 bg-secondary rounded-full h-2 overflow-hidden">
                          <div className="h-full bg-yellow-400 rounded-full transition-all" style={{ width: total > 0 ? `${Math.round((count / total) * 100)}%` : '0%' }} />
                        </div>
                        <span className="text-muted-foreground w-6 text-right">{count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Review Submit Form */}
            <div className="border border-border/20 rounded-xl p-4 mb-5 space-y-3">
              <p className="text-sm font-medium text-foreground">{lang === 'bn' ? 'আপনার রিভিউ দিন' : 'Write a Review'}</p>
              <div className="flex items-center gap-1">
                <span className="text-xs text-muted-foreground mr-1">{lang === 'bn' ? 'রেটিং:' : 'Rating:'}</span>
                {[1,2,3,4,5].map(i => (
                  <Star key={i} onClick={() => setReviewRating(i)}
                    className={`w-5 h-5 cursor-pointer transition-colors ${i <= reviewRating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/40'}`} />
                ))}
              </div>
              <input value={reviewName} onChange={e => setReviewName(e.target.value)}
                placeholder={lang === 'bn' ? 'আপনার নাম' : 'Your Name'}
                className="w-full bg-secondary/50 border border-border/30 rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50" />
              <textarea value={reviewText} onChange={e => setReviewText(e.target.value)}
                placeholder={lang === 'bn' ? 'আপনার অভিজ্ঞতা লিখুন...' : 'Write your experience...'}
                rows={3} className="w-full bg-secondary/50 border border-border/30 rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50 resize-none" />
              <Button size="sm" disabled={submittingReview || !reviewName.trim() || !reviewText.trim()}
                onClick={async () => {
                  if (!dbProduct?.id) return;
                  setSubmittingReview(true);
                  const { error } = await supabase.from('product_reviews').insert({
                    product_id: dbProduct.id,
                    reviewer_name: reviewName.trim(),
                    rating: reviewRating,
                    review_text: reviewText.trim(),
                    is_approved: false,
                  });
                  if (!error) {
                    toast({ title: lang === 'bn' ? 'রিভিউ জমা হয়েছে! অনুমোদনের পর দেখাবে।' : 'Review submitted! Will show after approval.' });
                    setReviewName(''); setReviewText(''); setReviewRating(5);
                  }
                  setSubmittingReview(false);
                }}
                className="gradient-bg text-primary-foreground border-0">
                <MessageSquare className="w-3 h-3 mr-1" />
                {submittingReview ? '...' : (lang === 'bn' ? 'রিভিউ জমা দিন' : 'Submit Review')}
              </Button>
            </div>

            {/* Reviews List — 5 at a time */}
            {(() => {
              const allReviews = reviews.length > 0 ? reviews : customerReviews;
              const visibleReviews = allReviews.slice(0, reviewsVisible);
              return (
                <div className="space-y-3">
                  {visibleReviews.map((r: any, i: number) => (
                    <div key={i} className="flex items-start gap-3 border border-border/10 rounded-xl p-3">
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                        {(r.reviewer_name || (lang === 'bn' ? r.name : r.nameEn) || '?').charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-foreground">{r.reviewer_name || (lang === 'bn' ? r.name : r.nameEn)}</p>
                            <p className="text-xs text-muted-foreground">{r.created_at ? new Date(r.created_at).toLocaleDateString('bn-BD') : (lang === 'bn' ? r.time : r.timeEn)}</p>
                          </div>
                          <div className="flex gap-0.5">
                            {[...Array(r.rating)].map((_, j) => <Star key={j} className="w-3 h-3 fill-yellow-400 text-yellow-400" />)}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{r.review_text || (lang === 'bn' ? r.text : r.textEn)}</p>
                      </div>
                    </div>
                  ))}
                  <div className="flex gap-3 justify-center mt-2">
                    {allReviews.length > reviewsVisible && (
                      <button onClick={() => setReviewsVisible(v => v + 5)}
                        className="text-sm text-primary hover:underline py-2 px-4 border border-primary/30 rounded-lg hover:bg-primary/5 transition-colors">
                        {lang === 'bn' ? `আরো ${Math.min(5, allReviews.length - reviewsVisible)}টি রিভিউ দেখুন` : `Show ${Math.min(5, allReviews.length - reviewsVisible)} more`}
                      </button>
                    )}
                    {reviewsVisible > 5 && (
                      <button onClick={() => setReviewsVisible(5)}
                        className="text-sm text-muted-foreground hover:text-foreground py-2 px-4 border border-border/30 rounded-lg hover:bg-secondary/50 transition-colors">
                        {lang === 'bn' ? 'রিভিউ বন্ধ করুন' : 'Show less'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Mobile floating bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-card/95 backdrop-blur-lg border-t border-border/50 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-xs text-muted-foreground">{lang === 'bn' ? 'মোট মূল্য' : 'Total'}</span>
          <span className="text-xl font-bold text-foreground">{formatPrice(finalTotalPrice)}</span>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleAddToCart} size="sm" variant="outline" className="h-10 px-3 border-border/50">
            <ShoppingCart className="w-4 h-4" />
          </Button>
          <Button onClick={() => setOrderOpen(true)} size="sm" className="gradient-bg text-primary-foreground border-0 h-10 px-5 glow">
            <Zap className="w-4 h-4 mr-1" />
            {lang === 'bn' ? 'অর্ডার করুন' : 'Order Now'}
          </Button>
        </div>
      </div>

      <OrderDialog
        open={orderOpen}
        onOpenChange={setOrderOpen}
        productName={product.name + (productVariations.length > 0 ? ` (${lang === 'bn' ? productVariations[selectedVariation]?.label : productVariations[selectedVariation]?.labelEn})` : '')}
        price={finalTotalPrice}
        originalPrice={currentOriginalPrice * quantity}
        accessEmail={accessEmail || undefined}
        downloadUrl={dbProduct?.download_url || undefined}
        requiresEmailAccess={dbProduct?.requires_email_access || false}
      />
    </MainLayout>
  );
};

export default ProductDetail;
