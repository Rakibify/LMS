import MainLayout from '@/components/layout/MainLayout';
import SeoHead from '@/components/SeoHead';
import { useCourses } from '@/hooks/useCourses';
import { useProducts } from '@/hooks/useProducts';
import { useLanguage } from '@/contexts/LanguageContext';
import { Loader2 } from 'lucide-react';

import DarkHeroSection from '@/components/home/dark/DarkHeroSection';
import DarkCourseGrid from '@/components/home/dark/DarkCourseGrid';
import DarkDigitalProductsGrid from '@/components/home/dark/DarkDigitalProductsGrid';
import { useGeneralSettings } from '@/hooks/useSiteSettings';
import { supabase } from '@/integrations/supabase/client';
import { useState, useEffect } from 'react';

const Index = () => {
  const { lang } = useLanguage();
  const { data: courses, isLoading: isCoursesLoading } = useCourses();
  const { products, loading: isProductsLoading } = useProducts();
  const { settings } = useGeneralSettings();

  const [homeProductIds, setHomeProductIds] = useState<string[]>([]);
  const [homeCourseIds, setHomeCourseIds] = useState<string[]>([]);
  const [loadingHomeProducts, setLoadingHomeProducts] = useState(true);
  
  useEffect(() => {
    supabase.from('site_settings').select('key, value').in('key', ['home_products', 'home_courses']).then(({ data }) => {
      if (data) {
        const prodData = data.find(d => d.key === 'home_products');
        const courseData = data.find(d => d.key === 'home_courses');
        if (prodData?.value) setHomeProductIds(prodData.value as string[]);
        if (courseData?.value) setHomeCourseIds(courseData.value as string[]);
      }
      setLoadingHomeProducts(false);
    });
  }, []);

  // Filter digital products
  let digitalProducts = [];
  if (homeProductIds.length > 0) {
    // If specific products are selected for home page, show ONLY those
    digitalProducts = products.filter(p => homeProductIds.includes(p.id));
    
    // Sort them exactly as they were ordered in homeProductIds
    digitalProducts.sort((a, b) => homeProductIds.indexOf(a.id) - homeProductIds.indexOf(b.id));
  } else {
    // Fallback to automatic digital products selection if no specific ones selected
    digitalProducts = products.filter(p => 
      p.delivery_type === 'digital' || 
      (p.category && p.category.toLowerCase().includes('digital')) || 
      (p.category && p.category.toLowerCase().includes('software')) ||
      (p.category && p.category.toLowerCase().includes('theme'))
    );
    
    if (digitalProducts.length === 0) {
      digitalProducts = [...products];
    }
    digitalProducts = digitalProducts.slice(0, 10); // Take top 10 for the grid
  }

  const isLoading = isCoursesLoading || isProductsLoading || loadingHomeProducts;

  // Filter popular courses based on home_courses setting
  let popularCourses = [];
  if (homeCourseIds.length > 0 && courses) {
    popularCourses = courses.filter(c => homeCourseIds.includes(c.id));
    popularCourses.sort((a, b) => homeCourseIds.indexOf(a.id) - homeCourseIds.indexOf(b.id));
  } else {
    popularCourses = courses ? courses.slice(0, 3) : [];
  }
  
  const allCourses = courses || [];

  return (
    <MainLayout>
      <SeoHead page="home" />
      
      {/* 
        We wrap the entire home content in a dark background container 
        to ensure seamless dark theme integration.
      */}
      <div className="premium-bg min-h-screen">
        {(() => {
          const isDark = typeof window !== 'undefined' && document.documentElement.classList.contains('dark');
          const customHtmlLight = settings?.general_settings?.hero_custom_html_light || settings?.hero_custom_html || '';
          const customHtmlDark = settings?.general_settings?.hero_custom_html_dark || customHtmlLight;
          const customHtml = isDark ? customHtmlDark : customHtmlLight;
          
          if (settings?.general_settings?.hero_type === 'custom_html' && customHtml) {
            return <div dangerouslySetInnerHTML={{ __html: customHtml }} />;
          }
          
          if (settings?.hero_custom_html && !settings?.general_settings?.hero_type) {
            // Backward compatibility
            return <div dangerouslySetInnerHTML={{ __html: settings.hero_custom_html }} />;
          }
          
          return <DarkHeroSection />;
        })()}
        
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
          </div>
        ) : (
          <>
            <DarkCourseGrid 
              title={settings?.general_settings?.popular_courses_title || (lang === "bn" ? "শীর্ষ জনপ্রিয় কোর্স" : "Top Popular Courses")} 
              courses={popularCourses} 
              columns={3}
            />
            
            <DarkCourseGrid 
              title={lang === "bn" ? "আমাদের সকল কোর্স" : "All Courses"} 
              courses={allCourses} 
              viewAllLink="/courses"
              columns={4}
            />
            
            <DarkDigitalProductsGrid 
              products={digitalProducts} 
              title={settings?.general_settings?.digital_products_title}
              subtitle={settings?.general_settings?.digital_products_subtitle}
            />
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default Index;
