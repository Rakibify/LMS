import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { CartProvider } from "@/contexts/CartContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { useGeneralSettings } from "@/hooks/useSiteSettings";
import { useSeoSettings } from "@/hooks/useSeoSettings";
import { supabase } from "@/integrations/supabase/client";
import Index from "./pages/Index";
import Shop from "./pages/Shop";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import Learn from "./pages/Learn";
import Auth from "./pages/Auth";
import MyAccount from "./pages/MyAccount";
import Admin from "./pages/Admin";
import ProductDetail from "./pages/ProductDetail";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Legal from "./pages/Legal";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import NotFound from "./pages/NotFound";
import ThankYou from "./pages/ThankYou";
import DynamicPage from "./pages/DynamicPage";
import Cart from "./pages/Cart";
import TrackOrder from "./pages/TrackOrder";
import HowToBuy from "./pages/HowToBuy";
import SaleBooster from "./components/home/SaleBooster";
import ScrollToTop from "./components/ScrollToTop";
import FacebookPixel from "./components/FacebookPixel";
import { ErrorBoundary } from "./components/ErrorBoundary";

const queryClient = new QueryClient();

const DarkModeApplier = () => {
  const { settings } = useGeneralSettings();
  useEffect(() => {
    const stored = localStorage.getItem('theme_preference');
    if (stored) {
      // User manually chose, respect that
      if (stored === 'light') document.documentElement.classList.add('light');
      else document.documentElement.classList.remove('light');
    } else {
      // Apply admin default
      if (settings.dark_mode_default === false) document.documentElement.classList.add('light');
      else document.documentElement.classList.remove('light');
    }
  }, [settings.dark_mode_default]);
  return null;
};

const applyFavicon = (url: string) => {
  if (!url) return;
  let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.href = url;
  link.type = url.match(/\.svg(\?|$)/) ? 'image/svg+xml' : 'image/x-icon';
};

// Apply cached favicon immediately on module load (before React renders)
const _cachedFavicon = localStorage.getItem('site_favicon_url');
if (_cachedFavicon) applyFavicon(_cachedFavicon);

const FaviconApplier = () => {
  const { seoSettings } = useSeoSettings();
  useEffect(() => {
    const url = seoSettings.favicon_url;
    if (!url) return;
    applyFavicon(url);
    localStorage.setItem('site_favicon_url', url);
  }, [seoSettings.favicon_url]);
  return null;
};

// Loads critical settings before rendering anything — no flash of defaults
const AppLoader = ({ children }: { children: React.ReactNode }) => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Fetch general + seo settings in parallel before showing UI
    Promise.all([
      supabase.from('site_settings').select('value').eq('key', 'general_settings').maybeSingle(),
      supabase.from('site_settings').select('value').eq('key', 'seo_settings').maybeSingle(),
    ]).then(([{ data: gs }, { data: seo }]) => {
      if (gs?.value) localStorage.setItem('site_general_settings', JSON.stringify(gs.value));
      if (seo?.value) {
        const favicon = (seo.value as any)?.favicon_url;
        if (favicon) {
          localStorage.setItem('site_favicon_url', favicon);
          applyFavicon(favicon);
        }
      }
      setReady(true);
    }).catch(() => setReady(true)); // on error, show anyway
  }, []);

  if (!ready) return null;
  return <>{children}</>;
};

const App = () => (
  <HelmetProvider>
  <QueryClientProvider client={queryClient}>
    <AppLoader>
    <LanguageProvider>
      <AuthProvider>
        <CartProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <DarkModeApplier />
              <FaviconApplier />
              <ScrollToTop />
              <SaleBooster />
              <FacebookPixel />
              <Routes>
                <Route path="/" element={<ErrorBoundary><Index /></ErrorBoundary>} />
                <Route path="/shop" element={<ErrorBoundary><Shop /></ErrorBoundary>} />
                <Route path="/courses" element={<ErrorBoundary><Courses /></ErrorBoundary>} />
                <Route path="/course/:slug" element={<ErrorBoundary><CourseDetail /></ErrorBoundary>} />
                <Route path="/learn/:slug" element={<ErrorBoundary><Learn /></ErrorBoundary>} />
                <Route path="/auth" element={<ErrorBoundary><Auth /></ErrorBoundary>} />
                <Route path="/my-account" element={<ErrorBoundary><MyAccount /></ErrorBoundary>} />
                <Route path="/admin" element={<ErrorBoundary><Admin /></ErrorBoundary>} />
                <Route path="/product/:id" element={<ErrorBoundary><ProductDetail /></ErrorBoundary>} />
                <Route path="/about" element={<ErrorBoundary><About /></ErrorBoundary>} />
                <Route path="/contact" element={<ErrorBoundary><Contact /></ErrorBoundary>} />
                <Route path="/privacy-policy" element={<ErrorBoundary><Legal /></ErrorBoundary>} />
                <Route path="/terms" element={<ErrorBoundary><Legal /></ErrorBoundary>} />
                <Route path="/refund-policy" element={<ErrorBoundary><Legal /></ErrorBoundary>} />
                <Route path="/delivery-policy" element={<ErrorBoundary><Legal /></ErrorBoundary>} />
                <Route path="/blog" element={<ErrorBoundary><Blog /></ErrorBoundary>} />
                <Route path="/blog/:slug" element={<ErrorBoundary><BlogPost /></ErrorBoundary>} />
                <Route path="/thank-you" element={<ErrorBoundary><ThankYou /></ErrorBoundary>} />
                <Route path="/cart" element={<ErrorBoundary><Cart /></ErrorBoundary>} />
                <Route path="/track-order" element={<ErrorBoundary><TrackOrder /></ErrorBoundary>} />
                <Route path="/how-to-buy" element={<ErrorBoundary><HowToBuy /></ErrorBoundary>} />
                <Route path="/page/:slug" element={<ErrorBoundary><DynamicPage /></ErrorBoundary>} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </CartProvider>
      </AuthProvider>
    </LanguageProvider>
    </AppLoader>
  </QueryClientProvider>
  </HelmetProvider>
);

export default App;
