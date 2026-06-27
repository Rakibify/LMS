import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Helmet } from 'react-helmet-async';
import { useCourses } from '@/hooks/useCourses';
import RichTextEditor from '@/components/RichTextEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  LayoutDashboard, Package, Users, Settings, LogOut, Loader2, RefreshCw,
  TrendingUp, DollarSign, ShoppingCart, Clock, CheckCircle, XCircle, Truck,
  Search, ChevronLeft, ChevronRight, ChevronDown, Eye, Menu, X, Plus, Pencil, Trash2, Save, Image as ImageIcon, Tags,
  Mail, Globe, CreditCard, Key, Smartphone, Wallet, Download, Calendar, CheckSquare, Flame, Timer, Play, Upload, Send, Star, BookOpen, Code, MessageCircle
} from 'lucide-react';
// @ts-ignore
import * as XLSX from 'xlsx';
import { invalidateSiteSettings } from '@/hooks/useSiteSettings';
import { invalidateFooterSettings, defaultFooterSettings } from '@/hooks/useFooterSettings';
import { invalidateSeoSettings, invalidateSeoSettingsAndNotify, defaultSeoSettings, emptyPageSeo } from '@/hooks/useSeoSettings';
import { invalidateCustomSections } from '@/hooks/useCustomSections';
import type { CustomSection } from '@/components/home/CustomProductSection';
import ImageUpload from '@/components/ImageUpload';
import { toast } from 'sonner';
import PageEditor from '@/components/admin/PageEditor';
import MenuManager from '@/components/admin/MenuManager';
import CourseManager from '@/components/admin/CourseManager';
import InstructorManager from '@/components/admin/InstructorManager';
import AboutPageSettings from '@/components/admin/AboutPageSettings';
import AiChatSettings from '@/components/admin/AiChatSettings';
import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

type AdminTab = 'dashboard' | 'orders' | 'customers' | 'products' | 'categories' | 'blog' | 'pages' | 'marketing' | 'settings' | 'reviews' | 'courses' | 'instructors';

interface ProductForm {
  name: string;
  name_bn: string;
  slug: string;
  description: string;
  price: string;
  original_price: string;
  category: string;
  image_url: string;
  features: string;
  is_active: boolean;
  is_featured: boolean;
  stock: string;
  download_url: string;
  delivery_type: string;
  badge: string;
  rating: string;
  reviews: string;
  sold: string;
  requires_email_access: boolean;
  variations: { name: string; name_bn: string; price: string; original_price: string }[];
}

const emptyProductForm: ProductForm = {
  name: '', name_bn: '', slug: '', description: '', price: '', original_price: '',
  category: 'general', image_url: '', features: '', is_active: true,
  is_featured: false, stock: '-1', download_url: '', delivery_type: 'auto',
  badge: '', rating: '4.5', reviews: '0', sold: '0',
  requires_email_access: false, variations: [],
};

const ReviewsManager = ({ products, supabase }: { products: any[]; supabase: any }) => {
  const [tab, setTab] = useState<'pending' | 'all' | 'add'>('all');
  const [pendingList, setPendingList] = useState<any[]>([]);
  const [allList, setAllList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  // Filters
  const [searchText, setSearchText] = useState('');
  const [filterProduct, setFilterProduct] = useState('');
  const [filterDateFrom, setFilterDateFrom] = useState('');
  const [filterDateTo, setFilterDateTo] = useState('');
  const [filterRating, setFilterRating] = useState('');
  // Bulk select
  const [selected, setSelected] = useState<Set<string>>(new Set());
  // Add form
  const [selectedProduct, setSelectedProduct] = useState('');
  const [newReview, setNewReview] = useState({ name: '', text: '', rating: 5 });
  const [saving, setSaving] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    const [{ data: pending }, { data: approved }] = await Promise.all([
      supabase.from('product_reviews').select('*, products(name)').eq('is_approved', false).order('created_at', { ascending: false }),
      supabase.from('product_reviews').select('*, products(name)').eq('is_approved', true).order('created_at', { ascending: false }),
    ]);
    setPendingList(pending || []);
    setAllList(approved || []);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const approve = async (id: string) => {
    await supabase.from('product_reviews').update({ is_approved: true }).eq('id', id);
    toast.success('অনুমোদন হয়েছে'); fetchAll();
  };
  const remove = async (id: string) => {
    await supabase.from('product_reviews').delete().eq('id', id);
    toast.success('ডিলিট হয়েছে'); setSelected(s => { const n = new Set(s); n.delete(id); return n; }); fetchAll();
  };
  const bulkDelete = async () => {
    if (selected.size === 0) return;
    if (!confirm(`${selected.size}টি রিভিউ ডিলিট করবেন?`)) return;
    await supabase.from('product_reviews').delete().in('id', Array.from(selected));
    toast.success(`${selected.size}টি রিভিউ ডিলিট হয়েছে`); setSelected(new Set()); fetchAll();
  };
  const bulkApprove = async () => {
    if (selected.size === 0) return;
    await supabase.from('product_reviews').update({ is_approved: true }).in('id', Array.from(selected));
    toast.success(`${selected.size}টি রিভিউ অনুমোদন হয়েছে`); setSelected(new Set()); fetchAll();
  };
  const addReview = async () => {
    if (!selectedProduct || !newReview.name || !newReview.text) { toast.error('সব তথ্য দিন'); return; }
    setSaving(true);
    await supabase.from('product_reviews').insert({ product_id: selectedProduct, reviewer_name: newReview.name, review_text: newReview.text, rating: newReview.rating, is_approved: true });
    toast.success('রিভিউ যোগ হয়েছে'); setNewReview({ name: '', text: '', rating: 5 }); fetchAll(); setSaving(false);
  };

  const applyFilters = (list: any[]) => list.filter(r => {
    if (searchText && !r.reviewer_name?.toLowerCase().includes(searchText.toLowerCase()) && !r.review_text?.toLowerCase().includes(searchText.toLowerCase())) return false;
    if (filterProduct && r.product_id !== filterProduct) return false;
    if (filterRating && String(r.rating) !== filterRating) return false;
    if (filterDateFrom && new Date(r.created_at) < new Date(filterDateFrom)) return false;
    if (filterDateTo && new Date(r.created_at) > new Date(filterDateTo + 'T23:59:59')) return false;
    return true;
  });

  const currentList = tab === 'pending' ? applyFilters(pendingList) : applyFilters(allList);

  const toggleSelect = (id: string) => setSelected(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => {
    if (selected.size === currentList.length) setSelected(new Set());
    else setSelected(new Set(currentList.map((r: any) => r.id)));
  };

  const ReviewRow = ({ r }: { r: any }) => (
    <div className={`p-4 rounded-xl border transition-all ${selected.has(r.id) ? 'bg-primary/5 border-primary/40' : 'bg-card border-border/30'}`}>
      <div className="flex items-start gap-3">
        <input type="checkbox" checked={selected.has(r.id)} onChange={() => toggleSelect(r.id)} className="mt-1 accent-primary w-4 h-4 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <p className="text-sm font-semibold text-foreground">{r.reviewer_name}</p>
              <p className="text-xs text-muted-foreground">{r.products?.name || '—'} • {new Date(r.created_at).toLocaleDateString('bn-BD')}</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">{[...Array(r.rating||5)].map((_:any,j:number)=><Star key={j} className="w-3 h-3 fill-yellow-400 text-yellow-400"/>)}</div>
              {tab === 'pending' && <Button size="sm" onClick={() => approve(r.id)} className="h-6 text-[10px] px-2 bg-green-500 hover:bg-green-600 text-white border-0">✓ অনুমোদন</Button>}
              <Button size="sm" variant="destructive" onClick={() => remove(r.id)} className="h-6 text-[10px] px-2">✕</Button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{r.review_text}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-2 flex-wrap items-center justify-between">
        <div className="flex gap-2">
          {[
            { id: 'all', label: `✅ অনুমোদিত (${allList.length})` },
            { id: 'pending', label: `⏳ পেন্ডিং (${pendingList.length})` },
            { id: 'add', label: '➕ নতুন' },
          ].map(t => (
            <button key={t.id} onClick={() => { setTab(t.id as any); setSelected(new Set()); }}
              className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${tab === t.id ? 'bg-primary text-primary-foreground' : 'bg-secondary/50 text-muted-foreground hover:text-foreground'}`}>
              {t.label}
            </button>
          ))}
        </div>
        <Button size="sm" variant="ghost" onClick={fetchAll} className="h-8 text-xs gap-1">
          <RefreshCw className="w-3 h-3" /> রিফ্রেশ
        </Button>
      </div>

      {tab !== 'add' && (
        <>
          {/* Filters */}
          <div className="rounded-xl bg-card border border-border/30 p-4 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground">🔍 ফিল্টার ও সার্চ</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <Input value={searchText} onChange={e => setSearchText(e.target.value)} placeholder="নাম বা রিভিউ সার্চ..." className="bg-secondary border-border/40 h-8 text-xs" />
              <select value={filterProduct} onChange={e => setFilterProduct(e.target.value)} className="px-3 py-1.5 rounded-lg bg-secondary border border-border/40 text-xs text-foreground">
                <option value="">সব প্রোডাক্ট</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <select value={filterRating} onChange={e => setFilterRating(e.target.value)} className="px-3 py-1.5 rounded-lg bg-secondary border border-border/40 text-xs text-foreground">
                <option value="">সব রেটিং</option>
                {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} ★</option>)}
              </select>
              <div className="flex gap-1">
                <Input type="date" value={filterDateFrom} onChange={e => setFilterDateFrom(e.target.value)} className="bg-secondary border-border/40 h-8 text-xs flex-1" />
                <Input type="date" value={filterDateTo} onChange={e => setFilterDateTo(e.target.value)} className="bg-secondary border-border/40 h-8 text-xs flex-1" />
              </div>
            </div>
            {(searchText || filterProduct || filterRating || filterDateFrom || filterDateTo) && (
              <button onClick={() => { setSearchText(''); setFilterProduct(''); setFilterRating(''); setFilterDateFrom(''); setFilterDateTo(''); }}
                className="text-xs text-primary hover:underline">ফিল্টার ক্লিয়ার করুন</button>
            )}
          </div>

          {/* Bulk actions */}
          {currentList.length > 0 && (
            <div className="flex items-center gap-3 flex-wrap">
              <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                <input type="checkbox" checked={selected.size === currentList.length && currentList.length > 0} onChange={toggleAll} className="accent-primary w-4 h-4" />
                সব সিলেক্ট ({currentList.length}টি)
              </label>
              {selected.size > 0 && (
                <div className="flex gap-2">
                  <span className="text-xs text-primary font-medium">{selected.size}টি সিলেক্ট</span>
                  {tab === 'pending' && <Button size="sm" onClick={bulkApprove} className="h-7 text-xs bg-green-500 hover:bg-green-600 text-white border-0 gap-1"><CheckSquare className="w-3 h-3" /> Bulk অনুমোদন</Button>}
                  <Button size="sm" variant="destructive" onClick={bulkDelete} className="h-7 text-xs gap-1"><Trash2 className="w-3 h-3" /> Bulk ডিলিট</Button>
                </div>
              )}
              <span className="text-xs text-muted-foreground ml-auto">{currentList.length}টি রিভিউ</span>
            </div>
          )}

          {/* List */}
          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
          ) : currentList.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-10">কোনো রিভিউ পাওয়া যায়নি</p>
          ) : (
            <div className="space-y-2">
              {currentList.map((r: any) => <ReviewRow key={r.id} r={r} />)}
            </div>
          )}
        </>
      )}

      {tab === 'add' && (
        <div className="space-y-4 max-w-lg">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">প্রোডাক্ট</Label>
            <select value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-secondary border border-border/40 text-sm text-foreground">
              <option value="">— প্রোডাক্ট সিলেক্ট করুন —</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">রিভিউয়ারের নাম</Label>
            <Input value={newReview.name} onChange={e => setNewReview(p => ({...p, name: e.target.value}))} placeholder="নাম লিখুন" className="bg-secondary border-border/40" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">রেটিং</Label>
            <div className="flex gap-1">
              {[1,2,3,4,5].map(s => <Star key={s} onClick={() => setNewReview(p => ({...p, rating: s}))} className={`w-6 h-6 cursor-pointer ${s <= newReview.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`} />)}
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">রিভিউ</Label>
            <Textarea value={newReview.text} onChange={e => setNewReview(p => ({...p, text: e.target.value}))} placeholder="রিভিউ লিখুন..." className="bg-secondary border-border/40" rows={3} />
          </div>
          <Button onClick={addReview} disabled={saving} className="gradient-bg text-primary-foreground border-0 gap-1.5">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} রিভিউ যোগ করুন
          </Button>
        </div>
      )}
    </div>
  );
};

const Admin = () => {
  const { user, isAdmin, userRole, userPermissions, loading: authLoading, signOut } = useAuth();
  const { lang, formatPrice } = useLanguage();
  const { data: courses = [] } = useCourses();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') as AdminTab) || 'dashboard';
  const setActiveTab = (tab: AdminTab) => {
    setSearchParams(prev => {
      prev.set('tab', tab);
      return prev;
    }, { replace: true });
  };
  const [orders, setOrders] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [loadingCustomers, setLoadingCustomers] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState('all');
  const [customerSearch, setCustomerSearch] = useState('');
  const [usersTab, setUsersTab] = useState<'customers' | 'users' | 'admins'>('customers');
  const [allRoles, setAllRoles] = useState<any[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [addingAdminEmail, setAddingAdminEmail] = useState('');
  const [addingAdminPassword, setAddingAdminPassword] = useState('');
  const [addingAdminName, setAddingAdminName] = useState('');
  const [addingAdminPerms, setAddingAdminPerms] = useState<Record<string, boolean>>({ manage_products: true, manage_orders: true, manage_categories: true, manage_users: false, manage_settings: false, manage_payments: false });
  // Date filter & bulk select
  const [orderDateFrom, setOrderDateFrom] = useState('');
  const [orderDateTo, setOrderDateTo] = useState('');
  const [selectedOrderIds, setSelectedOrderIds] = useState<Set<string>>(new Set());
  const [customerDateFrom, setCustomerDateFrom] = useState('');
  const [customerDateTo, setCustomerDateTo] = useState('');
  const [selectedCustomerIds, setSelectedCustomerIds] = useState<Set<string>>(new Set());
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [editingOrder, setEditingOrder] = useState<any>(null);
  const [savingOrder, setSavingOrder] = useState(false);
  // Products state
  const [products, setProducts] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productSearch, setProductSearch] = useState('');
  const [productForm, setProductForm] = useState<ProductForm>(emptyProductForm);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  // Default reviews for product form
  const [defaultReviews, setDefaultReviews] = useState<{name: string; text: string; rating: number}[]>([]);
  const [productsSubTab, setProductsSubTab] = useState<'list' | 'pending_reviews'>('list');
  const [pendingReviews, setPendingReviews] = useState<any[]>([]);
  // Categories state
  const [adminCategories, setAdminCategories] = useState<any[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [categoryForm, setCategoryForm] = useState({ name: '', name_bn: '', slug: '', image_url: '', badge: '', sort_order: '0', is_active: true });
  const [savingCategory, setSavingCategory] = useState(false);
  // Site Settings state
  const [siteSettings, setSiteSettings] = useState<Record<string, any>>({});
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [savingSettings, setSavingSettings] = useState<string | null>(null);
  // Payment Methods state
  const [paymentMethods, setPaymentMethods] = useState<any[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(true);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);
  const [paymentForm, setPaymentForm] = useState({ name: '', name_bn: '', account_number: '', account_type: 'personal', logo_url: '', instructions: '', instructions_bn: '', is_active: true, sort_order: '0' });
  const [savingPayment, setSavingPayment] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'header' | 'general' | 'seo' | 'footer' | 'special_offer' | 'offer_products' | 'home_products' | 'flash_deal' | 'video_tutorials' | 'top_brands' | 'custom_sections' | 'smtp' | 'pixel' | 'payment' | 'account' | 'about_page'>('general');
  // Marketing state
  const [subscribers, setSubscribers] = useState<any[]>([]);
  const [loadingSubscribers, setLoadingSubscribers] = useState(false);
  const [subscriberSearch, setSubscriberSearch] = useState('');
  const [subscriberDateFrom, setSubscriberDateFrom] = useState('');
  const [subscriberDateTo, setSubscriberDateTo] = useState('');
  // Coupon state
  const [coupons, setCoupons] = useState<any[]>([]);
  const [savingCoupons, setSavingCoupons] = useState(false);
  const [couponForm, setCouponForm] = useState({ code: '', type: 'percent', value: '', minOrder: '', maxDiscount: '', expiresAt: '', label: '', labelEn: '', isActive: true });
  const [selectedSubscriberIds, setSelectedSubscriberIds] = useState<Set<string>>(new Set());
  const [promoSubject, setPromoSubject] = useState('');
  const [promoBody, setPromoBody] = useState('');
  const [sendingPromo, setSendingPromo] = useState(false);
  // Blog state
  const [blogPosts, setBlogPosts] = useState<any[]>([]);
  const [loadingBlog, setLoadingBlog] = useState(false);
  const [showBlogForm, setShowBlogForm] = useState(false);
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [savingBlog, setSavingBlog] = useState(false);
  const [blogForm, setBlogForm] = useState({
    title_bn: '', title_en: '', slug: '', excerpt_bn: '', excerpt_en: '',
    content_bn: '', content_en: '', tag: '', image_url: '', gradient: 'from-violet-900/30 to-purple-900/30',
    read_time: '5 min', is_published: false,
    meta_title: '', meta_description: '', meta_keywords: '', og_image: '', canonical_url: '',
  });
  const [blogEditorTab, setBlogEditorTab] = useState<'content' | 'seo'>('content');

  useEffect(() => {
    if (!authLoading) {
      if (!user) { navigate('/auth', { replace: true }); return; }
      if (!isAdmin) { navigate('/my-account', { replace: true }); return; }
    }
  }, [authLoading, user, isAdmin, navigate]);

  useEffect(() => {
    if (isAdmin) { fetchOrders(); fetchCustomers(); fetchProducts(); fetchCategories(); fetchSettings(); fetchPaymentMethods(); fetchRoles(); fetchSubscribers(); fetchBlogPosts(); fetchCoupons(); }
  }, [isAdmin]);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
    setOrders(data || []);
    setLoadingOrders(false);
  };

  const fetchSubscribers = async () => {
    setLoadingSubscribers(true);
    const { data } = await supabase.from('subscribers').select('*').order('created_at', { ascending: false });
    setSubscribers(data || []);
    setLoadingSubscribers(false);
  };

  const fetchCoupons = async () => {
    const { data } = await supabase.from('site_settings').select('value').eq('key', 'coupons').maybeSingle();
    setCoupons((data?.value as any[]) || []);
  };

  const saveCoupons = async (list: any[]) => {
    setSavingCoupons(true);
    await supabase.from('site_settings').upsert({ key: 'coupons', value: list as any }, { onConflict: 'key' });
    setSavingCoupons(false);
    toast.success('কুপন সেভ হয়েছে');
  };

  const fetchBlogPosts = async () => {
    setLoadingBlog(true);
    const { data } = await supabase.from('blog_posts').select('*').order('created_at', { ascending: false });
    setBlogPosts(data || []);
    setLoadingBlog(false);
  };

  const fetchCustomers = async () => {
    setLoadingCustomers(true);
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    setCustomers(data || []);
    setLoadingCustomers(false);
  };

  const fetchProducts = async () => {
    setLoadingProducts(true);
    const { data } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    setProducts(data || []);
    setLoadingProducts(false);
  };

  const fetchCategories = async () => {
    setLoadingCategories(true);
    const { data } = await supabase.from('categories').select('*').order('sort_order', { ascending: true });
    setAdminCategories(data || []);
    setLoadingCategories(false);
  };

  const openCategoryForm = (cat?: any) => {
    if (cat) {
      setEditingCategoryId(cat.id);
      setCategoryForm({ name: cat.name || '', name_bn: cat.name_bn || '', slug: cat.slug || '', image_url: cat.image_url || '', badge: cat.badge || '', sort_order: String(cat.sort_order ?? 0), is_active: cat.is_active ?? true });
    } else {
      setEditingCategoryId(null);
      setCategoryForm({ name: '', name_bn: '', slug: '', image_url: '', badge: '', sort_order: '0', is_active: true });
    }
    setShowCategoryForm(true);
  };

  const saveCategory = async () => {
    if (!categoryForm.name.trim()) { toast.error('ক্যাটেগরি নাম দিতে হবে'); return; }
    setSavingCategory(true);
    const payload = {
      name: categoryForm.name.trim(), name_bn: categoryForm.name_bn.trim() || null,
      slug: categoryForm.slug.trim() || generateSlug(categoryForm.name),
      image_url: categoryForm.image_url.trim() || null, badge: categoryForm.badge.trim() || null,
      sort_order: Number(categoryForm.sort_order) || 0, is_active: categoryForm.is_active,
    };
    if (editingCategoryId) {
      const { error } = await supabase.from('categories').update(payload).eq('id', editingCategoryId);
      if (error) toast.error('আপডেট ব্যর্থ: ' + error.message);
      else { toast.success('ক্যাটেগরি আপডেট হয়েছে!'); setShowCategoryForm(false); fetchCategories(); }
    } else {
      const { error } = await supabase.from('categories').insert(payload);
      if (error) toast.error('যোগ করা ব্যর্থ: ' + error.message);
      else { toast.success('ক্যাটেগরি যোগ হয়েছে!'); setShowCategoryForm(false); fetchCategories(); }
    }
    setSavingCategory(false);
  };

  const deleteCategory = async (id: string) => {
    if (!confirm('এই ক্যাটেগরি ডিলিট করতে চান?')) return;
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) toast.error('ডিলিট ব্যর্থ');
    else { toast.success('ক্যাটেগরি ডিলিট হয়েছে'); fetchCategories(); }
  };

  // Site Settings functions
  const fetchSettings = async () => {
    setLoadingSettings(true);
    const { data } = await supabase.from('site_settings').select('*');
    const obj: Record<string, any> = {};
    (data || []).forEach((row: any) => { obj[row.key] = row.value; });
    setSiteSettings(obj);
    setLoadingSettings(false);
  };

  const saveSetting = async (key: string, value: any) => {
    setSavingSettings(key);
    const { error } = await supabase.from('site_settings').upsert({ key, value }, { onConflict: 'key' });
    if (error) toast.error('সেটিং সেভ ব্যর্থ: ' + error.message);
    else toast.success('সেটিং সেভ হয়েছে!');
    setSavingSettings(null);
  };

  const fetchPaymentMethods = async () => {
    setLoadingPayments(true);
    const { data } = await supabase.from('payment_methods').select('*').order('sort_order', { ascending: true });
    setPaymentMethods(data || []);
    setLoadingPayments(false);
  };

  const openPaymentForm = (pm?: any) => {
    if (pm) {
      setEditingPaymentId(pm.id);
      setPaymentForm({ name: pm.name || '', name_bn: pm.name_bn || '', account_number: pm.account_number || '', account_type: pm.account_type || 'personal', logo_url: pm.logo_url || '', instructions: pm.instructions || '', instructions_bn: pm.instructions_bn || '', is_active: pm.is_active ?? true, sort_order: String(pm.sort_order ?? 0) });
    } else {
      setEditingPaymentId(null);
      setPaymentForm({ name: '', name_bn: '', account_number: '', account_type: 'personal', logo_url: '', instructions: '', instructions_bn: '', is_active: true, sort_order: '0' });
    }
    setShowPaymentForm(true);
  };

  const savePaymentMethod = async () => {
    if (!paymentForm.name.trim() || !paymentForm.account_number.trim()) { toast.error('নাম ও নম্বর আবশ্যক'); return; }
    setSavingPayment(true);
    const payload = {
      name: paymentForm.name.trim(), name_bn: paymentForm.name_bn.trim() || null,
      account_number: paymentForm.account_number.trim(), account_type: paymentForm.account_type,
      logo_url: paymentForm.logo_url.trim() || null, instructions: paymentForm.instructions.trim() || null,
      instructions_bn: paymentForm.instructions_bn.trim() || null, is_active: paymentForm.is_active,
      sort_order: Number(paymentForm.sort_order) || 0,
    };
    if (editingPaymentId) {
      const { error } = await supabase.from('payment_methods').update(payload).eq('id', editingPaymentId);
      if (error) toast.error('আপডেট ব্যর্থ: ' + error.message);
      else { toast.success('পেমেন্ট মেথড আপডেট হয়েছে!'); setShowPaymentForm(false); fetchPaymentMethods(); }
    } else {
      const { error } = await supabase.from('payment_methods').insert(payload);
      if (error) toast.error('যোগ করা ব্যর্থ: ' + error.message);
      else { toast.success('পেমেন্ট মেথড যোগ হয়েছে!'); setShowPaymentForm(false); fetchPaymentMethods(); }
    }
    setSavingPayment(false);
  };

  const deletePaymentMethod = async (id: string) => {
    if (!confirm('এই পেমেন্ট মেথড ডিলিট করতে চান?')) return;
    const { error } = await supabase.from('payment_methods').delete().eq('id', id);
    if (error) toast.error('ডিলিট ব্যর্থ');
    else { toast.success('পেমেন্ট মেথড ডিলিট হয়েছে'); fetchPaymentMethods(); }
  };

  // Delete order(s)
  const deleteOrder = async (id: string) => {
    if (!confirm('এই অর্ডার ডিলিট করতে চান?')) return;
    const { error } = await supabase.from('orders').delete().eq('id', id);
    if (error) toast.error('ডিলিট ব্যর্থ: ' + error.message);
    else { toast.success('অর্ডার ডিলিট হয়েছে'); fetchOrders(); setSelectedOrderIds(prev => { const n = new Set(prev); n.delete(id); return n; }); }
  };

  const bulkDeleteOrders = async () => {
    if (selectedOrderIds.size === 0) return;
    if (!confirm(`${selectedOrderIds.size}টি অর্ডার ডিলিট করতে চান?`)) return;
    const ids = Array.from(selectedOrderIds);
    const { error } = await supabase.from('orders').delete().in('id', ids);
    if (error) toast.error('ডিলিট ব্যর্থ: ' + error.message);
    else { toast.success(`${ids.length}টি অর্ডার ডিলিট হয়েছে`); setSelectedOrderIds(new Set()); fetchOrders(); }
  };

  const bulkDeleteCustomers = async (userIds: string[]) => {
    if (userIds.length === 0) return;
    if (!confirm(`${userIds.length}জন ইউজার ডিলিট করতে চান? এটি তাদের প্রোফাইল মুছে দেবে।`)) return;
    const { error } = await supabase.from('profiles').delete().in('user_id', userIds);
    if (error) toast.error('ডিলিট ব্যর্থ: ' + error.message);
    else { toast.success(`${userIds.length}জন ডিলিট হয়েছে`); setSelectedCustomerIds(new Set()); fetchCustomers(); }
  };

  const toggleCustomerSelect = (id: string) => {
    setSelectedCustomerIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  const toggleAllCustomers = (ids: string[]) => {
    if (selectedCustomerIds.size === ids.length) setSelectedCustomerIds(new Set());
    else setSelectedCustomerIds(new Set(ids));
  };

  const toggleOrderSelect = (id: string) => {
    setSelectedOrderIds(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  const toggleAllOrders = (orders: any[]) => {
    if (selectedOrderIds.size === orders.length) setSelectedOrderIds(new Set());
    else setSelectedOrderIds(new Set(orders.map(o => o.id)));
  };


  // Export to Excel
  const exportOrdersExcel = (data: any[]) => {
    const rows = data.map(o => ({
      'অর্ডার ID': o.id,
      'কাস্টমার': o.customer_name,
      'ফোন': o.customer_phone,
      'ইমেইল': o.customer_email || '',
      'প্রোডাক্ট': (o.items as any[])?.map((i: any) => i.name).join(', ') || '',
      'মূল্য': o.amount,
      'স্ট্যাটাস': o.status,
      'তারিখ': new Date(o.created_at).toLocaleDateString('bn-BD'),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Orders');
    XLSX.writeFile(wb, `orders_${new Date().toISOString().slice(0, 10)}.xlsx`);
    toast.success('Excel ফাইল ডাউনলোড হচ্ছে!');
  };

  const exportCustomersExcel = (data: any[]) => {
    const rows = data.map(c => ({
      'নাম': c.name || c.display_name || '',
      'ফোন': c.phone || '',
      'ইমেইল': c.email || '',
      'অর্ডার সংখ্যা': c.orderCount ?? '',
      'মোট খরচ': c.totalSpent ?? '',
      'যোগদান': c.created_at ? new Date(c.created_at).toLocaleDateString('bn-BD') : '',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Customers');
    XLSX.writeFile(wb, `customers_${new Date().toISOString().slice(0, 10)}.xlsx`);
    toast.success('Excel ফাইল ডাউনলোড হচ্ছে!');
  };

  // Fetch admin/user roles
  const fetchRoles = async () => {
    setLoadingRoles(true);
    const { data } = await supabase.from('user_roles').select('*').order('role', { ascending: true });
    setAllRoles(data || []);
    setLoadingRoles(false);
  };

  const makeAdmin = async () => {
    if (!addingAdminEmail.trim() || !addingAdminPassword.trim()) {
      toast.error('ইমেইল ও পাসওয়ার্ড দিন');
      return;
    }
    if (addingAdminPassword.length < 6) {
      toast.error('পাসওয়ার্ড কমপক্ষে ৬ অক্ষর হতে হবে');
      return;
    }

    // Save current admin session
    const { data: { session: currentSession } } = await supabase.auth.getSession();

    // Create a separate supabase client to avoid replacing current session
    const { createClient } = await import('@supabase/supabase-js');
    const tempClient = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );

    const { data: signUpData, error: signUpError } = await tempClient.auth.signUp({
      email: addingAdminEmail.trim(),
      password: addingAdminPassword,
      options: { data: { display_name: addingAdminName.trim() || addingAdminEmail.split('@')[0] } }
    });

    if (signUpError) {
      toast.error('User তৈরি ব্যর্থ: ' + signUpError.message);
      return;
    }

    const userId = signUpData.user?.id;
    if (!userId) {
      toast.error('User ID পাওয়া যায়নি');
      return;
    }

    // Wait a moment for trigger to create user_roles row
    await new Promise(r => setTimeout(r, 1000));

    // Update role to admin using main client (still has admin session)
    const { error: roleError } = await supabase.from('user_roles')
      .update({ role: 'admin', permissions: addingAdminPerms })
      .eq('user_id', userId);

    if (roleError) {
      const { error: insertError } = await supabase.from('user_roles')
        .insert({ user_id: userId, role: 'admin', permissions: addingAdminPerms });
      if (insertError) {
        toast.error('Role সেট ব্যর্থ: ' + insertError.message);
        return;
      }
    }

    toast.success(`${addingAdminName || addingAdminEmail} কে Admin বানানো হয়েছে!`);
    setAddingAdminEmail('');
    setAddingAdminPassword('');
    setAddingAdminName('');
    fetchRoles();
  };

  const updateAdminPermissions = async (userId: string, permissions: Record<string, boolean>) => {
    const { error } = await supabase.from('user_roles').update({ permissions }).eq('user_id', userId);
    if (error) toast.error('পারমিশন আপডেট ব্যর্থ');
    else { toast.success('পারমিশন আপডেট হয়েছে!'); fetchRoles(); }
  };

  const removeAdmin = async (userId: string) => {
    // Super admin cannot be removed from website — only via DB
    const targetRole = allRoles.find(r => r.user_id === userId);
    if (targetRole?.role === 'super_admin') {
      toast.error('Super Admin কে website থেকে সরানো যাবে না। শুধু Database SQL দিয়ে সম্ভব।');
      return;
    }
    if (!confirm('এই ইউজারের Admin ক্ষমতা সরাতে চান?')) return;
    const { error } = await supabase.from('user_roles').update({ role: 'user' as any, permissions: {} }).eq('user_id', userId);
    if (error) toast.error('ব্যর্থ: ' + error.message);
    else { toast.success('Admin ক্ষমতা সরানো হয়েছে'); fetchRoles(); }
  };

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9\u0980-\u09FF]+/g, '-').replace(/^-|-$/g, '') || '';
  };

  const openProductForm = (product?: any) => {
    if (product) {
      setEditingProductId(product.id);
      setProductForm({
        name: product.name || '', name_bn: product.name_bn || '', slug: product.slug || '', description: product.description || '',
        price: String(product.price || ''), original_price: String(product.original_price || ''),
        category: product.category || 'general', image_url: product.image_url || '',
        features: (product.features || []).join('\n'), is_active: product.is_active ?? true,
        is_featured: product.is_featured ?? false, stock: String(product.stock ?? -1),
        download_url: product.download_url || '', delivery_type: product.delivery_type || 'auto',
        badge: product.badge || '', rating: String(product.rating ?? 4.5), reviews: String(product.reviews ?? 0), sold: String(product.sold ?? 0),
        requires_email_access: product.requires_email_access || false,
        variations: (product.variations || []).map((v: any) => ({ name: v.name || '', name_bn: v.name_bn || '', price: String(v.price || ''), original_price: String(v.original_price || '') })),
      } as any);
    } else { setEditingProductId(null); setProductForm(emptyProductForm); setDefaultReviews([]); }
    setShowProductForm(true);
  };

  const saveProduct = async () => {
    if (!productForm.name.trim() || !productForm.price) { toast.error('নাম ও মূল্য দিতে হবে'); return; }
    setSavingProduct(true);
    const payload = {
      name: productForm.name.trim(), name_bn: productForm.name_bn.trim() || null,
      slug: productForm.slug.trim() || generateSlug(productForm.name),
      description: productForm.description.trim(), price: Number(productForm.price),
      original_price: productForm.original_price ? Number(productForm.original_price) : null,
      category: productForm.category, image_url: productForm.image_url.trim() || null,
      features: productForm.features.split('\n').map(f => f.trim()).filter(Boolean),
      is_active: productForm.is_active, is_featured: productForm.is_featured,
      stock: Number(productForm.stock) || -1, download_url: productForm.download_url.trim() || null,
      delivery_type: productForm.delivery_type,
      badge: productForm.badge.trim() || null, rating: Number(productForm.rating) || 4.5,
      reviews: Number(productForm.reviews) || 0, sold: Number(productForm.sold) || 0,
      requires_email_access: (productForm as any).requires_email_access || false,
      variations: productForm.variations.filter(v => v.name.trim()).map(v => ({
        name: v.name.trim(), name_bn: v.name_bn.trim() || null,
        price: Number(v.price) || 0,
        original_price: v.original_price ? Number(v.original_price) : null,
      })),
    };
    if (editingProductId) {
      const { error } = await supabase.from('products').update(payload).eq('id', editingProductId);
      if (error) toast.error('আপডেট ব্যর্থ: ' + error.message);
      else {
        // Save default reviews if any
        if (defaultReviews.length > 0) {
          await supabase.from('product_reviews').insert(
            defaultReviews.filter(r => r.name && r.text).map(r => ({
              product_id: editingProductId, reviewer_name: r.name,
              rating: r.rating, review_text: r.text, is_default: true, is_approved: true,
            }))
          );
        }
        toast.success('প্রোডাক্ট আপডেট হয়েছে!'); setShowProductForm(false); setDefaultReviews([]); fetchProducts();
      }
    } else {
      const { data: newProd, error } = await supabase.from('products').insert(payload).select('id').single();
      if (error) toast.error('যোগ করা ব্যর্থ: ' + error.message);
      else {
        if (defaultReviews.length > 0 && newProd?.id) {
          await supabase.from('product_reviews').insert(
            defaultReviews.filter(r => r.name && r.text).map(r => ({
              product_id: newProd.id, reviewer_name: r.name,
              rating: r.rating, review_text: r.text, is_default: true, is_approved: true,
            }))
          );
        }
        toast.success('প্রোডাক্ট যোগ হয়েছে!'); setShowProductForm(false); setDefaultReviews([]); fetchProducts();
      }
    }
    setSavingProduct(false);
  };

  const deleteProduct = async (id: string) => {
    if (!confirm('আপনি কি নিশ্চিত যে এই প্রোডাক্টটি ডিলিট করতে চান?')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) { toast.error('প্রোডাক্ট ডিলিট করা যায়নি'); return; }
    toast.success('প্রোডাক্ট ডিলিট করা হয়েছে');
    setProducts(products.filter(p => p.id !== id));
  };

  const fetchPendingReviews = async () => {
    const { data } = await supabase.from('product_reviews').select('*, products(name)').eq('is_approved', false).order('created_at', { ascending: false });
    setPendingReviews(data || []);
  };
  const approveReview = async (id: string) => {
    await supabase.from('product_reviews').update({ is_approved: true }).eq('id', id);
    toast.success('রিভিউ অনুমোদন হয়েছে'); fetchPendingReviews();
  };
  const deleteReview = async (id: string) => {
    await supabase.from('product_reviews').delete().eq('id', id);
    toast.success('রিভিউ ডিলিট হয়েছে'); fetchPendingReviews();
  };

  const filteredProducts = useMemo(() => {
    if (!productSearch) return products;
    const s = productSearch.toLowerCase();
    return products.filter(p => p.name?.toLowerCase().includes(s) || p.category?.toLowerCase().includes(s));
  }, [products, productSearch]);

  const updateOrderStatus = async (orderId: string, status: string) => {
    setUpdatingId(orderId);
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
    if (error) toast.error('আপডেট ব্যর্থ');
    else {
      toast.success(`স্ট্যাটাস "${status}" এ আপডেট হয়েছে`);
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));

      // Send delivery notification email when status = delivered
      if (status === 'delivered') {
        const order = orders.find(o => o.id === orderId);
        if (order?.customer_email) {
          fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-smtp-email`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
            },
            body: JSON.stringify({
              type: 'delivery_notification',
              to: order.customer_email,
              data: {
                customerName: order.customer_name,
                orderId: order.id.slice(0, 8).toUpperCase(),
                items: (order.items as any[] || []).map((item: any) => {
                  const prod = products.find(p => p.name === item.name);
                  return { ...item, imageUrl: prod?.image_url || null, slug: prod?.slug || null };
                }),
                total: order.amount,
                phone: order.customer_phone,
                email: order.customer_email,
                downloadUrl: (order.metadata as any)?.download_url || null,
                siteUrl: window.location.origin,
              },
            }),
          }).then(() => toast.success('Delivery email পাঠানো হয়েছে'))
            .catch(e => console.error('Delivery email failed:', e));
        }
      }
    }
    setUpdatingId(null);
  };

  // Stats
  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((s, o) => s + Number(o.amount), 0);
    const pending = orders.filter(o => o.status === 'pending').length;
    const processing = orders.filter(o => o.status === 'processing').length;
    const delivered = orders.filter(o => o.status === 'delivered').length;
    const cancelled = orders.filter(o => o.status === 'cancelled').length;
    return { totalOrders: orders.length, totalRevenue, totalCustomers: customers.length, pending, processing, delivered, cancelled };
  }, [orders, customers]);

  // Chart data - revenue by date
  const chartData = useMemo(() => {
    const map: Record<string, number> = {};
    orders.forEach(o => {
      const d = new Date(o.created_at).toLocaleDateString('bn-BD', { month: 'short', day: 'numeric' });
      map[d] = (map[d] || 0) + Number(o.amount);
    });
    return Object.entries(map).slice(-14).map(([date, revenue]) => ({ date, revenue }));
  }, [orders]);

  // Top products
  const topProducts = useMemo(() => {
    const map: Record<string, { name: string; count: number; revenue: number }> = {};
    orders.forEach(o => {
      (o.items as any[])?.forEach((item: any) => {
        const key = item.name || 'Unknown';
        if (!map[key]) map[key] = { name: key, count: 0, revenue: 0 };
        map[key].count += item.quantity || 1;
        map[key].revenue += Number(item.price || 0) * (item.quantity || 1);
      });
    });
    return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [orders]);

  // Filtered orders
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      if (orderFilter !== 'all' && o.status !== orderFilter) return false;
      if (orderDateFrom && new Date(o.created_at) < new Date(orderDateFrom)) return false;
      if (orderDateTo && new Date(o.created_at) > new Date(orderDateTo + 'T23:59:59')) return false;
      if (orderSearch) {
        const s = orderSearch.toLowerCase();
        return o.customer_name?.toLowerCase().includes(s) ||
          o.customer_phone?.includes(s) ||
          o.customer_email?.toLowerCase().includes(s) ||
          o.id.includes(s);
      }
      return true;
    });
  }, [orders, orderFilter, orderSearch, orderDateFrom, orderDateTo]);

  const filteredCustomers = useMemo(() => {
    let result = customers;
    if (customerSearch) {
      const s = customerSearch.toLowerCase();
      result = result.filter(c => c.display_name?.toLowerCase().includes(s) || c.phone?.includes(s));
    }
    if (customerDateFrom) result = result.filter(c => new Date(c.created_at) >= new Date(customerDateFrom));
    if (customerDateTo) result = result.filter(c => new Date(c.created_at) <= new Date(customerDateTo + 'T23:59:59'));
    return result;
  }, [customers, customerSearch, customerDateFrom, customerDateTo]);

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      pending: { label: 'পেন্ডিং', cls: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
      processing: { label: 'প্রসেসিং', cls: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
      delivered: { label: 'ডেলিভারড', cls: 'bg-green-500/20 text-green-400 border-green-500/30' },
      cancelled: { label: 'বাতিল', cls: 'bg-red-500/20 text-red-400 border-red-500/30' },
    };
    const s = map[status] || { label: status, cls: 'bg-muted text-muted-foreground border-border' };
    return <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${s.cls}`}>{s.label}</span>;
  };

  if (authLoading) return <div className="flex items-center justify-center min-h-screen bg-background"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (!user || !isAdmin) return null;

  const isSuperOrFullAdmin = userRole === 'super_admin' || userRole === 'admin';
  const canAccess = (perm: string) => userRole === 'super_admin' || (userPermissions?.[perm] === true);

  const sidebarItems: { id: AdminTab; icon: any; label: string }[] = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'ড্যাশবোর্ড' },
    ...(canAccess('manage_orders') ? [{ id: 'orders' as AdminTab, icon: Package, label: 'অর্ডার' }] : []),
    ...(canAccess('manage_products') ? [{ id: 'products' as AdminTab, icon: Tags, label: 'প্রোডাক্ট' }] : []),
    ...(canAccess('manage_products') ? [{ id: 'reviews' as AdminTab, icon: Star, label: 'রিভিউ' }] : []),
    ...(canAccess('manage_categories') ? [{ id: 'categories' as AdminTab, icon: LayoutDashboard, label: 'ক্যাটেগরি' }] : []),
    ...(userRole === 'super_admin' ? [
      { id: 'pages' as AdminTab, icon: Globe, label: 'পেজ' },
    ] : []),
    ...(canAccess('manage_products') ? [{ id: 'courses' as AdminTab, icon: BookOpen, label: 'কোর্সসমূহ' }] : []),
    ...(canAccess('manage_products') ? [{ id: 'instructors' as AdminTab, icon: Users, label: 'Instructors' }] : []),
    ...(canAccess('manage_products') ? [{ id: 'blog' as AdminTab, icon: Globe, label: 'ব্লগ' }] : []),
    ...(canAccess('manage_users') ? [{ id: 'customers' as AdminTab, icon: Users, label: 'ইউজার ম্যানেজমেন্ট' }] : []),
    ...(userRole === 'super_admin' ? [{ id: 'marketing' as AdminTab, icon: Mail, label: 'মার্কেটিং' }] : []),
    ...(canAccess('manage_settings') ? [{ id: 'settings' as AdminTab, icon: Settings, label: 'সেটিংস' }] : []),
  ];

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Helmet>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileSidebar && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden"
            onClick={() => setMobileSidebar(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`
        fixed lg:static z-50 h-full transition-all duration-300 flex flex-col
        bg-card border-r border-border/40
        ${mobileSidebar ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${sidebarOpen ? 'w-64' : 'w-20'}
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-border/30">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-sm flex-shrink-0">A</div>
          {sidebarOpen && <span className="font-bold text-foreground text-lg tracking-tight">Admin Panel</span>}
          <Button variant="ghost" size="icon" className="ml-auto lg:hidden" onClick={() => setMobileSidebar(false)}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
          {sidebarItems.map(item => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setMobileSidebar(false); }}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                  ${active
                    ? 'bg-primary/15 text-primary shadow-sm'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }
                `}
              >
                <item.icon className={`w-5 h-5 flex-shrink-0 ${active ? 'text-primary' : ''}`} />
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="p-3 border-t border-border/30 space-y-1">

          <button
            onClick={() => navigate('/')}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
          >
            <ChevronLeft className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span>সাইটে ফিরুন</span>}
          </button>
          <button
            onClick={async () => { await signOut(); navigate('/'); }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span>লগআউট</span>}
          </button>
          {/* Collapse toggle - desktop */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:flex w-full items-center gap-3 px-3 py-2 rounded-xl text-xs text-muted-foreground hover:bg-secondary transition-all justify-center"
          >
            {sidebarOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border/30 px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileSidebar(true)}>
              <Menu className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-bold text-foreground">
              {sidebarItems.find(i => i.id === activeTab)?.label || 'ড্যাশবোর্ড'}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => { fetchOrders(); fetchCustomers(); fetchProducts(); fetchCategories(); fetchSettings(); fetchPaymentMethods(); fetchRoles(); }} className="gap-1.5 text-xs">
              <RefreshCw className="w-3.5 h-3.5" /> রিফ্রেশ
            </Button>
            <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground border-l border-border/30 pl-3 ml-1">
              <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">
                {user.email?.charAt(0).toUpperCase()}
              </div>
              <span className="max-w-[140px] truncate">{user.email}</span>
            </div>
          </div>
        </header>

        <div className="p-4 sm:p-6 max-w-[1400px] mx-auto">
          <AnimatePresence mode="wait">
            {/* ===== DASHBOARD ===== */}
            {activeTab === 'dashboard' && (
              <motion.div key="dashboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                  {[
                    { icon: ShoppingCart, label: 'মোট অর্ডার', value: stats.totalOrders, color: 'from-blue-500 to-blue-600' },
                    { icon: DollarSign, label: 'মোট আয়', value: formatPrice(stats.totalRevenue), color: 'from-green-500 to-emerald-600' },
                    { icon: Users, label: 'মোট কাস্টমার', value: stats.totalCustomers, color: 'from-purple-500 to-violet-600' },
                    { icon: TrendingUp, label: 'ডেলিভারড', value: stats.delivered, color: 'from-orange-500 to-amber-600' },
                  ].map((s, i) => (
                    <div key={i} className="rounded-xl bg-card border border-border/30 p-4 sm:p-5 hover:border-border/60 transition-all">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
                          <p className="text-xl sm:text-2xl font-bold text-foreground">{s.value}</p>
                        </div>
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center`}>
                          <s.icon className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Status breakdown */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { label: 'পেন্ডিং', value: stats.pending, icon: Clock, cls: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20' },
                    { label: 'প্রসেসিং', value: stats.processing, icon: Truck, cls: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
                    { label: 'ডেলিভারড', value: stats.delivered, icon: CheckCircle, cls: 'text-green-400 bg-green-500/10 border-green-500/20' },
                    { label: 'বাতিল', value: stats.cancelled, icon: XCircle, cls: 'text-red-400 bg-red-500/10 border-red-500/20' },
                  ].map((s, i) => (
                    <div key={i} className={`rounded-xl border p-3 sm:p-4 flex items-center gap-3 ${s.cls}`}>
                      <s.icon className="w-5 h-5 flex-shrink-0" />
                      <div>
                        <p className="text-lg sm:text-xl font-bold">{s.value}</p>
                        <p className="text-[10px] sm:text-xs opacity-70">{s.label}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
                  {/* Revenue Chart */}
                  <div className="lg:col-span-2 rounded-xl bg-card border border-border/30 p-4 sm:p-5">
                    <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-primary" /> রেভিনিউ অ্যানালিটিক্স
                    </h3>
                    <div className="h-[250px]">
                      {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={chartData}>
                            <defs>
                              <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="hsl(250, 85%, 65%)" stopOpacity={0.3} />
                                <stop offset="100%" stopColor="hsl(250, 85%, 65%)" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
                            <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'hsl(215, 20%, 55%)' }} />
                            <YAxis tick={{ fontSize: 10, fill: 'hsl(215, 20%, 55%)' }} />
                            <Tooltip
                              contentStyle={{ background: 'hsl(222, 47%, 9%)', border: '1px solid hsl(222, 30%, 18%)', borderRadius: 8, fontSize: 12 }}
                              labelStyle={{ color: 'hsl(210, 40%, 96%)' }}
                            />
                            <Area type="monotone" dataKey="revenue" stroke="hsl(250, 85%, 65%)" fill="url(#revenueGrad)" strokeWidth={2} />
                          </AreaChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="flex items-center justify-center h-full text-muted-foreground text-sm">ডেটা নেই</div>
                      )}
                    </div>
                  </div>

                  {/* Top Products */}
                  <div className="rounded-xl bg-card border border-border/30 p-4 sm:p-5">
                    <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                      <Package className="w-4 h-4 text-primary" /> টপ সেলিং প্রোডাক্ট
                    </h3>
                    {topProducts.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-8">ডেটা নেই</p>
                    ) : (
                      <div className="space-y-3">
                        {topProducts.map((p, i) => (
                          <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
                            <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-yellow-500/20 text-yellow-400' : i === 1 ? 'bg-gray-400/20 text-gray-400' : 'bg-orange-500/20 text-orange-400'}`}>
                              {i + 1}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-foreground truncate">{p.name}</p>
                              <p className="text-[10px] text-muted-foreground">{p.count}টি বিক্রি</p>
                            </div>
                            <span className="text-xs font-bold text-primary">{formatPrice(p.revenue)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent Orders */}
                <div className="rounded-xl bg-card border border-border/30 p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" /> সাম্প্রতিক অর্ডার
                    </h3>
                    <button onClick={() => setActiveTab('orders')} className="text-xs text-primary hover:underline">সব দেখুন →</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border/30">
                          <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground">অর্ডার</th>
                          <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground">কাস্টমার</th>
                          <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground">মূল্য</th>
                          <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground">স্ট্যাটাস</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/20">
                        {orders.slice(0, 5).map(o => (
                          <tr key={o.id} className="hover:bg-secondary/20 transition-colors">
                            <td className="px-3 py-2.5">
                              <p className="text-xs font-mono text-muted-foreground">#{o.id.slice(0, 8)}</p>
                              <p className="text-[10px] text-muted-foreground">{new Date(o.created_at).toLocaleDateString('bn-BD')}</p>
                            </td>
                            <td className="px-3 py-2.5">
                              <p className="text-xs font-medium text-foreground">{o.customer_name}</p>
                              <p className="text-[10px] text-muted-foreground">{o.customer_phone}</p>
                              {o.customer_email && o.customer_email !== 'customer@example.com' && (
                                <p className="text-[10px] text-primary truncate max-w-[120px]" title={o.customer_email}>{o.customer_email}</p>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-xs font-bold text-foreground">{formatPrice(o.amount)}</td>
                            <td className="px-3 py-2.5">{getStatusBadge(o.status)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ===== ORDERS ===== */}
            {activeTab === 'orders' && (
              <motion.div key="orders" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="নাম, ফোন বা আইডি দিয়ে খুঁজুন..."
                      value={orderSearch}
                      onChange={e => setOrderSearch(e.target.value)}
                      className="pl-9 bg-card border-border/40"
                    />
                  </div>
                  <Select value={orderFilter} onValueChange={setOrderFilter}>
                    <SelectTrigger className="w-full sm:w-40 bg-card border-border/40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">সব অর্ডার</SelectItem>
                      <SelectItem value="pending">পেন্ডিং</SelectItem>
                      <SelectItem value="processing">প্রসেসিং</SelectItem>
                      <SelectItem value="delivered">ডেলিভারড</SelectItem>
                      <SelectItem value="cancelled">বাতিল</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Date filter + Actions */}
                <div className="flex flex-wrap gap-2 items-center">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                    <input type="date" value={orderDateFrom} onChange={e => setOrderDateFrom(e.target.value)} className="h-8 rounded-md border border-border/40 bg-card px-2 text-xs text-foreground" />
                    <span className="text-xs text-muted-foreground">—</span>
                    <input type="date" value={orderDateTo} onChange={e => setOrderDateTo(e.target.value)} className="h-8 rounded-md border border-border/40 bg-card px-2 text-xs text-foreground" />
                  </div>
                  <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => exportOrdersExcel(filteredOrders)}>
                    <Download className="w-3.5 h-3.5" /> Excel Export
                  </Button>
                  {selectedOrderIds.size > 0 && (
                    <Button variant="outline" size="sm" className="gap-1.5 text-xs text-destructive border-destructive/30 hover:bg-destructive/10" onClick={bulkDeleteOrders}>
                      <Trash2 className="w-3.5 h-3.5" /> {selectedOrderIds.size}টি ডিলিট
                    </Button>
                  )}
                </div>

                <div className="rounded-xl bg-card border border-border/30 overflow-hidden">
                  {loadingOrders ? (
                    <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                  ) : filteredOrders.length === 0 ? (
                    <div className="text-center py-20 text-muted-foreground">
                      <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p>কোনো অর্ডার পাওয়া যায়নি</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border/30 bg-secondary/20">
                            <th className="px-3 py-3 w-8">
                              <input type="checkbox" checked={selectedOrderIds.size === filteredOrders.length && filteredOrders.length > 0} onChange={() => toggleAllOrders(filteredOrders)} className="rounded border-border" />
                            </th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">অর্ডার আইডি</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">কাস্টমার</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground hidden md:table-cell">প্রোডাক্ট</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">মূল্য</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">স্ট্যাটাস</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground hidden sm:table-cell">তারিখ</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">অ্যাকশন</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/20">
                          {filteredOrders.map(order => (
                            <tr key={order.id} className={`hover:bg-secondary/20 transition-colors group ${selectedOrderIds.has(order.id) ? 'bg-primary/5' : ''}`}>
                              <td className="px-3 py-3">
                                <input type="checkbox" checked={selectedOrderIds.has(order.id)} onChange={() => toggleOrderSelect(order.id)} className="rounded border-border" />
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-mono text-xs text-primary">#{order.id.slice(0, 10)}</p>
                              </td>
                              <td className="px-4 py-3">
                                <p className="text-xs font-medium text-foreground">{order.customer_name}</p>
                                <p className="text-[10px] text-muted-foreground">{order.customer_phone}</p>
                                {order.customer_email && order.customer_email !== 'customer@example.com' && (
                                  <p className="text-[10px] text-primary truncate max-w-[150px]" title={order.customer_email}>{order.customer_email}</p>
                                )}
                              </td>
                              <td className="px-4 py-3 hidden md:table-cell">
                                <p className="text-xs text-foreground max-w-[200px] truncate">
                                  {(order.items as any[])?.map((i: any) => i.name).join(', ') || '—'}
                                </p>
                              </td>
                              <td className="px-4 py-3 text-xs font-bold text-foreground">{formatPrice(order.amount)}</td>
                              <td className="px-4 py-3">{getStatusBadge(order.status)}</td>
                              <td className="px-4 py-3 hidden sm:table-cell text-xs text-muted-foreground">
                                {new Date(order.created_at).toLocaleDateString('bn-BD')}
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-1">
                                  <Select value={order.status} onValueChange={(val) => updateOrderStatus(order.id, val)} disabled={updatingId === order.id}>
                                    <SelectTrigger className="h-7 text-xs w-24 bg-secondary border-border/40"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="pending">পেন্ডিং</SelectItem>
                                      <SelectItem value="paid">পেইড</SelectItem>
                                      <SelectItem value="processing">প্রসেসিং</SelectItem>
                                      <SelectItem value="delivered">ডেলিভারড</SelectItem>
                                      <SelectItem value="cancelled">বাতিল</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setSelectedOrder(selectedOrder?.id === order.id ? null : order)}>
                                    <Eye className="w-3.5 h-3.5" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-7 w-7 text-green-400 hover:text-green-300" title="Resend Email" onClick={async () => {
                                    if (!order.customer_email) { toast.error('এই অর্ডারে কোনো email নেই'); return; }
                                    try {
                                      await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-smtp-email`, {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
                                        body: JSON.stringify({
                                          type: 'delivery_notification',
                                          to: order.customer_email,
                                          data: {
                                            customerName: order.customer_name,
                                            orderId: order.id.slice(0, 8).toUpperCase(),
                                            items: (order.items as any[] || []).map((item: any) => {
                                              const prod = products.find(p => p.name === item.name);
                                              return { ...item, imageUrl: prod?.image_url || null, slug: prod?.slug || null };
                                            }),
                                            total: order.amount,
                                            phone: order.customer_phone,
                                            email: order.customer_email,
                                            downloadUrl: (order.metadata as any)?.download_url || null,
                                            siteUrl: window.location.origin,
                                          },
                                        }),
                                      });
                                      toast.success('Email পুনরায় পাঠানো হয়েছে!');
                                    } catch(e: any) { toast.error('পাঠাতে সমস্যা'); }
                                  }}>
                                    <RefreshCw className="w-3.5 h-3.5" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-7 w-7 text-primary hover:text-primary" title="Send to Supplier" onClick={async () => {
                                    const webhutSettings = siteSettings.webhut_api as any;
                                    const businessEmail = webhutSettings?.business_email || '';
                                    const brandName = siteSettings.general_settings?.brand_name || '';
                                    const siteUrl = window.location.origin;
                                    const whatsapp = (order.metadata as any)?.whatsapp || order.customer_phone || '';
                                    const accessEmail = (order.metadata as any)?.access_email || '';
                                    const items = (order.items as any[]) || [];
                                    const itemsHtml = items.map((i: any) => `<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;font-size:14px;">${i.name}</td><td style="padding:8px 12px;border-bottom:1px solid #eee;font-size:14px;text-align:right;font-weight:bold;">৳${Number(i.price).toLocaleString()}</td></tr>`).join('');
                                    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0;padding:0;background:#f4f4f7;font-family:Arial,sans-serif;"><div style="max-width:600px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;"><div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:28px;text-align:center;"><h1 style="color:#fff;margin:0;font-size:22px;">Products Request</h1><p style="color:rgba(255,255,255,0.85);margin:6px 0 0;font-size:13px;">${brandName}</p></div><div style="padding:24px;"><table style="width:100%;border-collapse:collapse;font-size:14px;"><tr style="background:#f8fafc;"><th colspan="2" style="padding:10px 12px;text-align:left;color:#6366f1;font-size:13px;">Brand Info</th></tr><tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">Brand Name</td><td style="padding:8px 12px;font-weight:bold;border-bottom:1px solid #eee;">${brandName}</td></tr>${businessEmail ? `<tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">Business Email</td><td style="padding:8px 12px;border-bottom:1px solid #eee;">${businessEmail}</td></tr>` : ''}<tr style="background:#f8fafc;"><th colspan="2" style="padding:10px 12px;text-align:left;color:#6366f1;font-size:13px;">Customer Info</th></tr><tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">Name</td><td style="padding:8px 12px;border-bottom:1px solid #eee;">${order.customer_name}</td></tr><tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">Email</td><td style="padding:8px 12px;border-bottom:1px solid #eee;">${order.customer_email || '-'}</td></tr><tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">Phone</td><td style="padding:8px 12px;border-bottom:1px solid #eee;">${order.customer_phone}</td></tr>${whatsapp ? `<tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">WhatsApp</td><td style="padding:8px 12px;border-bottom:1px solid #eee;"><a href="https://wa.me/${whatsapp}" style="color:#25d366;">${whatsapp}</a></td></tr>` : ''}${accessEmail ? `<tr style="background:#eff6ff;"><td style="padding:8px 12px;color:#1e40af;font-weight:bold;border-bottom:1px solid #eee;">📧 Access Email</td><td style="padding:8px 12px;font-weight:bold;color:#1e40af;border-bottom:1px solid #eee;">${accessEmail}</td></tr>` : ''}<tr style="background:#f8fafc;"><th colspan="2" style="padding:10px 12px;text-align:left;color:#6366f1;font-size:13px;">Order Info</th></tr><tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">Order ID</td><td style="padding:8px 12px;font-weight:bold;border-bottom:1px solid #eee;">${order.id.slice(0,8).toUpperCase()}</td></tr>${itemsHtml}<tr><td style="padding:10px 12px;font-weight:bold;font-size:15px;">Total</td><td style="padding:10px 12px;font-weight:bold;font-size:15px;text-align:right;color:#6366f1;">৳${Number(order.amount).toLocaleString()}</td></tr></table></div><div style="background:#f8fafc;padding:14px;text-align:center;border-top:1px solid #e2e8f0;"><p style="margin:0;color:#94a3b8;font-size:12px;">Sohoj Solution bd &mdash; <a href="${siteUrl}" style="color:#6366f1;text-decoration:none;">${brandName}</a></p></div></div></body></html>`;
                                    try {
                                      await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-smtp-email`, {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}` },
                                        body: JSON.stringify({ type: 'custom', to: 'support@webhutonline.com', cc: 'webhutonline01@gmail.com', subject: `[Products Request] ${items[0]?.name || 'Order'} — ${brandName}`, html, data: {} }),
                                      });
                                      toast.success('সাপ্লায়ারকে পাঠানো হয়েছে!');
                                    } catch(e: any) { toast.error('পাঠাতে সমস্যা: ' + e.message); }
                                  }}>
                                    <Send className="w-3.5 h-3.5" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteOrder(order.id)}>
                                    <Trash2 className="w-3.5 h-3.5 text-destructive" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Order detail modal */}
                <Dialog open={!!selectedOrder} onOpenChange={open => { if (!open) { setSelectedOrder(null); setEditingOrder(null); } }}>
                  <DialogContent className="sm:max-w-lg bg-card border-border/50 p-0 overflow-hidden">
                    <DialogHeader className="p-4 border-b border-border/20">
                      <div className="flex items-center justify-between">
                        <DialogTitle className="text-sm font-semibold text-foreground">অর্ডার ডিটেইলস — #{selectedOrder?.id.slice(0, 10)}</DialogTitle>
                        {!editingOrder && (
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1 mr-6" onClick={() => setEditingOrder({ ...selectedOrder, customer_email: selectedOrder.customer_email || '', customer_phone: selectedOrder.customer_phone || '', whatsapp: selectedOrder.metadata?.whatsapp || '', amount: String(selectedOrder.amount), status: selectedOrder.status })}>
                            <Pencil className="w-3 h-3" /> এডিট
                          </Button>
                        )}
                      </div>
                    </DialogHeader>

                    {selectedOrder && (editingOrder?.id === selectedOrder.id ? (
                      <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
                        <div className="grid grid-cols-2 gap-3">
                          {([
                            { label: 'কাস্টমার নাম', key: 'customer_name', placeholder: 'নাম' },
                            { label: 'ইমেইল', key: 'customer_email', placeholder: 'email@example.com' },
                            { label: 'ফোন', key: 'customer_phone', placeholder: '01XXXXXXXXX' },
                            { label: 'WhatsApp', key: 'whatsapp', placeholder: '01XXXXXXXXX' },
                            { label: 'মূল্য (৳)', key: 'amount', placeholder: '500' },
                          ] as {label:string;key:string;placeholder:string}[]).map(({ label, key, placeholder }) => (
                            <div key={key} className="space-y-1">
                              <Label className="text-xs text-muted-foreground">{label}</Label>
                              <Input value={(editingOrder as any)[key] || ''} onChange={e => setEditingOrder((p: any) => ({ ...p, [key]: e.target.value }))} placeholder={placeholder} className="bg-secondary border-border/40 text-sm" />
                            </div>
                          ))}
                          <div className="space-y-1">
                            <Label className="text-xs text-muted-foreground">স্ট্যাটাস</Label>
                            <select value={editingOrder.status} onChange={e => setEditingOrder((p: any) => ({ ...p, status: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-secondary border border-border/40 text-sm text-foreground">
                              {['pending','paid','processing','delivered','cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </div>
                        </div>
                        <div className="flex gap-2 pt-2">
                          <Button disabled={savingOrder} onClick={async () => {
                            setSavingOrder(true);
                            const { error } = await supabase.from('orders').update({
                              customer_name: editingOrder.customer_name,
                              customer_email: editingOrder.customer_email || null,
                              customer_phone: editingOrder.customer_phone,
                              amount: Number(editingOrder.amount),
                              status: editingOrder.status,
                              metadata: { ...(selectedOrder.metadata || {}), whatsapp: editingOrder.whatsapp },
                            }).eq('id', selectedOrder.id);
                            if (error) toast.error('আপডেট ব্যর্থ');
                            else { toast.success('অর্ডার আপডেট হয়েছে'); fetchOrders(); setEditingOrder(null); setSelectedOrder(null); }
                            setSavingOrder(false);
                          }} className="gradient-bg text-primary-foreground gap-1.5">
                            {savingOrder ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সেভ করুন
                          </Button>
                          <Button variant="outline" onClick={() => setEditingOrder(null)}>বাতিল</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          {[
                            ['কাস্টমার', selectedOrder.customer_name],
                            ['ফোন', selectedOrder.customer_phone || '—'],
                            ['WhatsApp', selectedOrder.metadata?.whatsapp || '—'],
                            ['ইমেইল', selectedOrder.customer_email || '—'],
                            ['মোট মূল্য', formatPrice(selectedOrder.amount)],
                            ['তারিখ', new Date(selectedOrder.created_at).toLocaleDateString('bn-BD')],
                          ].map(([k, v]) => (
                            <div key={k}>
                              <span className="text-muted-foreground text-xs block mb-0.5">{k}</span>
                              <span className="font-medium text-foreground text-sm">{v}</span>
                            </div>
                          ))}
                          {selectedOrder.metadata?.access_email && (
                            <div className="col-span-2 bg-blue-500/10 border border-blue-500/30 rounded-lg p-2">
                              <span className="text-blue-400 text-xs block mb-0.5">📧 অ্যাক্সেস ইমেইল</span>
                              <span className="font-semibold text-blue-300 text-sm">{selectedOrder.metadata.access_email}</span>
                            </div>
                          )}
                          <div className="col-span-2">
                            <span className="text-muted-foreground text-xs block mb-0.5">স্ট্যাটাস</span>
                            {getStatusBadge(selectedOrder.status)}
                          </div>
                        </div>

                        {/* Payment info — always show */}
                        <div className="p-3 rounded-lg bg-secondary/40 border border-border/20">
                          <p className="text-xs font-semibold text-foreground mb-2">💳 পেমেন্ট তথ্য</p>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div><span className="text-muted-foreground block">মেথড</span><span className="font-medium text-foreground">{selectedOrder.metadata?.method || selectedOrder.metadata?.gateway || '—'}</span></div>
                            <div><span className="text-muted-foreground block">Gateway</span><span className="font-medium text-foreground">{selectedOrder.metadata?.gateway || '—'}</span></div>
                            <div><span className="text-muted-foreground block">Transaction ID</span><span className="font-medium text-foreground font-mono">{selectedOrder.metadata?.trxId || '—'}</span></div>
                            <div><span className="text-muted-foreground block">Payment ID</span><span className="font-medium text-foreground font-mono">{selectedOrder.pp_id || '—'}</span></div>
                            {selectedOrder.payment_url && (
                              <div className="col-span-2"><span className="text-muted-foreground block">Payment URL</span><a href={selectedOrder.payment_url} target="_blank" rel="noopener noreferrer" className="text-primary text-xs underline truncate block max-w-full">{selectedOrder.payment_url}</a></div>
                            )}
                          </div>
                        </div>

                        {(selectedOrder.items as any[])?.length > 0 && (
                          <div>
                            <span className="text-muted-foreground text-xs block mb-2">প্রোডাক্ট সমূহ</span>
                            <div className="space-y-1.5">
                              {(selectedOrder.items as any[]).map((item: any, i: number) => (
                                <div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-secondary/30 text-xs">
                                  <span className="text-foreground font-medium">{item.name}</span>
                                  <span className="text-muted-foreground">x{item.quantity || 1} — {formatPrice(item.price * (item.quantity || 1))}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </DialogContent>
                </Dialog>
              </motion.div>
            )}

            {/* ===== USER MANAGEMENT ===== */}
            {activeTab === 'customers' && (
              <motion.div key="customers" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                {/* Sub-tabs */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'customers' as const, label: '🛒 কাস্টমার', count: new Set(orders.map(o => o.customer_phone)).size },
                    { id: 'users' as const, label: '👤 রেজিস্টার্ড ইউজার', count: customers.length },
                    { id: 'admins' as const, label: '🛡️ অ্যাডমিন', count: allRoles.filter(r => r.role === 'admin' || r.role === 'super_admin').length },
                  ].map(tab => (
                    <button key={tab.id} onClick={() => setUsersTab(tab.id)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${usersTab === tab.id ? 'bg-primary text-primary-foreground shadow-md' : 'bg-secondary/50 text-muted-foreground hover:text-foreground hover:bg-secondary'}`}>
                      {tab.label} <span className="opacity-70">({tab.count})</span>
                    </button>
                  ))}
                </div>

                {/* Search + Export */}
                <div className="flex flex-wrap gap-2 items-center">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="নাম বা ফোন দিয়ে খুঁজুন..." value={customerSearch} onChange={e => setCustomerSearch(e.target.value)} className="pl-9 bg-card border-border/40" />
                  </div>
                  {(usersTab === 'customers' || usersTab === 'users') && (
                    <>
                      <Input type="date" value={customerDateFrom} onChange={e => setCustomerDateFrom(e.target.value)} className="w-36 bg-card border-border/40 text-xs" />
                      <Input type="date" value={customerDateTo} onChange={e => setCustomerDateTo(e.target.value)} className="w-36 bg-card border-border/40 text-xs" />
                      {(customerDateFrom || customerDateTo) && (
                        <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" onClick={() => { setCustomerDateFrom(''); setCustomerDateTo(''); }}>✕ ক্লিয়ার</Button>
                      )}
                    </>
                  )}
                  {usersTab === 'customers' && (
                    <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => {
                      const uniqueCustomers = orders.reduce((acc: any[], o) => {
                        const existing = acc.find((c: any) => c.phone === o.customer_phone);
                        if (existing) { existing.orderCount++; existing.totalSpent += Number(o.amount); }
                        else acc.push({ name: o.customer_name, email: o.customer_email, phone: o.customer_phone, orderCount: 1, totalSpent: Number(o.amount), created_at: o.created_at });
                        return acc;
                      }, []);
                      exportCustomersExcel(uniqueCustomers);
                    }}>
                      <Download className="w-3.5 h-3.5" /> Excel Export
                    </Button>
                  )}
                  {usersTab === 'users' && (
                    <Button variant="outline" size="sm" className="gap-1.5 text-xs" onClick={() => {
                      exportCustomersExcel(filteredCustomers.map(c => ({ name: c.display_name, phone: c.phone, email: '', orderCount: orders.filter((o: any) => o.user_id === c.user_id).length, totalSpent: '', created_at: c.created_at })));
                    }}>
                      <Download className="w-3.5 h-3.5" /> Excel Export
                    </Button>
                  )}
                </div>

                {/* === CUSTOMERS (from orders) === */}
                {usersTab === 'customers' && (
                  <div className="rounded-xl bg-card border border-border/30 overflow-hidden">
                    {loadingOrders ? (
                      <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                    ) : (() => {
                      // Unique customers from orders
                      const uniqueCustomers = orders.reduce((acc: any[], o) => {
                        const existing = acc.find(c => c.phone === o.customer_phone);
                        if (existing) {
                          existing.orderCount++;
                          existing.totalSpent += Number(o.amount);
                          if (new Date(o.created_at) > new Date(existing.lastOrder)) existing.lastOrder = o.created_at;
                        } else {
                          acc.push({ name: o.customer_name, email: o.customer_email, phone: o.customer_phone, orderCount: 1, totalSpent: Number(o.amount), lastOrder: o.created_at });
                        }
                        return acc;
                      }, []);
                      const filtered = (() => {
                        let f = uniqueCustomers;
                        if (customerSearch) f = f.filter((c: any) => c.name?.toLowerCase().includes(customerSearch.toLowerCase()) || c.phone?.includes(customerSearch));
                        if (customerDateFrom) f = f.filter((c: any) => new Date(c.lastOrder) >= new Date(customerDateFrom));
                        if (customerDateTo) f = f.filter((c: any) => new Date(c.lastOrder) <= new Date(customerDateTo + 'T23:59:59'));
                        return f;
                      })();
                      return filtered.length === 0 ? (
                        <div className="text-center py-20 text-muted-foreground"><Users className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>কোনো কাস্টমার নেই</p></div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b border-border/30 bg-secondary/20">
                                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">নাম</th>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">ফোন</th>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground hidden sm:table-cell">ইমেইল</th>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">অর্ডার</th>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground hidden sm:table-cell">মোট খরচ</th>
                                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground hidden sm:table-cell">সর্বশেষ</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border/20">
                              {filtered.map((c, i) => (
                                <tr key={i} className="hover:bg-secondary/20 transition-colors">
                                  <td className="px-4 py-3">
                                    <div className="flex items-center gap-2.5">
                                      <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-primary text-xs font-bold">
                                        {(c.name || '?').charAt(0).toUpperCase()}
                                      </div>
                                      <span className="text-sm font-medium text-foreground">{c.name || '—'}</span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-sm text-muted-foreground">{c.phone || '—'}</td>
                                  <td className="px-4 py-3 text-xs text-muted-foreground hidden sm:table-cell">{c.email || '—'}</td>
                                  <td className="px-4 py-3"><span className="text-xs font-medium text-foreground bg-secondary/50 px-2 py-1 rounded-full">{c.orderCount}টি</span></td>
                                  <td className="px-4 py-3 text-xs font-medium text-foreground hidden sm:table-cell">{formatPrice(c.totalSpent)}</td>
                                  <td className="px-4 py-3 text-xs text-muted-foreground hidden sm:table-cell">{new Date(c.lastOrder).toLocaleDateString('bn-BD')}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* === REGISTERED USERS === */}
                {usersTab === 'users' && (
                  <div className="rounded-xl bg-card border border-border/30 overflow-hidden">
                    {loadingCustomers ? (
                      <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                    ) : filteredCustomers.length === 0 ? (
                      <div className="text-center py-20 text-muted-foreground"><Users className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>কোনো রেজিস্টার্ড ইউজার নেই</p></div>
                    ) : (
                      <div className="overflow-x-auto">
                        {selectedCustomerIds.size > 0 && (
                          <div className="flex items-center gap-3 px-4 py-2.5 bg-primary/10 border-b border-primary/20 text-sm">
                            <span className="text-primary font-medium">{selectedCustomerIds.size}জন সিলেক্ট</span>
                            <Button variant="outline" size="sm" className="h-7 text-xs text-destructive border-destructive/30 hover:bg-destructive/10 gap-1"
                              onClick={() => bulkDeleteCustomers(Array.from(selectedCustomerIds))}>
                              <Trash2 className="w-3 h-3" /> ডিলিট করুন
                            </Button>
                            <button onClick={() => setSelectedCustomerIds(new Set())} className="text-xs text-muted-foreground hover:text-foreground underline">বাতিল</button>
                          </div>
                        )}
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-border/30 bg-secondary/20">
                              <th className="px-3 py-3 w-8">
                                <input type="checkbox"
                                  checked={selectedCustomerIds.size === filteredCustomers.length && filteredCustomers.length > 0}
                                  onChange={() => toggleAllCustomers(filteredCustomers.map(c => c.user_id))}
                                  className="rounded border-border" />
                              </th>
                              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">নাম</th>
                              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">ফোন</th>
                              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">যোগদান</th>
                              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">রোল</th>
                              <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">অর্ডার</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border/20">
                            {filteredCustomers.map(c => {
                              const customerOrders = orders.filter(o => o.user_id === c.user_id);
                              const role = allRoles.find(r => r.user_id === c.user_id);
                              const roleName = role?.role === 'super_admin' ? 'Super Admin' : role?.role === 'admin' ? 'Admin' : 'User';
                              const roleClass = role?.role === 'super_admin' ? 'bg-red-500/15 text-red-400 border-red-500/30' : role?.role === 'admin' ? 'bg-primary/15 text-primary border-primary/30' : 'bg-secondary/50 text-muted-foreground border-border/30';
                              return (
                                <tr key={c.id} className={`hover:bg-secondary/20 transition-colors ${selectedCustomerIds.has(c.user_id) ? 'bg-primary/5' : ''}`}>
                                  <td className="px-3 py-3">
                                    <input type="checkbox" checked={selectedCustomerIds.has(c.user_id)}
                                      onChange={() => toggleCustomerSelect(c.user_id)} className="rounded border-border" />
                                  </td>
                                  <td className="px-4 py-3">
                                    <div className="flex items-center gap-2.5">
                                      <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-primary text-xs font-bold">
                                        {(c.display_name || '?').charAt(0).toUpperCase()}
                                      </div>
                                      <span className="text-sm font-medium text-foreground">{c.display_name || '—'}</span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-sm text-muted-foreground">{c.phone || '—'}</td>
                                  <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(c.created_at).toLocaleDateString('bn-BD')}</td>
                                  <td className="px-4 py-3">
                                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${roleClass}`}>{roleName}</span>
                                  </td>
                                  <td className="px-4 py-3"><span className="text-xs font-medium text-foreground bg-secondary/50 px-2 py-1 rounded-full">{customerOrders.length}টি</span></td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* === ADMIN MANAGEMENT === */}
                {usersTab === 'admins' && (
                  <div className="space-y-4">
                    {/* Add new admin */}
                    {userRole === 'super_admin' && (
                      <div className="rounded-xl bg-card border border-primary/30 p-5 space-y-4">
                        <h3 className="font-semibold text-foreground">➕ নতুন Admin যোগ করুন</h3>
                        <p className="text-xs text-muted-foreground">নতুন Admin এর email ও password দিন। Super Admin শুধু Database SQL দিয়ে বানানো যাবে।</p>
                        <div className="grid sm:grid-cols-3 gap-3">
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">নাম (ঐচ্ছিক)</Label>
                            <Input value={addingAdminName} onChange={e => setAddingAdminName(e.target.value)} className="bg-secondary border-border/40" placeholder="Admin নাম" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">ইমেইল *</Label>
                            <Input type="email" value={addingAdminEmail} onChange={e => setAddingAdminEmail(e.target.value)} className="bg-secondary border-border/40" placeholder="admin@example.com" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">পাসওয়ার্ড *</Label>
                            <Input type="password" value={addingAdminPassword} onChange={e => setAddingAdminPassword(e.target.value)} className="bg-secondary border-border/40" placeholder="কমপক্ষে ৬ অক্ষর" />
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground mb-2 block">পারমিশন নির্ধারণ করুন:</Label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {[
                              { key: 'manage_products', label: '📦 প্রোডাক্ট' },
                              { key: 'manage_orders', label: '🛒 অর্ডার' },
                              { key: 'manage_categories', label: '📂 ক্যাটেগরি' },
                              { key: 'manage_users', label: '👤 ইউজার' },
                              { key: 'manage_settings', label: '⚙️ সেটিংস' },
                              { key: 'manage_payments', label: '💳 পেমেন্ট' },
                            ].map(perm => (
                              <div key={perm.key} className="flex items-center gap-2">
                                <Switch checked={addingAdminPerms[perm.key] || false} onCheckedChange={v => setAddingAdminPerms(p => ({ ...p, [perm.key]: v }))} />
                                <Label className="text-xs">{perm.label}</Label>
                              </div>
                            ))}
                          </div>
                        </div>
                        <Button onClick={makeAdmin} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                          <Plus className="w-4 h-4" /> Admin বানান
                        </Button>
                      </div>
                    )}

                    {/* Admin list */}
                    <div className="rounded-xl bg-card border border-border/30 overflow-hidden">
                      {loadingRoles ? (
                        <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                      ) : (() => {
                        const admins = allRoles.filter(r => r.role === 'admin' || r.role === 'super_admin');
                        return admins.length === 0 ? (
                          <div className="text-center py-20 text-muted-foreground"><Users className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>কোনো Admin নেই</p></div>
                        ) : (
                          <div className="divide-y divide-border/20">
                            {admins.map(admin => {
                              const profile = customers.find(c => c.user_id === admin.user_id);
                              const isSuperAdmin = admin.role === 'super_admin';
                              const perms = admin.permissions || {};
                              return (
                                <div key={admin.id} className="p-4 sm:p-5 hover:bg-secondary/20 transition-colors">
                                  <div className="flex items-start justify-between gap-3 mb-3">
                                    <div className="flex items-center gap-3">
                                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${isSuperAdmin ? 'bg-red-500/15 text-red-400' : 'bg-primary/15 text-primary'}`}>
                                        {(profile?.display_name || '?').charAt(0).toUpperCase()}
                                      </div>
                                      <div>
                                        <p className="text-sm font-medium text-foreground">{profile?.display_name || 'Unknown'}</p>
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${isSuperAdmin ? 'bg-red-500/15 text-red-400 border-red-500/30' : 'bg-primary/15 text-primary border-primary/30'}`}>
                                          {isSuperAdmin ? '👑 Super Admin' : '🛡️ Admin'}
                                        </span>
                                      </div>
                                    </div>
                                    {!isSuperAdmin && userRole === 'super_admin' && (
                                      <Button variant="outline" size="sm" className="text-destructive border-destructive/30 hover:bg-destructive/10 text-xs" onClick={() => removeAdmin(admin.user_id)}>
                                        <Trash2 className="w-3 h-3 mr-1" /> সরান
                                      </Button>
                                    )}
                                  </div>
                                  {isSuperAdmin ? (
                                    <p className="text-xs text-muted-foreground">✅ সকল পারমিশন (Full Access)</p>
                                  ) : (
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                                      {[
                                        { key: 'manage_products', label: '📦 প্রোডাক্ট' },
                                        { key: 'manage_orders', label: '🛒 অর্ডার' },
                                        { key: 'manage_categories', label: '📂 ক্যাটেগরি' },
                                        { key: 'manage_users', label: '👤 ইউজার' },
                                        { key: 'manage_settings', label: '⚙️ সেটিংস' },
                                        { key: 'manage_payments', label: '💳 পেমেন্ট' },
                                      ].map(perm => (
                                        <div key={perm.key} className="flex items-center gap-1.5">
                                          <Switch checked={perms[perm.key] || false} disabled={userRole !== 'super_admin'}
                                            onCheckedChange={v => updateAdminPermissions(admin.user_id, { ...perms, [perm.key]: v })} />
                                          <span className="text-[11px] text-muted-foreground">{perm.label}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ===== PRODUCTS ===== */}
            {activeTab === 'products' && (
              <motion.div key="products" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                  <div className="relative flex-1 w-full sm:max-w-md">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="প্রোডাক্ট খুঁজুন..." value={productSearch} onChange={e => setProductSearch(e.target.value)} className="pl-9 bg-card border-border/40" />
                  </div>
                  <Button onClick={() => openProductForm()} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                    <Plus className="w-4 h-4" /> নতুন প্রোডাক্ট
                  </Button>
                </div>

                {/* Product Form Modal */}
                <AnimatePresence>
                  {showProductForm && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                      <div className="rounded-xl bg-card border border-primary/30 p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-foreground">{editingProductId ? '✏️ প্রোডাক্ট এডিট' : '➕ নতুন প্রোডাক্ট'}</h3>
                          <Button variant="ghost" size="icon" onClick={() => setShowProductForm(false)}><X className="w-4 h-4" /></Button>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">প্রোডাক্টের নাম (EN) *</Label>
                            <Input value={productForm.name} onChange={e => { setProductForm(p => ({ ...p, name: e.target.value, slug: generateSlug(e.target.value) })); }} className="bg-secondary border-border/40" placeholder="ChatGPT Pro" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">বাংলা নাম</Label>
                            <Input value={productForm.name_bn} onChange={e => setProductForm(p => ({ ...p, name_bn: e.target.value }))} className="bg-secondary border-border/40" placeholder="চ্যাটজিপিটি প্রো" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">স্লাগ (URL)</Label>
                            <Input value={productForm.slug} onChange={e => setProductForm(p => ({ ...p, slug: e.target.value }))} className="bg-secondary border-border/40" placeholder="auto-generated" />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label className="text-xs text-muted-foreground">বিবরণ</Label>
                          <RichTextEditor value={productForm.description} onChange={v => setProductForm(p => ({ ...p, description: v }))} placeholder="প্রোডাক্টের বিস্তারিত বর্ণনা..." minHeight="120px" />
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">মূল্য (৳) *</Label>
                            <Input type="number" value={productForm.price} onChange={e => setProductForm(p => ({ ...p, price: e.target.value }))} className="bg-secondary border-border/40" placeholder="500" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">আসল মূল্য (৳)</Label>
                            <Input type="number" value={productForm.original_price} onChange={e => setProductForm(p => ({ ...p, original_price: e.target.value }))} className="bg-secondary border-border/40" placeholder="1000" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">ক্যাটেগরি</Label>
                            <Select value={productForm.category} onValueChange={v => setProductForm(p => ({ ...p, category: v }))}>
                              <SelectTrigger className="bg-secondary border-border/40"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="general">সাধারণ</SelectItem>
                                {adminCategories.map(c => (
                                  <SelectItem key={c.id} value={c.name}>{c.name_bn || c.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">স্টক</Label>
                            <Input type="number" value={productForm.stock} onChange={e => setProductForm(p => ({ ...p, stock: e.target.value }))} className="bg-secondary border-border/40" placeholder="-1 = unlimited" />
                          </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">প্রোডাক্ট ইমেজ</Label>
                            <ImageUpload value={productForm.image_url} onChange={url => setProductForm(p => ({ ...p, image_url: url }))} folder="products" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">ডাউনলোড URL (Drive Link)</Label>
                            <Input value={productForm.download_url} onChange={e => setProductForm(p => ({ ...p, download_url: e.target.value }))} className="bg-secondary border-border/40" placeholder="https://drive.google.com/..." />
                          </div>
                          <div className="space-y-2 flex items-center gap-3 pt-5">
                            <Switch checked={(productForm as any).requires_email_access || false} onCheckedChange={v => setProductForm(p => ({ ...p, requires_email_access: v } as any))} />
                            <Label className="text-xs">📧 Email Access Required (অর্ডারে email নেবে)</Label>
                          </div>
                        </div>

                        {/* Variations */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs text-muted-foreground">🎛️ ভেরিয়েশন (যেমন: Shared / Personal Account)</Label>
                            <Button type="button" size="sm" variant="outline" className="h-7 text-xs"
                              onClick={() => setProductForm(p => ({ ...p, variations: [...p.variations, { name: '', name_bn: '', price: '', original_price: '' }] }))}>
                              + যোগ করুন
                            </Button>
                          </div>
                          {productForm.variations.map((v, i) => (
                            <div key={i} className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 bg-secondary/40 rounded-lg border border-border/30">
                              <Input placeholder="নাম (EN)" value={v.name} onChange={e => setProductForm(p => { const vs = [...p.variations]; vs[i] = { ...vs[i], name: e.target.value }; return { ...p, variations: vs }; })} className="bg-secondary border-border/40 text-xs h-8" />
                              <Input placeholder="নাম (BN)" value={v.name_bn} onChange={e => setProductForm(p => { const vs = [...p.variations]; vs[i] = { ...vs[i], name_bn: e.target.value }; return { ...p, variations: vs }; })} className="bg-secondary border-border/40 text-xs h-8" />
                              <Input placeholder="মূল্য" type="number" value={v.price} onChange={e => setProductForm(p => { const vs = [...p.variations]; vs[i] = { ...vs[i], price: e.target.value }; return { ...p, variations: vs }; })} className="bg-secondary border-border/40 text-xs h-8" />
                              <div className="flex gap-1">
                                <Input placeholder="আসল মূল্য" type="number" value={v.original_price} onChange={e => setProductForm(p => { const vs = [...p.variations]; vs[i] = { ...vs[i], original_price: e.target.value }; return { ...p, variations: vs }; })} className="bg-secondary border-border/40 text-xs h-8" />
                                <Button type="button" size="sm" variant="ghost" className="h-8 w-8 p-0 text-destructive hover:bg-destructive/10"
                                  onClick={() => setProductForm(p => ({ ...p, variations: p.variations.filter((_, j) => j !== i) }))}>✕</Button>
                              </div>
                            </div>
                          ))}
                          {productForm.variations.length === 0 && <p className="text-xs text-muted-foreground">ভেরিয়েশন না থাকলে মূল প্রোডাক্টের মূল্য ব্যবহার হবে।</p>}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">ব্যাজ / লেবেল</Label>                            <Select value={productForm.badge || 'none'} onValueChange={v => setProductForm(p => ({ ...p, badge: v === 'none' ? '' : v }))}>
                              <SelectTrigger className="bg-secondary border-border/40"><SelectValue placeholder="লেবেল নেই" /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">❌ লেবেল নেই</SelectItem>
                                <SelectItem value="Hot">🔥 Hot</SelectItem>
                                <SelectItem value="New">🆕 New</SelectItem>
                                <SelectItem value="Sale!">💰 Sale!</SelectItem>
                                <SelectItem value="Best Seller">⭐ Best Seller</SelectItem>
                                <SelectItem value="Mega Deal">💎 Mega Deal</SelectItem>
                                <SelectItem value="Popular">🏆 Popular</SelectItem>
                                <SelectItem value="Limited">⏳ Limited</SelectItem>
                                <SelectItem value="Trending">📈 Trending</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">রেটিং</Label>
                            <Input type="number" step="0.1" value={productForm.rating} onChange={e => setProductForm(p => ({ ...p, rating: e.target.value }))} className="bg-secondary border-border/40" placeholder="4.5" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">রিভিউ সংখ্যা</Label>
                            <Input type="number" value={productForm.reviews} onChange={e => setProductForm(p => ({ ...p, reviews: e.target.value }))} className="bg-secondary border-border/40" placeholder="0" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">বিক্রি সংখ্যা</Label>
                            <Input type="number" value={productForm.sold} onChange={e => setProductForm(p => ({ ...p, sold: e.target.value }))} className="bg-secondary border-border/40" placeholder="0" />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label className="text-xs text-muted-foreground">ফিচার সমূহ (প্রতি লাইনে একটি)</Label>
                          <Textarea value={productForm.features} onChange={e => setProductForm(p => ({ ...p, features: e.target.value }))} className="bg-secondary border-border/40 min-h-[60px]" placeholder="রেসপন্সিভ ডিজাইন&#10;SEO অপ্টিমাইজড&#10;১ বছর সাপোর্ট" />
                        </div>

                        <div className="flex flex-wrap items-center gap-6">
                          <div className="flex items-center gap-2">
                            <Switch checked={productForm.is_active} onCheckedChange={v => setProductForm(p => ({ ...p, is_active: v }))} />
                            <Label className="text-xs">অ্যাক্টিভ</Label>
                          </div>
                          <div className="flex items-center gap-2">
                            <Switch checked={productForm.is_featured} onCheckedChange={v => setProductForm(p => ({ ...p, is_featured: v }))} />
                            <Label className="text-xs">ফিচারড</Label>
                          </div>
                          <div className="flex items-center gap-3">
                            <Label className="text-xs text-muted-foreground">ডেলিভারি</Label>
                            <Select value={productForm.delivery_type} onValueChange={v => setProductForm(p => ({ ...p, delivery_type: v }))}>
                              <SelectTrigger className="w-32 h-8 text-xs bg-secondary border-border/40"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="auto">অটো</SelectItem>
                                <SelectItem value="manual">ম্যানুয়াল</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        {/* Default Reviews */}
                        <div className="space-y-3 pt-2 border-t border-border/20">
                          <div className="flex items-center justify-between">
                            <Label className="text-xs font-semibold text-foreground">⭐ Default Reviews</Label>
                            <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => setDefaultReviews(p => [...p, { name: '', text: '', rating: 5 }])}>
                              <Plus className="w-3 h-3" /> Add Review
                            </Button>
                          </div>
                          {defaultReviews.map((r, i) => (
                            <div key={i} className="p-3 rounded-lg bg-secondary/40 border border-border/20 space-y-2">
                              <div className="flex items-center gap-2">
                                <Input value={r.name} onChange={e => setDefaultReviews(p => p.map((x, j) => j === i ? {...x, name: e.target.value} : x))} placeholder="রিভিউয়ারের নাম" className="bg-secondary border-border/40 text-xs h-8 flex-1" />
                                <div className="flex gap-0.5">
                                  {[1,2,3,4,5].map(s => (
                                    <Star key={s} onClick={() => setDefaultReviews(p => p.map((x, j) => j === i ? {...x, rating: s} : x))}
                                      className={`w-4 h-4 cursor-pointer ${s <= r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`} />
                                  ))}
                                </div>
                                <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={() => setDefaultReviews(p => p.filter((_, j) => j !== i))}>
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                              <Textarea value={r.text} onChange={e => setDefaultReviews(p => p.map((x, j) => j === i ? {...x, text: e.target.value} : x))} placeholder="রিভিউ টেক্সট..." className="bg-secondary border-border/40 text-xs min-h-[60px]" />
                            </div>
                          ))}
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button onClick={saveProduct} disabled={savingProduct} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                            {savingProduct ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            {editingProductId ? 'আপডেট করুন' : 'সেভ করুন'}
                          </Button>
                          <Button variant="outline" onClick={() => setShowProductForm(false)}>বাতিল</Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Products table */}
                <div className="rounded-xl bg-card border border-border/30 overflow-hidden">
                  {loadingProducts ? (
                    <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                  ) : filteredProducts.length === 0 ? (
                    <div className="text-center py-20 text-muted-foreground">
                      <Tags className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p>কোনো প্রোডাক্ট নেই</p>
                      <Button variant="link" className="text-primary mt-2" onClick={() => openProductForm()}>প্রথম প্রোডাক্ট যোগ করুন</Button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border/30 bg-secondary/20">
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">প্রোডাক্ট</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">ক্যাটেগরি</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">মূল্য</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground hidden sm:table-cell">স্ট্যাটাস</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground hidden md:table-cell">ডেলিভারি</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">অ্যাকশন</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/20">
                          {filteredProducts.map(p => (
                            <tr key={p.id} className="hover:bg-secondary/20 transition-colors group">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  {p.image_url ? (
                                    <img src={p.image_url} alt={p.name} className="w-10 h-10 rounded-lg object-cover border border-border/30" />
                                  ) : (
                                    <div className="w-10 h-10 rounded-lg bg-secondary/50 flex items-center justify-center"><ImageIcon className="w-4 h-4 text-muted-foreground" /></div>
                                  )}
                                  <div className="min-w-0">
                                    <p className="text-xs font-medium text-foreground truncate max-w-[200px]">{p.name}</p>
                                    <p className="text-[10px] text-muted-foreground font-mono">/{p.slug}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <span className="text-xs px-2 py-0.5 rounded-full bg-secondary/50 text-muted-foreground">{p.category}</span>
                              </td>
                              <td className="px-4 py-3">
                                <div>
                                  <span className="text-xs font-bold text-foreground">{formatPrice(p.price)}</span>
                                  {p.original_price && <span className="text-[10px] text-muted-foreground line-through ml-1">{formatPrice(p.original_price)}</span>}
                                </div>
                              </td>
                              <td className="px-4 py-3 hidden sm:table-cell">
                                <span className={`text-xs px-2 py-0.5 rounded-full border ${p.is_active ? 'bg-green-500/15 text-green-400 border-green-500/30' : 'bg-red-500/15 text-red-400 border-red-500/30'}`}>
                                  {p.is_active ? 'অ্যাক্টিভ' : 'ইনঅ্যাক্টিভ'}
                                </span>
                                {p.is_featured && <span className="text-[10px] ml-1.5 px-1.5 py-0.5 rounded-full bg-yellow-500/15 text-yellow-400 border border-yellow-500/30">★ ফিচারড</span>}
                              </td>
                              <td className="px-4 py-3 hidden md:table-cell text-xs text-muted-foreground">{p.delivery_type === 'auto' ? 'অটো' : 'ম্যানুয়াল'}</td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-1">
                                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openProductForm(p)}>
                                    <Pencil className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteProduct(p.id)}>
                                    <Trash2 className="w-3.5 h-3.5 text-red-400 hover:text-red-300" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ===== REVIEWS ===== */}
            {activeTab === 'reviews' && (
              <motion.div key="reviews" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                <ReviewsManager products={products} supabase={supabase} />
              </motion.div>
            )}

            {/* ===== CATEGORIES ===== */}
            {activeTab === 'categories' && (
              <motion.div key="categories" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-foreground">ক্যাটেগরি ম্যানেজমেন্ট</h3>
                  <Button onClick={() => openCategoryForm()} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                    <Plus className="w-4 h-4" /> নতুন ক্যাটেগরি
                  </Button>
                </div>

                <AnimatePresence>
                  {showCategoryForm && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                      <div className="rounded-xl bg-card border border-primary/30 p-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-foreground">{editingCategoryId ? '✏️ ক্যাটেগরি এডিট' : '➕ নতুন ক্যাটেগরি'}</h3>
                          <Button variant="ghost" size="icon" onClick={() => setShowCategoryForm(false)}><X className="w-4 h-4" /></Button>
                        </div>
                        <div className="grid sm:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">নাম (EN) *</Label>
                            <Input value={categoryForm.name} onChange={e => setCategoryForm(p => ({ ...p, name: e.target.value, slug: generateSlug(e.target.value) }))} className="bg-secondary border-border/40" placeholder="AI Subscription" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">বাংলা নাম</Label>
                            <Input value={categoryForm.name_bn} onChange={e => setCategoryForm(p => ({ ...p, name_bn: e.target.value }))} className="bg-secondary border-border/40" placeholder="AI সাবস্ক্রিপশন" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">স্লাগ</Label>
                            <Input value={categoryForm.slug} onChange={e => setCategoryForm(p => ({ ...p, slug: e.target.value }))} className="bg-secondary border-border/40" placeholder="auto" />
                          </div>
                        </div>
                        <div className="grid sm:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">ক্যাটেগরি ইমেজ</Label>
                            <ImageUpload value={categoryForm.image_url} onChange={url => setCategoryForm(p => ({ ...p, image_url: url }))} folder="categories" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">ব্যাজ</Label>
                            <Input value={categoryForm.badge} onChange={e => setCategoryForm(p => ({ ...p, badge: e.target.value }))} className="bg-secondary border-border/40" placeholder="UP TO 80% OFF" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">সর্ট অর্ডার</Label>
                            <Input type="number" value={categoryForm.sort_order} onChange={e => setCategoryForm(p => ({ ...p, sort_order: e.target.value }))} className="bg-secondary border-border/40" placeholder="0" />
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <Switch checked={categoryForm.is_active} onCheckedChange={v => setCategoryForm(p => ({ ...p, is_active: v }))} />
                            <Label className="text-xs">অ্যাক্টিভ</Label>
                          </div>
                          <Button onClick={saveCategory} disabled={savingCategory} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                            {savingCategory ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                            {editingCategoryId ? 'আপডেট' : 'সেভ'}
                          </Button>
                          <Button variant="outline" onClick={() => setShowCategoryForm(false)}>বাতিল</Button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="rounded-xl bg-card border border-border/30 overflow-hidden">
                  {loadingCategories ? (
                    <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                  ) : adminCategories.length === 0 ? (
                    <div className="text-center py-20 text-muted-foreground">
                      <LayoutDashboard className="w-12 h-12 mx-auto mb-3 opacity-30" />
                      <p>কোনো ক্যাটেগরি নেই</p>
                      <Button variant="link" className="text-primary mt-2" onClick={() => openCategoryForm()}>প্রথম ক্যাটেগরি যোগ করুন</Button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-border/30 bg-secondary/20">
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">ক্যাটেগরি</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">স্লাগ</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground hidden sm:table-cell">ব্যাজ</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground hidden sm:table-cell">অর্ডার</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">স্ট্যাটাস</th>
                            <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">অ্যাকশন</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/20">
                          {adminCategories.map(c => (
                            <tr key={c.id} className="hover:bg-secondary/20 transition-colors group">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2.5">
                                  {c.image_url ? (
                                    <img src={c.image_url} alt={c.name} className="w-8 h-8 rounded-lg object-cover border border-border/30" />
                                  ) : (
                                    <div className="w-8 h-8 rounded-lg bg-secondary/50 flex items-center justify-center"><ImageIcon className="w-3.5 h-3.5 text-muted-foreground" /></div>
                                  )}
                                  <div>
                                    <p className="text-xs font-medium text-foreground">{c.name}</p>
                                    {c.name_bn && <p className="text-[10px] text-muted-foreground">{c.name_bn}</p>}
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3 text-xs text-muted-foreground font-mono">/{c.slug}</td>
                              <td className="px-4 py-3 hidden sm:table-cell text-xs text-muted-foreground">{c.badge || '—'}</td>
                              <td className="px-4 py-3 hidden sm:table-cell text-xs text-muted-foreground">{c.sort_order}</td>
                              <td className="px-4 py-3">
                                <span className={`text-xs px-2 py-0.5 rounded-full border ${c.is_active ? 'bg-green-500/15 text-green-400 border-green-500/30' : 'bg-red-500/15 text-red-400 border-red-500/30'}`}>
                                  {c.is_active ? 'অ্যাক্টিভ' : 'ইনঅ্যাক্টিভ'}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-1">
                                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openCategoryForm(c)}>
                                    <Pencil className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteCategory(c.id)}>
                                    <Trash2 className="w-3.5 h-3.5 text-red-400 hover:text-red-300" />
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* ===== BLOG ===== */}
            {activeTab === 'blog' && (
              <motion.div key="blog" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                {!showBlogForm ? (
                  <>
                    <div className="flex items-center justify-between flex-wrap gap-4">
                      <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                        <Globe className="w-5 h-5 text-primary" /> ব্লগ পোস্ট ({blogPosts.length})
                      </h2>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={fetchBlogPosts}><RefreshCw className="w-4 h-4" /></Button>
                        <Button size="sm" onClick={() => { setBlogForm({ title_bn: '', title_en: '', slug: '', excerpt_bn: '', excerpt_en: '', content_bn: '', content_en: '', tag: '', image_url: '', gradient: 'from-violet-900/30 to-purple-900/30', read_time: '5 min', is_published: false, meta_title: '', meta_description: '', meta_keywords: '', og_image: '', canonical_url: '' }); setEditingBlogId(null); setShowBlogForm(true); setBlogEditorTab('content'); }} className="gradient-bg text-primary-foreground gap-1.5">
                          <Plus className="w-4 h-4" /> নতুন পোস্ট
                        </Button>
                      </div>
                    </div>

                    {loadingBlog ? (
                      <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                    ) : (
                      <div className="rounded-xl bg-card border border-border/30 overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="bg-secondary/50 border-b border-border/30">
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">#</th>
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">টাইটেল</th>
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">ট্যাগ</th>
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">স্ট্যাটাস</th>
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">তারিখ</th>
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">SEO</th>
                                <th className="text-left px-4 py-3 font-medium text-muted-foreground">অ্যাকশন</th>
                              </tr>
                            </thead>
                            <tbody>
                              {blogPosts.map((post, i) => (
                                <tr key={post.id} className="border-b border-border/10 hover:bg-secondary/20">
                                  <td className="px-4 py-3 text-muted-foreground">{i + 1}</td>
                                  <td className="px-4 py-3">
                                    <div className="font-medium text-foreground line-clamp-1">{post.title_bn || post.title_en}</div>
                                    <div className="text-xs text-muted-foreground">/{post.slug}</div>
                                  </td>
                                  <td className="px-4 py-3"><span className="px-2 py-0.5 rounded text-[10px] bg-primary/10 text-primary">{post.tag || '-'}</span></td>
                                  <td className="px-4 py-3">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${post.is_published ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'}`}>
                                      {post.is_published ? 'পাবলিশড' : 'ড্রাফট'}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-xs text-muted-foreground">{new Date(post.created_at).toLocaleDateString('bn-BD')}</td>
                                  <td className="px-4 py-3">
                                    <span className={`text-[10px] ${post.meta_title ? 'text-green-400' : 'text-muted-foreground/30'}`}>
                                      {post.meta_title ? '✅' : '❌'}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3">
                                    <div className="flex gap-1">
                                      <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => {
                                        setBlogForm({
                                          title_bn: post.title_bn || '', title_en: post.title_en || '', slug: post.slug,
                                          excerpt_bn: post.excerpt_bn || '', excerpt_en: post.excerpt_en || '',
                                          content_bn: post.content_bn || '', content_en: post.content_en || '',
                                          tag: post.tag || '', image_url: post.image_url || '', gradient: post.gradient || '',
                                          read_time: post.read_time || '5 min', is_published: post.is_published,
                                          meta_title: post.meta_title || '', meta_description: post.meta_description || '',
                                          meta_keywords: post.meta_keywords || '', og_image: post.og_image || '', canonical_url: post.canonical_url || '',
                                        });
                                        setEditingBlogId(post.id);
                                        setShowBlogForm(true);
                                        setBlogEditorTab('content');
                                      }}>
                                        <Pencil className="w-3.5 h-3.5" />
                                      </Button>
                                      <Button size="sm" variant="ghost" className="h-7 px-2 text-destructive hover:text-destructive" onClick={async () => {
                                        if (confirm('ডিলিট করতে চান?')) {
                                          await supabase.from('blog_posts').delete().eq('id', post.id);
                                          fetchBlogPosts();
                                          toast.success('পোস্ট ডিলিট হয়েছে');
                                        }
                                      }}>
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          {blogPosts.length === 0 && (
                            <div className="text-center py-12 text-muted-foreground">
                              <Globe className="w-10 h-10 mx-auto mb-3 opacity-30" />
                              <p>কোনো ব্লগ পোস্ট নেই</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  /* Blog Editor */
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-bold text-foreground">
                        {editingBlogId ? '✏️ পোস্ট এডিট করুন' : '➕ নতুন পোস্ট'}
                      </h2>
                      <Button variant="ghost" onClick={() => setShowBlogForm(false)}><X className="w-4 h-4 mr-1" /> বন্ধ করুন</Button>
                    </div>

                    {/* Editor Tabs */}
                    <div className="flex gap-2">
                      <button onClick={() => setBlogEditorTab('content')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${blogEditorTab === 'content' ? 'bg-primary text-primary-foreground' : 'bg-secondary/50 text-muted-foreground hover:text-foreground'}`}>
                        📝 কন্টেন্ট
                      </button>
                      <button onClick={() => setBlogEditorTab('seo')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${blogEditorTab === 'seo' ? 'bg-primary text-primary-foreground' : 'bg-secondary/50 text-muted-foreground hover:text-foreground'}`}>
                        🔍 SEO
                      </button>
                    </div>

                    {blogEditorTab === 'content' && (
                      <div className="space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">টাইটেল (বাংলা) *</Label>
                            <Input value={blogForm.title_bn} onChange={e => setBlogForm(f => ({ ...f, title_bn: e.target.value }))} className="bg-secondary border-border/40" placeholder="ব্লগ টাইটেল বাংলায়" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">Title (English) *</Label>
                            <Input value={blogForm.title_en} onChange={e => setBlogForm(f => ({ ...f, title_en: e.target.value }))} className="bg-secondary border-border/40" placeholder="Blog title in English" />
                          </div>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">Slug (URL) *</Label>
                            <Input value={blogForm.slug} onChange={e => setBlogForm(f => ({ ...f, slug: e.target.value }))} className="bg-secondary border-border/40 font-mono text-xs" placeholder="my-blog-post" />
                            {!blogForm.slug && blogForm.title_en && (
                              <Button size="sm" variant="ghost" className="text-xs h-6" onClick={() => setBlogForm(f => ({ ...f, slug: f.title_en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') }))}>
                                অটো জেনারেট
                              </Button>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">ট্যাগ</Label>
                            <Input value={blogForm.tag} onChange={e => setBlogForm(f => ({ ...f, tag: e.target.value }))} className="bg-secondary border-border/40" placeholder="AI, VPN, Design..." />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">পড়ার সময়</Label>
                            <Input value={blogForm.read_time} onChange={e => setBlogForm(f => ({ ...f, read_time: e.target.value }))} className="bg-secondary border-border/40" placeholder="5 min" />
                          </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">ব্লগ ইমেজ</Label>
                            <ImageUpload value={blogForm.image_url} onChange={url => setBlogForm(f => ({ ...f, image_url: url }))} folder="blog" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">গ্রেডিয়েন্ট (ইমেজ না থাকলে)</Label>
                            <Input value={blogForm.gradient} onChange={e => setBlogForm(f => ({ ...f, gradient: e.target.value }))} className="bg-secondary border-border/40 text-xs" />
                          </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">সংক্ষিপ্ত বিবরণ (বাংলা)</Label>
                            <Textarea value={blogForm.excerpt_bn} onChange={e => setBlogForm(f => ({ ...f, excerpt_bn: e.target.value }))} className="bg-secondary border-border/40 min-h-[80px]" placeholder="সংক্ষিপ্ত বিবরণ বাংলায়..." />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">Excerpt (English)</Label>
                            <Textarea value={blogForm.excerpt_en} onChange={e => setBlogForm(f => ({ ...f, excerpt_en: e.target.value }))} className="bg-secondary border-border/40 min-h-[80px]" placeholder="Short description in English..." />
                          </div>
                        </div>

                        {/* Content Editor */}
                        <div className="rounded-xl bg-card border border-border/30 p-4 space-y-4">
                          <h3 className="font-semibold text-foreground text-sm">📝 কন্টেন্ট এডিটর</h3>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground font-semibold">বাংলা কন্টেন্ট</Label>
                            <RichTextEditor value={blogForm.content_bn} onChange={v => setBlogForm(f => ({ ...f, content_bn: v }))} placeholder="বাংলায় লিখুন..." minHeight="220px" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground font-semibold">English Content</Label>
                            <RichTextEditor value={blogForm.content_en} onChange={v => setBlogForm(f => ({ ...f, content_en: v }))} placeholder="Write in English..." minHeight="220px" />
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <Switch checked={blogForm.is_published} onCheckedChange={v => setBlogForm(f => ({ ...f, is_published: v }))} />
                          <Label className="text-sm">{blogForm.is_published ? '✅ পাবলিশড' : '📝 ড্রাফট'}</Label>
                        </div>
                      </div>
                    )}

                    {blogEditorTab === 'seo' && (
                      <div className="rounded-xl bg-card border border-border/30 p-6 space-y-4">
                        <h3 className="font-semibold text-foreground flex items-center gap-2">🔍 SEO সেটিংস</h3>
                        <p className="text-xs text-muted-foreground">সার্চ ইঞ্জিনে আপনার পোস্ট ভালোভাবে র‍্যাংক করাতে এই ফিল্ডগুলো পূরণ করুন।</p>

                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">Meta Title <span className="text-destructive">(&lt;60 chars)</span></Label>
                            <Input value={blogForm.meta_title} onChange={e => setBlogForm(f => ({ ...f, meta_title: e.target.value }))} className="bg-secondary border-border/40" placeholder="SEO Title - ৬০ ক্যারেক্টারের মধ্যে" />
                            <div className="text-[10px] text-muted-foreground">{blogForm.meta_title.length}/60 ক্যারেক্টার</div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">Meta Description <span className="text-destructive">(&lt;160 chars)</span></Label>
                            <Textarea value={blogForm.meta_description} onChange={e => setBlogForm(f => ({ ...f, meta_description: e.target.value }))} className="bg-secondary border-border/40 min-h-[80px]" placeholder="সার্চ রেজাল্টে যা দেখাবে — ১৬০ ক্যারেক্টারের মধ্যে" />
                            <div className="text-[10px] text-muted-foreground">{blogForm.meta_description.length}/160 ক্যারেক্টার</div>
                          </div>

                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">Keywords (কমা দিয়ে আলাদা)</Label>
                            <Input value={blogForm.meta_keywords} onChange={e => setBlogForm(f => ({ ...f, meta_keywords: e.target.value }))} className="bg-secondary border-border/40" placeholder="chatgpt, ai, premium, subscription" />
                          </div>

                          <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">OG Image URL</Label>
                              <Input value={blogForm.og_image} onChange={e => setBlogForm(f => ({ ...f, og_image: e.target.value }))} className="bg-secondary border-border/40" placeholder="https://..." />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">Canonical URL</Label>
                              <Input value={blogForm.canonical_url} onChange={e => setBlogForm(f => ({ ...f, canonical_url: e.target.value }))} className="bg-secondary border-border/40" placeholder="https://yoursite.com/blog/..." />
                            </div>
                          </div>

                          {/* SEO Preview */}
                          <div className="rounded-lg bg-secondary/30 border border-border/20 p-4 space-y-1">
                            <p className="text-xs text-muted-foreground mb-2">🔍 Google সার্চ প্রিভিউ:</p>
                            <p className="text-sm text-blue-400 font-medium line-clamp-1">{blogForm.meta_title || blogForm.title_en || 'Page Title'}</p>
                            <p className="text-xs text-green-500">{blogForm.canonical_url || `yoursite.com/blog/${blogForm.slug || 'post-slug'}`}</p>
                            <p className="text-xs text-muted-foreground line-clamp-2">{blogForm.meta_description || blogForm.excerpt_en || 'Meta description will appear here...'}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Save Button */}
                    <div className="flex gap-3">
                      <Button disabled={savingBlog || !blogForm.title_bn || !blogForm.slug} onClick={async () => {
                        setSavingBlog(true);
                        try {
                          const payload = {
                            ...blogForm,
                            published_at: blogForm.is_published ? (editingBlogId ? undefined : new Date().toISOString()) : null,
                          };
                          if (editingBlogId) {
                            const { error } = await supabase.from('blog_posts').update(payload).eq('id', editingBlogId);
                            if (error) throw error;
                            toast.success('পোস্ট আপডেট হয়েছে');
                          } else {
                            const { error } = await supabase.from('blog_posts').insert(payload);
                            if (error) throw error;
                            toast.success('নতুন পোস্ট তৈরি হয়েছে');
                          }
                          setShowBlogForm(false);
                          fetchBlogPosts();
                        } catch (err: any) {
                          toast.error('সমস্যা: ' + (err?.message || 'Unknown'));
                        } finally {
                          setSavingBlog(false);
                        }
                      }} className="gradient-bg text-primary-foreground gap-1.5">
                        {savingBlog ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        {editingBlogId ? 'আপডেট করুন' : 'পোস্ট তৈরি করুন'}
                      </Button>
                      <Button variant="outline" onClick={() => setShowBlogForm(false)}>বাতিল</Button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ===== PAGES ===== */}
            {activeTab === 'pages' && (
              <motion.div key="pages" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <PageEditor />
              </motion.div>
            )}

            

            {/* ===== MARKETING ===== */}
            {activeTab === 'marketing' && (() => {
              const filteredSubs = subscribers.filter(s => {
                if (subscriberSearch && !s.email?.toLowerCase().includes(subscriberSearch.toLowerCase()) && !s.name?.toLowerCase().includes(subscriberSearch.toLowerCase())) return false;
                if (subscriberDateFrom && new Date(s.created_at) < new Date(subscriberDateFrom)) return false;
                if (subscriberDateTo && new Date(s.created_at) > new Date(subscriberDateTo + 'T23:59:59')) return false;
                return true;
              });
              const allFilteredSelected = filteredSubs.length > 0 && filteredSubs.every(s => selectedSubscriberIds.has(s.id));
              const selectedEmails = subscribers.filter(s => selectedSubscriberIds.has(s.id)).map(s => s.email);

              return (
              <motion.div key="marketing" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                    <Mail className="w-5 h-5 text-primary" /> মার্কেটিং — সাবস্ক্রাইবার
                  </h2>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">মোট: {subscribers.filter(s => s.is_active).length} সক্রিয় / {subscribers.length} জন</span>
                    <Button size="sm" variant="outline" onClick={() => {
                      const csvContent = 'Name,Email,Status,Date\n' + subscribers.map(s => `${s.name || ''},${s.email},${s.is_active ? 'active' : 'unsubscribed'},${new Date(s.created_at).toLocaleDateString()}`).join('\n');
                      const blob = new Blob([csvContent], { type: 'text/csv' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a'); a.href = url; a.download = 'subscribers.csv'; a.click();
                      URL.revokeObjectURL(url);
                      toast.success('CSV ডাউনলোড হয়েছে');
                    }}><Download className="w-4 h-4 mr-1" /> Export CSV</Button>
                    <Button size="sm" variant="outline" onClick={fetchSubscribers}><RefreshCw className="w-4 h-4" /></Button>
                  </div>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-3 items-end">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input value={subscriberSearch} onChange={e => setSubscriberSearch(e.target.value)} placeholder="নাম / ইমেইল সার্চ..." className="pl-10 bg-secondary border-border/40 w-52" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">তারিখ থেকে</Label>
                    <Input type="date" value={subscriberDateFrom} onChange={e => setSubscriberDateFrom(e.target.value)} className="bg-secondary border-border/40 w-40 text-xs" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">তারিখ পর্যন্ত</Label>
                    <Input type="date" value={subscriberDateTo} onChange={e => setSubscriberDateTo(e.target.value)} className="bg-secondary border-border/40 w-40 text-xs" />
                  </div>
                  {(subscriberSearch || subscriberDateFrom || subscriberDateTo) && (
                    <Button size="sm" variant="ghost" onClick={() => { setSubscriberSearch(''); setSubscriberDateFrom(''); setSubscriberDateTo(''); }} className="text-xs text-muted-foreground">ক্লিয়ার</Button>
                  )}
                </div>

                {/* Selection info */}
                {selectedSubscriberIds.size > 0 && (
                  <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-primary/10 border border-primary/20 text-sm">
                    <span className="text-primary font-medium">{selectedSubscriberIds.size} জন সিলেক্ট করা হয়েছে</span>
                    <button onClick={() => setSelectedSubscriberIds(new Set())} className="text-xs text-muted-foreground hover:text-foreground underline">সব বাতিল</button>
                    <button onClick={() => setSelectedSubscriberIds(new Set(filteredSubs.map(s => s.id)))} className="text-xs text-muted-foreground hover:text-foreground underline">ফিল্টার করা সব সিলেক্ট</button>
                    <button onClick={() => setSelectedSubscriberIds(new Set(subscribers.filter(s => s.is_active).map(s => s.id)))} className="text-xs text-muted-foreground hover:text-foreground underline">সব সক্রিয় সিলেক্ট</button>
                  </div>
                )}

                {/* Table */}
                {loadingSubscribers ? (
                  <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                ) : (
                  <div className="rounded-xl bg-card border border-border/30 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-secondary/50 border-b border-border/30">
                            <th className="px-4 py-3">
                              <input type="checkbox" checked={allFilteredSelected} onChange={() => {
                                if (allFilteredSelected) setSelectedSubscriberIds(prev => { const n = new Set(prev); filteredSubs.forEach(s => n.delete(s.id)); return n; });
                                else setSelectedSubscriberIds(prev => { const n = new Set(prev); filteredSubs.forEach(s => n.add(s.id)); return n; });
                              }} className="accent-primary w-4 h-4 cursor-pointer" />
                            </th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">#</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">নাম</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">ইমেইল</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">স্ট্যাটাস</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">তারিখ</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">অ্যাকশন</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredSubs.map((sub, i) => (
                            <tr key={sub.id} className={`border-b border-border/10 hover:bg-secondary/20 ${selectedSubscriberIds.has(sub.id) ? 'bg-primary/5' : ''}`}>
                              <td className="px-4 py-3">
                                <input type="checkbox" checked={selectedSubscriberIds.has(sub.id)} onChange={() => {
                                  setSelectedSubscriberIds(prev => { const n = new Set(prev); n.has(sub.id) ? n.delete(sub.id) : n.add(sub.id); return n; });
                                }} className="accent-primary w-4 h-4 cursor-pointer" />
                              </td>
                              <td className="px-4 py-3 text-muted-foreground">{i + 1}</td>
                              <td className="px-4 py-3 text-foreground text-xs">{sub.name || '—'}</td>
                              <td className="px-4 py-3 text-foreground font-medium">{sub.email}</td>
                              <td className="px-4 py-3">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${sub.is_active ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
                                  {sub.is_active ? 'সক্রিয়' : 'আনসাবস্ক্রাইব'}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-muted-foreground text-xs">{new Date(sub.created_at).toLocaleDateString('bn-BD')}</td>
                              <td className="px-4 py-3 flex items-center gap-1">
                                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={async () => {
                                  await supabase.from('subscribers').update({ is_active: !sub.is_active, unsubscribed_at: sub.is_active ? new Date().toISOString() : null }).eq('id', sub.id);
                                  fetchSubscribers();
                                  toast.success(sub.is_active ? 'আনসাবস্ক্রাইব করা হয়েছে' : 'আবার সক্রিয় করা হয়েছে');
                                }}>{sub.is_active ? 'আনসাবস্ক্রাইব' : 'সক্রিয় করুন'}</Button>
                                <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive" onClick={async () => {
                                  if (confirm('ডিলিট করতে চান?')) { await supabase.from('subscribers').delete().eq('id', sub.id); fetchSubscribers(); toast.success('ডিলিট হয়েছে'); }
                                }}><Trash2 className="w-3 h-3" /></Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {filteredSubs.length === 0 && (
                        <div className="text-center py-12 text-muted-foreground">
                          <Mail className="w-10 h-10 mx-auto mb-3 opacity-30" />
                          <p>{subscribers.length === 0 ? 'এখনো কোনো সাবস্ক্রাইবার নেই' : 'কোনো ফলাফল পাওয়া যায়নি'}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Promo Email Compose */}
                <div className="rounded-xl bg-card border border-border/30 p-6 space-y-4">
                  <h3 className="font-semibold text-foreground flex items-center gap-2">
                    <Send className="w-4 h-4 text-primary" /> প্রোমো ইমেইল পাঠান
                  </h3>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <button onClick={() => setSelectedSubscriberIds(new Set(subscribers.filter(s => s.is_active).map(s => s.id)))}
                      className="px-3 py-1.5 rounded-lg bg-secondary hover:bg-secondary/80 text-foreground transition-colors">
                      সব সক্রিয় সিলেক্ট ({subscribers.filter(s => s.is_active).length} জন)
                    </button>
                    <button onClick={() => setSelectedSubscriberIds(new Set(filteredSubs.map(s => s.id)))}
                      className="px-3 py-1.5 rounded-lg bg-secondary hover:bg-secondary/80 text-foreground transition-colors">
                      ফিল্টার করা সব সিলেক্ট ({filteredSubs.length} জন)
                    </button>
                    <button onClick={() => setSelectedSubscriberIds(new Set())}
                      className="px-3 py-1.5 rounded-lg bg-secondary hover:bg-secondary/80 text-muted-foreground transition-colors">
                      সিলেকশন বাতিল
                    </button>
                  </div>
                  <div className="px-3 py-2 rounded-lg bg-secondary/50 text-xs text-muted-foreground">
                    {selectedSubscriberIds.size > 0
                      ? <span className="text-primary font-medium">✓ {selectedSubscriberIds.size} জন সিলেক্ট করা — এদের কাছে ইমেইল যাবে</span>
                      : <span>⚠️ কাউকে সিলেক্ট করা হয়নি — উপরের বাটন বা checkbox দিয়ে সিলেক্ট করুন</span>
                    }
                  </div>
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">সাবজেক্ট</Label>
                      <Input value={promoSubject} onChange={e => setPromoSubject(e.target.value)} className="bg-secondary border-border/40" placeholder="🎉 স্পেশাল অফার — ৫০% ছাড়!" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">ইমেইল বডি</Label>
                      <RichTextEditor value={promoBody} onChange={setPromoBody} placeholder="স্পেশাল অফার লিখুন..." minHeight="180px" />
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <Button
                        disabled={!promoSubject || !promoBody || sendingPromo || !siteSettings.smtp?.enabled || selectedSubscriberIds.size === 0}
                        onClick={async () => {
                          setSendingPromo(true);
                          try {
                            if (selectedEmails.length === 0) { toast.error('কাউকে সিলেক্ট করা হয়নি'); return; }
                            const { error } = await supabase.functions.invoke('send-promo-email', {
                              body: { subject: promoSubject, html: promoBody, recipients: selectedEmails }
                            });
                            if (error) throw error;
                            toast.success(`${selectedEmails.length} জনকে ইমেইল পাঠানো হয়েছে`);
                            setPromoSubject(''); setPromoBody(''); setSelectedSubscriberIds(new Set());
                          } catch (err: any) {
                            toast.error('ইমেইল পাঠাতে সমস্যা: ' + (err?.message || 'Unknown error'));
                          } finally { setSendingPromo(false); }
                        }}
                        className="gradient-bg text-primary-foreground gap-1.5">
                        {sendingPromo ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        পাঠান ({selectedSubscriberIds.size} জনকে)
                      </Button>
                      {!siteSettings.smtp?.enabled && <p className="text-xs text-destructive">⚠️ SMTP সেটিংস কনফিগার করুন</p>}
                    </div>
                  </div>
                </div>

                {/* ===== COUPON MANAGEMENT ===== */}
                <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">🎟️ কুপন ম্যানেজমেন্ট</h3>
                    <Button size="sm" variant="outline" onClick={fetchCoupons} className="h-7 text-xs gap-1"><RefreshCw className="w-3 h-3" /></Button>
                  </div>

                  {/* Add coupon form */}
                  <div className="rounded-lg bg-secondary/40 border border-border/20 p-4 space-y-3">
                    <p className="text-xs font-semibold text-muted-foreground">নতুন কুপন যোগ করুন</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">কুপন কোড *</Label>
                        <Input value={couponForm.code} onChange={e => setCouponForm(p => ({ ...p, code: e.target.value.toUpperCase() }))} placeholder="SAVE10" className="bg-secondary border-border/40 font-mono" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">ধরন</Label>
                        <select value={couponForm.type} onChange={e => setCouponForm(p => ({ ...p, type: e.target.value }))} className="w-full px-3 py-2 rounded-lg bg-secondary border border-border/40 text-sm text-foreground">
                          <option value="percent">% পার্সেন্ট</option>
                          <option value="fixed">৳ ফিক্সড</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">মান *</Label>
                        <Input type="number" value={couponForm.value} onChange={e => setCouponForm(p => ({ ...p, value: e.target.value }))} placeholder={couponForm.type === 'percent' ? '10' : '50'} className="bg-secondary border-border/40" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">সর্বনিম্ন অর্ডার (৳)</Label>
                        <Input type="number" value={couponForm.minOrder} onChange={e => setCouponForm(p => ({ ...p, minOrder: e.target.value }))} placeholder="300" className="bg-secondary border-border/40" />
                      </div>
                      {couponForm.type === 'percent' && (
                        <div className="space-y-1">
                          <Label className="text-xs text-muted-foreground">সর্বোচ্চ ছাড় (৳)</Label>
                          <Input type="number" value={couponForm.maxDiscount} onChange={e => setCouponForm(p => ({ ...p, maxDiscount: e.target.value }))} placeholder="200" className="bg-secondary border-border/40" />
                        </div>
                      )}
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">মেয়াদ শেষ</Label>
                        <Input type="date" value={couponForm.expiresAt} onChange={e => setCouponForm(p => ({ ...p, expiresAt: e.target.value }))} className="bg-secondary border-border/40" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">লেবেল (বাংলা)</Label>
                        <Input value={couponForm.label} onChange={e => setCouponForm(p => ({ ...p, label: e.target.value }))} placeholder="১০% ছাড়" className="bg-secondary border-border/40" />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">লেবেল (English)</Label>
                        <Input value={couponForm.labelEn} onChange={e => setCouponForm(p => ({ ...p, labelEn: e.target.value }))} placeholder="10% off" className="bg-secondary border-border/40" />
                      </div>
                    </div>
                    <Button size="sm" onClick={async () => {
                      if (!couponForm.code || !couponForm.value) { toast.error('কোড ও মান দিন'); return; }
                      const newCoupon = {
                        code: couponForm.code,
                        type: couponForm.type,
                        value: Number(couponForm.value),
                        minOrder: couponForm.minOrder ? Number(couponForm.minOrder) : undefined,
                        maxDiscount: couponForm.maxDiscount ? Number(couponForm.maxDiscount) : undefined,
                        expiresAt: couponForm.expiresAt || undefined,
                        label: couponForm.label || couponForm.code,
                        labelEn: couponForm.labelEn || couponForm.code,
                        isActive: true,
                      };
                      const updated = [...coupons, newCoupon];
                      setCoupons(updated);
                      await saveCoupons(updated);
                      setCouponForm({ code: '', type: 'percent', value: '', minOrder: '', maxDiscount: '', expiresAt: '', label: '', labelEn: '', isActive: true });
                    }} className="gradient-bg text-primary-foreground border-0 gap-1.5">
                      <Plus className="w-4 h-4" /> কুপন যোগ করুন
                    </Button>
                  </div>

                  {/* Coupon list */}
                  {coupons.length === 0 ? (
                    <p className="text-center text-sm text-muted-foreground py-6">কোনো কুপন নেই</p>
                  ) : (
                    <div className="space-y-2">
                      {coupons.map((c: any, idx: number) => (
                        <div key={idx} className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${c.isActive !== false ? 'bg-card border-border/30' : 'bg-secondary/30 border-border/20 opacity-60'}`}>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono font-bold text-primary text-sm">{c.code}</span>
                              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                                {c.type === 'percent' ? `${c.value}%` : `৳${c.value}`} ছাড়
                              </span>
                              {c.minOrder && <span className="text-xs text-muted-foreground">সর্বনিম্ন ৳{c.minOrder}</span>}
                              {c.maxDiscount && <span className="text-xs text-muted-foreground">সর্বোচ্চ ৳{c.maxDiscount}</span>}
                              {c.expiresAt && <span className="text-xs text-muted-foreground">মেয়াদ: {new Date(c.expiresAt).toLocaleDateString('bn-BD')}</span>}
                              {c.isActive === false && <span className="text-xs text-destructive">বন্ধ</span>}
                            </div>
                            <p className="text-xs text-muted-foreground mt-0.5">{c.label} / {c.labelEn}</p>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <Switch checked={c.isActive !== false} onCheckedChange={async (v) => {
                              const updated = coupons.map((x: any, i: number) => i === idx ? { ...x, isActive: v } : x);
                              setCoupons(updated);
                              await saveCoupons(updated);
                            }} />
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-destructive" onClick={async () => {
                              if (!confirm('এই কুপন ডিলিট করবেন?')) return;
                              const updated = coupons.filter((_: any, i: number) => i !== idx);
                              setCoupons(updated);
                              await saveCoupons(updated);
                            }}><Trash2 className="w-3.5 h-3.5" /></Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </motion.div>
              );
            })()}


            {activeTab === 'settings' && (
              <motion.div key="settings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                {/* Settings sub-tabs */}
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'header' as const, icon: LayoutDashboard, label: 'হেডার (Header)' },
                    { id: 'general' as const, icon: Settings, label: 'জেনারেল' },
                    { id: 'seo' as const, icon: Globe, label: 'SEO' },
                    { id: 'footer' as const, icon: Globe, label: 'ফুটার' },
                    { id: 'hero_section' as const, icon: LayoutDashboard, label: 'হিরো সেকশন' },
                    { id: 'payment' as const, icon: Wallet, label: 'পেমেন্ট মেথড' },
                    { id: 'smtp' as const, icon: Mail, label: 'SMTP / ইমেইল' },
                    { id: 'pixel' as const, icon: Globe, label: 'Facebook Pixel' },
                    { id: 'home_products' as const, icon: Package, label: 'হোম প্রোডাক্ট' },
                    { id: 'home_courses' as const, icon: BookOpen, label: 'হোম কোর্স' },
                    { id: 'account' as const, icon: Key, label: 'অ্যাকাউন্ট' },
                    { id: 'about_page' as const, icon: Globe, label: 'About পেজ' },
                    { id: 'ai_chat' as const, icon: MessageCircle, label: 'AI Chat' },                  ].map(tab => (
                    <button key={tab.id} onClick={() => setSettingsTab(tab.id as any)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${settingsTab === tab.id ? 'bg-primary text-primary-foreground shadow-md' : 'bg-secondary/50 text-muted-foreground hover:text-foreground hover:bg-secondary'}`}>
                      <tab.icon className="w-3.5 h-3.5" />{tab.label}
                    </button>
                  ))}
                </div>

                {loadingSettings ? (
                  <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                ) : (
                  <>
                    {/* ===== HEADER SETTINGS ===== */}
                    {settingsTab === 'header' && (
                      <div className="space-y-6">
                        {/* Top Bar */}
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">📢 টপ বার / ব্যানার</h3>
                          <div className="flex items-center gap-2 mb-2">
                            <Switch checked={siteSettings.general_settings?.top_bar_enabled ?? true} onCheckedChange={v => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, top_bar_enabled: v } }))} />
                            <Label className="text-xs">{siteSettings.general_settings?.top_bar_enabled !== false ? 'দেখানো হচ্ছে' : 'লুকানো'}</Label>
                          </div>
                          <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">টপ বার টেক্সট (বাংলা)</Label>
                              <Input value={siteSettings.general_settings?.top_bar_text_bn || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, top_bar_text_bn: e.target.value } }))} className="bg-secondary border-border/40" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">টপ বার টেক্সট (English)</Label>
                              <Input value={siteSettings.general_settings?.top_bar_text_en || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, top_bar_text_en: e.target.value } }))} className="bg-secondary border-border/40" />
                            </div>
                          </div>
                        </div>

                        

                        {/* Dark Mode */}
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">🌙 ডার্ক/লাইট মোড</h3>
                          <div className="flex items-center gap-2">
                            <Switch checked={siteSettings.general_settings?.dark_mode_default !== false} onCheckedChange={v => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, dark_mode_default: v } }))} />
                            <Label className="text-xs">{siteSettings.general_settings?.dark_mode_default !== false ? 'ডিফল্ট ডার্ক মোড' : 'ডিফল্ট লাইট মোড'}</Label>
                          </div>
                          <p className="text-xs text-muted-foreground">ইউজার ম্যানুয়ালি পরিবর্তন করতে পারবে, এটি শুধু প্রাথমিক মোড।</p>
                        </div>

                        {/* Sale Booster Toggle */}
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-3">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">🔔 সেলস পপআপ (Sale Booster)</h3>
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-foreground">সেলস নোটিফিকেশন পপআপ</p>
                              <p className="text-xs text-muted-foreground">হোমপেজে "X ব্যক্তি Y প্রোডাক্ট কিনেছেন" পপআপ দেখাবে</p>
                            </div>
                            <Switch checked={siteSettings.general_settings?.sale_booster_enabled !== false} onCheckedChange={v => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, sale_booster_enabled: v } }))} />
                          </div>
                        </div>

                        {/* Save Button */}
                        <Button onClick={() => { saveSetting('general_settings', siteSettings.general_settings); invalidateSiteSettings(); }} disabled={savingSettings === 'general_settings'} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                          {savingSettings === 'general_settings' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সেভ করুন
                        </Button>
                      </div>
                    )}

                    {/* ===== SEO SETTINGS ===== */}
                    {settingsTab === 'seo' && (
                      <div className="space-y-6">
                        {/* Global SEO */}
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">🌐 গ্লোবাল SEO সেটিংস</h3>
                          <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">ওয়েবসাইটের টাইটেল (Title)</Label>
                              <Input value={siteSettings.seo_settings?.default_title || defaultSeoSettings.default_title} onChange={e => setSiteSettings(s => ({ ...s, seo_settings: { ...defaultSeoSettings, ...s.seo_settings, default_title: e.target.value } }))} />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">ওয়েবসাইটের ফেভিকন (Favicon)</Label>
                              <ImageUpload value={siteSettings.seo_settings?.favicon_url || defaultSeoSettings.favicon_url} onChange={url => setSiteSettings(s => ({ ...s, seo_settings: { ...defaultSeoSettings, ...s.seo_settings, favicon_url: url } }))} folder="logo" />
                            </div>
                          </div>
                        </div>
                        <div className="flex justify-end pt-4">
                          <Button onClick={() => { saveSetting('seo_settings', siteSettings.seo_settings); invalidateSeoSettingsAndNotify(); }} disabled={savingSettings === 'seo_settings'} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 h-8">
                            {savingSettings === 'seo_settings' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} সেটিংস সেভ করুন
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* ===== HERO SECTION EDITOR ===== */}
                    {settingsTab === 'hero_section' && (
                      <div className="space-y-6">
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">
                            <LayoutDashboard className="w-4 h-4 text-primary" /> হিরো সেকশন স্টাইল (ডিজাইন)
                          </h3>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">ডিজাইন ধরন (Theme Type)</Label>
                            <select
                              value={siteSettings.general_settings?.hero_type || 'template'}
                              onChange={(e) => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_type: e.target.value as any } }))}
                              className="w-full bg-secondary border border-border/40 text-sm rounded-md px-3 py-2"
                            >
                              <option value="template">ডিফল্ট টেমপ্লেট (টেক্সট ও বাটন)</option>
                              <option value="custom_html">কাস্টম HTML (অ্যাডভান্সড)</option>
                            </select>
                            <p className="text-xs text-muted-foreground mt-1">
                              "কাস্টম HTML" সিলেক্ট করলে আপনি নিজের ইচ্ছামতো কোড বসিয়ে ডিজাইন করতে পারবেন।
                            </p>
                          </div>
                        </div>

                        {siteSettings.general_settings?.hero_type === 'custom_html' && (
                          <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                            <h3 className="font-semibold text-foreground flex items-center gap-2">
                              <Code className="w-4 h-4 text-primary" /> কাস্টম HTML কোড
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label className="text-xs">Light Theme HTML</Label>
                                <textarea 
                                  value={siteSettings.general_settings?.hero_custom_html_light || siteSettings.general_settings?.hero_custom_html || ''} 
                                  onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_custom_html_light: e.target.value } }))} 
                                  className="w-full h-48 bg-secondary border border-border/40 p-3 rounded-md text-sm font-mono text-foreground" 
                                  placeholder={'<div className="bg-white">...</div>'} 
                                />
                              </div>
                              <div className="space-y-2">
                                <Label className="text-xs">Dark Theme HTML (ঐচ্ছিক)</Label>
                                <textarea 
                                  value={siteSettings.general_settings?.hero_custom_html_dark || ''} 
                                  onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_custom_html_dark: e.target.value } }))} 
                                  className="w-full h-48 bg-secondary border border-border/40 p-3 rounded-md text-sm font-mono text-foreground" 
                                  placeholder={'<div className="bg-black">...</div>'} 
                                />
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground">আপনি চাইলে শুধুমাত্র Light Theme এ কোড দিতে পারেন। যদি Dark Theme ফাঁকা থাকে, তবে ডার্ক মোডেও Light Theme এর কোডটি ব্যবহৃত হবে।</p>
                          </div>
                        )}

                        {(!siteSettings.general_settings?.hero_type || siteSettings.general_settings?.hero_type === 'template') && (
                          <>
                            <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                              <h3 className="font-semibold text-foreground flex items-center gap-2">
                                <LayoutDashboard className="w-4 h-4 text-primary" /> হিরো সেকশন টেক্সট (বাংলা)
                              </h3>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">ব্যাজ (Badge)</Label>
                                  <Input value={siteSettings.general_settings?.hero_badge_bn || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_badge_bn: e.target.value } }))} className="bg-secondary" placeholder="উদা: New Course Released" />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">টাইটেল (প্রথম অংশ)</Label>
                                  <Input value={siteSettings.general_settings?.hero_title1_bn || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_title1_bn: e.target.value } }))} className="bg-secondary" placeholder="উদা: ক্যারিয়ার গড়তে" />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">টাইটেল (গ্রেডিয়েন্ট/দ্বিতীয় অংশ)</Label>
                                  <Input value={siteSettings.general_settings?.hero_title2_bn || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_title2_bn: e.target.value } }))} className="bg-secondary" placeholder="উদা: সঠিক গাইডলাইন" />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">সাবটাইটেল</Label>
                                  <Textarea value={siteSettings.general_settings?.hero_subtitle_bn || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_subtitle_bn: e.target.value } }))} className="bg-secondary min-h-[40px]" />
                                </div>
                              </div>
                            </div>

                            <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                              <h3 className="font-semibold text-foreground flex items-center gap-2">
                                <LayoutDashboard className="w-4 h-4 text-primary" /> হিরো সেকশন টেক্সট (English)
                              </h3>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">Badge</Label>
                                  <Input value={siteSettings.general_settings?.hero_badge_en || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_badge_en: e.target.value } }))} className="bg-secondary" />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">Title (Part 1)</Label>
                                  <Input value={siteSettings.general_settings?.hero_title1_en || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_title1_en: e.target.value } }))} className="bg-secondary" />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">Title (Gradient/Part 2)</Label>
                                  <Input value={siteSettings.general_settings?.hero_title2_en || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_title2_en: e.target.value } }))} className="bg-secondary" />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">Subtitle</Label>
                                  <Textarea value={siteSettings.general_settings?.hero_subtitle_en || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_subtitle_en: e.target.value } }))} className="bg-secondary min-h-[40px]" />
                                </div>
                              </div>
                            </div>

                            <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                              <h3 className="font-semibold text-foreground">বাটন লিঙ্ক</h3>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">"Explore / সব কোর্স দেখুন" বাটন লিঙ্ক</Label>
                                  <Input value={siteSettings.general_settings?.hero_explore_link || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_explore_link: e.target.value } }))} className="bg-secondary" />
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">"Video / কিভাবে শিখবেন" বাটন লিঙ্ক</Label>
                                  <Input value={siteSettings.general_settings?.hero_video_link || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_video_link: e.target.value } }))} className="bg-secondary" />
                                </div>
                              </div>
                            </div>

                            <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                              <h3 className="font-semibold text-foreground">স্ট্যাটস (৪ টি)</h3>
                              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                {[1, 2, 3, 4].map(i => (
                                  <div key={i} className="space-y-2 p-3 bg-secondary/30 rounded-lg">
                                    <Input value={(siteSettings.general_settings as any)?.[`hero_stat${i}_value`] || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, [`hero_stat${i}_value`]: e.target.value } }))} className="bg-secondary font-bold text-center" placeholder="Value (e.g. 10k+)" />
                                    <Input value={(siteSettings.general_settings as any)?.[`hero_stat${i}_label`] || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, [`hero_stat${i}_label`]: e.target.value } }))} className="bg-secondary text-sm text-center" placeholder="Label" />
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                              <h3 className="font-semibold text-foreground">ডানপাশের ব্যানার / মিডিয়া</h3>
                              <div className="grid grid-cols-1 gap-4">
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">মিডিয়া টাইপ (Image/Video)</Label>
                                  <div className="flex items-center gap-4 mt-1 mb-3">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                      <input 
                                        type="radio" 
                                        name="hero_media_type" 
                                        checked={(!siteSettings.general_settings?.hero_media_type || siteSettings.general_settings?.hero_media_type === 'image')}
                                        onChange={() => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_media_type: 'image' } }))}
                                        className="w-4 h-4 text-primary"
                                      />
                                      <span className="text-sm">ইমেজ</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                      <input 
                                        type="radio" 
                                        name="hero_media_type" 
                                        checked={siteSettings.general_settings?.hero_media_type === 'video'}
                                        onChange={() => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_media_type: 'video' } }))}
                                        className="w-4 h-4 text-primary"
                                      />
                                      <span className="text-sm">ভিডিও</span>
                                    </label>
                                  </div>
                                </div>
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">মিডিয়া URL (ইমেজ অথবা ভিডিও এর লিংক)</Label>
                                  <Input value={siteSettings.general_settings?.hero_banner_image || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, hero_banner_image: e.target.value } }))} className="bg-secondary" placeholder="https://..." />
                                </div>
                              </div>
                            </div>
                          </>
                        )}

                        {/* Save Button */}
                        <div className="flex justify-end pt-4 border-t border-border/30 mt-8">
                          <Button onClick={() => saveSetting('general_settings', siteSettings.general_settings)} disabled={savingSettings === 'general_settings'} className="bg-primary text-primary-foreground gap-1.5 h-8">
                            {savingSettings === 'general_settings' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />} সেটিংস সেভ করুন
                          </Button>
                        </div>
                      </div>
                    )}

                                        {/* ===== HOME PRODUCTS SELECTOR ===== */}
                    {settingsTab === 'home_products' && (
                      <div className="space-y-6">
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">
                            <LayoutDashboard className="w-4 h-4 text-primary" /> হোম প্রোডাক্টস (Home Products)
                          </h3>
                          <p className="text-xs text-muted-foreground mb-4">হোম পেইজে যে প্রোডাক্টগুলো দেখাতে চান সেগুলো সিলেক্ট করুন।</p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
                            {products.filter(p => p.is_active).map(p => {
                              const selected = (siteSettings.home_products || []).includes(p.id);
                              return (
                                <div key={p.id} className={`p-3 rounded-xl border-2 cursor-pointer transition-all ${selected ? 'border-primary bg-primary/10' : 'border-border/40 hover:border-primary/50'}`}
                                  onClick={() => {
                                    const current = siteSettings.home_products || [];
                                    const updated = selected ? current.filter((id) => id !== p.id) : [...current, p.id];
                                    setSiteSettings(s => ({ ...s, home_products: updated }));
                                  }}
                                >
                                  <div className="w-full aspect-square bg-background rounded-lg mb-2 overflow-hidden">
                                    {p.image_url ? <img src={p.image_url} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No Image</div>}
                                  </div>
                                  <p className="text-xs font-medium line-clamp-2 leading-tight">{p.name}</p>
                                  <div className="flex justify-between items-center mt-2">
                                    <span className="text-xs font-bold text-primary">৳{p.price}</span>
                                    <input type="checkbox" checked={selected} readOnly className="rounded border-border/50 text-primary focus:ring-primary w-4 h-4" />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          <div className="flex justify-between items-center bg-background p-4 rounded-xl border border-border/40">
                            <span className="text-sm font-medium">
                              {(siteSettings.home_products || []).length}টি প্রোডাক্ট সিলেক্ট করা হয়েছে
                            </span>
                            <Button onClick={() => saveSetting('home_products', siteSettings.home_products || [])} disabled={savingSettings === 'home_products'} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                              {savingSettings === 'home_products' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সেভ করুন
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ===== HOME COURSES SELECTOR ===== */}
                    {settingsTab === 'home_courses' && (
                      <div className="space-y-6">
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">
                            <LayoutDashboard className="w-4 h-4 text-primary" /> হোম কোর্সেস (Home Courses)
                          </h3>
                          <p className="text-xs text-muted-foreground mb-4">হোম পেইজে যে কোর্সগুলো দেখাতে চান সেগুলো সিলেক্ট করুন।</p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-6">
                            {courses.filter(c => c.is_active).map(c => {
                              const selected = (siteSettings.home_courses || []).includes(c.id);
                              return (
                                <div key={c.id} className={`p-3 rounded-xl border-2 cursor-pointer transition-all ${selected ? 'border-primary bg-primary/10' : 'border-border/40 hover:border-primary/50'}`}
                                  onClick={() => {
                                    const current = siteSettings.home_courses || [];
                                    const updated = selected ? current.filter((id) => id !== c.id) : [...current, c.id];
                                    setSiteSettings(s => ({ ...s, home_courses: updated }));
                                  }}
                                >
                                  <div className="w-full aspect-[4/3] bg-background rounded-lg mb-2 overflow-hidden">
                                    {c.thumbnail_url ? <img src={c.thumbnail_url} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No Image</div>}
                                  </div>
                                  <p className="text-xs font-medium line-clamp-2 leading-tight">{c.title_en}</p>
                                  <div className="flex justify-between items-center mt-2">
                                    <span className="text-xs font-bold text-primary">৳{c.price}</span>
                                    <input type="checkbox" checked={selected} readOnly className="rounded border-border/50 text-primary focus:ring-primary w-4 h-4" />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          <div className="flex justify-between items-center bg-background p-4 rounded-xl border border-border/40">
                            <span className="text-sm font-medium">
                              {(siteSettings.home_courses || []).length}টি কোর্স সিলেক্ট করা হয়েছে
                            </span>
                            <Button onClick={() => saveSetting('home_courses', siteSettings.home_courses || [])} disabled={savingSettings === 'home_courses'} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                              {savingSettings === 'home_courses' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সেভ করুন
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    {settingsTab === 'payment' && (
                      <div className="space-y-8">
                        {/* Automated Gateways */}
                        <div>
                          <h3 className="text-lg font-semibold text-foreground mb-4">অটোমেটিক পেমেন্ট গেটওয়ে</h3>
                          <div className="grid lg:grid-cols-2 gap-4">
                            {/* RakzenPay */}
                            <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                              <div className="flex items-center justify-between">
                                <h4 className="font-semibold text-foreground flex items-center gap-2">
                                  <CreditCard className="w-4 h-4 text-primary" /> RakzenPay
                                </h4>
                                <div className="flex items-center gap-2">
                                  <Switch checked={siteSettings.rakzenpay?.enabled || false} onCheckedChange={v => setSiteSettings(s => ({ ...s, rakzenpay: { ...s.rakzenpay, enabled: v } }))} />
                                </div>
                              </div>
                              <Input type="password" value={siteSettings.rakzenpay?.api_key || ''} onChange={e => setSiteSettings(s => ({ ...s, rakzenpay: { ...s.rakzenpay, api_key: e.target.value } }))} className="bg-secondary border-border/40 text-xs font-mono" placeholder="RakzenPay API Key" />
                              <Button size="sm" onClick={() => saveSetting('rakzenpay', siteSettings.rakzenpay)} disabled={savingSettings === 'rakzenpay'} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                                {savingSettings === 'rakzenpay' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সেভ করুন
                              </Button>
                            </div>

                            {/* PipraPay */}
                            <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                              <div className="flex items-center justify-between">
                                <h4 className="font-semibold text-foreground flex items-center gap-2">
                                  <CreditCard className="w-4 h-4 text-primary" /> PipraPay
                                </h4>
                                <div className="flex items-center gap-2">
                                  <Switch checked={siteSettings.piprapay?.enabled || false} onCheckedChange={v => setSiteSettings(s => ({ ...s, piprapay: { ...s.piprapay, enabled: v } }))} />
                                </div>
                              </div>
                              <Input type="password" value={siteSettings.piprapay?.api_key || ''} onChange={e => setSiteSettings(s => ({ ...s, piprapay: { ...s.piprapay, api_key: e.target.value } }))} className="bg-secondary border-border/40 text-xs font-mono" placeholder="PipraPay API Key" />
                              <Button size="sm" onClick={() => saveSetting('piprapay', siteSettings.piprapay)} disabled={savingSettings === 'piprapay'} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                                {savingSettings === 'piprapay' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সেভ করুন
                              </Button>
                            </div>

                            {/* NagorikPay */}
                            <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                              <div className="flex items-center justify-between">
                                <h4 className="font-semibold text-foreground flex items-center gap-2">
                                  <CreditCard className="w-4 h-4 text-primary" /> NagorikPay
                                </h4>
                                <div className="flex items-center gap-2">
                                  <Switch checked={siteSettings.nagorikpay?.enabled || false} onCheckedChange={v => setSiteSettings(s => ({ ...s, nagorikpay: { ...s.nagorikpay, enabled: v } }))} />
                                </div>
                              </div>
                              <Input type="password" value={siteSettings.nagorikpay?.api_key || ''} onChange={e => setSiteSettings(s => ({ ...s, nagorikpay: { ...s.nagorikpay, api_key: e.target.value } }))} className="bg-secondary border-border/40 text-xs font-mono" placeholder="NagorikPay API Key" />
                              <Button size="sm" onClick={() => saveSetting('nagorikpay', siteSettings.nagorikpay)} disabled={savingSettings === 'nagorikpay'} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                                {savingSettings === 'nagorikpay' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সেভ করুন
                              </Button>
                            </div>
                          </div>
                        </div>

                        {/* Manual Methods */}
                        <div className="space-y-4 pt-6 border-t border-border/30">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-3">
                                <h3 className="text-lg font-semibold text-foreground">ম্যানুয়াল পেমেন্ট মেথড</h3>
                                <div className="flex items-center gap-2 bg-secondary/50 px-3 py-1.5 rounded-full">
                                  <Switch checked={siteSettings.manual_payment?.enabled !== false} onCheckedChange={v => { setSiteSettings(s => ({ ...s, manual_payment: { ...s.manual_payment, enabled: v } })); saveSetting('manual_payment', { enabled: v }); }} />
                                  <Label className="text-xs font-medium cursor-pointer">{siteSettings.manual_payment?.enabled !== false ? 'সক্রিয়' : 'নিষ্ক্রিয়'}</Label>
                                </div>
                              </div>
                            <p className="text-xs text-muted-foreground mt-0.5">bKash, Nagad, Rocket ইত্যাদি যোগ করুন</p>
                          </div>
                          <Button onClick={() => openPaymentForm()} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 text-xs">
                            <Plus className="w-3.5 h-3.5" /> নতুন মেথড
                          </Button>
                        </div>

                        <AnimatePresence>
                          {showPaymentForm && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                              <div className="rounded-xl bg-card border border-primary/30 p-5 space-y-4">
                                <div className="flex items-center justify-between">
                                  <h3 className="font-semibold text-foreground">{editingPaymentId ? '✏️ পেমেন্ট মেথড এডিট' : '➕ নতুন পেমেন্ট মেথড'}</h3>
                                  <Button variant="ghost" size="icon" onClick={() => setShowPaymentForm(false)}><X className="w-4 h-4" /></Button>
                                </div>
                                <div className="grid sm:grid-cols-3 gap-4">
                                  <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">নাম (EN) *</Label>
                                    <Input value={paymentForm.name} onChange={e => setPaymentForm(p => ({ ...p, name: e.target.value }))} className="bg-secondary border-border/40" placeholder="bKash" />
                                  </div>
                                  <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">বাংলা নাম</Label>
                                    <Input value={paymentForm.name_bn} onChange={e => setPaymentForm(p => ({ ...p, name_bn: e.target.value }))} className="bg-secondary border-border/40" placeholder="বিকাশ" />
                                  </div>
                                  <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">একাউন্ট নম্বর *</Label>
                                    <Input value={paymentForm.account_number} onChange={e => setPaymentForm(p => ({ ...p, account_number: e.target.value }))} className="bg-secondary border-border/40" placeholder="01XXXXXXXXX" />
                                  </div>
                                </div>
                                <div className="grid sm:grid-cols-3 gap-4">
                                  <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">একাউন্ট টাইপ</Label>
                                    <Select value={paymentForm.account_type} onValueChange={v => setPaymentForm(p => ({ ...p, account_type: v }))}>
                                      <SelectTrigger className="bg-secondary border-border/40"><SelectValue /></SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="personal">পার্সোনাল</SelectItem>
                                        <SelectItem value="merchant">মার্চেন্ট</SelectItem>
                                        <SelectItem value="agent">এজেন্ট</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                  <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">পেমেন্ট লোগো</Label>
                                    <ImageUpload value={paymentForm.logo_url} onChange={url => setPaymentForm(p => ({ ...p, logo_url: url }))} folder="payments" />
                                  </div>
                                  <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">সর্ট অর্ডার</Label>
                                    <Input type="number" value={paymentForm.sort_order} onChange={e => setPaymentForm(p => ({ ...p, sort_order: e.target.value }))} className="bg-secondary border-border/40" />
                                  </div>
                                </div>
                                <div className="grid sm:grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">নির্দেশনা (EN)</Label>
                                    <Textarea value={paymentForm.instructions} onChange={e => setPaymentForm(p => ({ ...p, instructions: e.target.value }))} className="bg-secondary border-border/40 min-h-[60px]" placeholder="Send money to this number..." />
                                  </div>
                                  <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground">নির্দেশনা (বাংলা)</Label>
                                    <Textarea value={paymentForm.instructions_bn} onChange={e => setPaymentForm(p => ({ ...p, instructions_bn: e.target.value }))} className="bg-secondary border-border/40 min-h-[60px]" placeholder="এই নম্বরে সেন্ড মানি করুন..." />
                                  </div>
                                </div>
                                <div className="flex items-center gap-4">
                                  <div className="flex items-center gap-2">
                                    <Switch checked={paymentForm.is_active} onCheckedChange={v => setPaymentForm(p => ({ ...p, is_active: v }))} />
                                    <Label className="text-xs">অ্যাক্টিভ</Label>
                                  </div>
                                  <Button onClick={savePaymentMethod} disabled={savingPayment} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                                    {savingPayment ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                    {editingPaymentId ? 'আপডেট' : 'সেভ'}
                                  </Button>
                                  <Button variant="outline" onClick={() => setShowPaymentForm(false)}>বাতিল</Button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div className="rounded-xl bg-card border border-border/30 overflow-hidden">
                          {loadingPayments ? (
                            <div className="flex items-center justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                          ) : paymentMethods.length === 0 ? (
                            <div className="text-center py-20 text-muted-foreground">
                              <Wallet className="w-12 h-12 mx-auto mb-3 opacity-30" />
                              <p>কোনো পেমেন্ট মেথড নেই</p>
                              <Button variant="link" className="text-primary mt-2" onClick={() => openPaymentForm()}>প্রথম পেমেন্ট মেথড যোগ করুন</Button>
                            </div>
                          ) : (
                            <div className="overflow-x-auto">
                              <table className="w-full text-sm">
                                <thead>
                                  <tr className="border-b border-border/30 bg-secondary/20">
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">মেথড</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">নম্বর</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground hidden sm:table-cell">টাইপ</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">স্ট্যাটাস</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground">অ্যাকশন</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-border/20">
                                  {paymentMethods.map(pm => (
                                    <tr key={pm.id} className="hover:bg-secondary/20 transition-colors">
                                      <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                          {pm.logo_url ? <img src={pm.logo_url} alt={pm.name} className="w-7 h-7 rounded object-contain" /> : <Smartphone className="w-5 h-5 text-muted-foreground" />}
                                          <div>
                                            <p className="text-xs font-medium text-foreground">{pm.name}</p>
                                            {pm.name_bn && <p className="text-[10px] text-muted-foreground">{pm.name_bn}</p>}
                                          </div>
                                        </div>
                                      </td>
                                      <td className="px-4 py-3 text-xs font-mono text-foreground">{pm.account_number}</td>
                                      <td className="px-4 py-3 hidden sm:table-cell text-xs text-muted-foreground capitalize">{pm.account_type}</td>
                                      <td className="px-4 py-3">
                                        <span className={`text-xs px-2 py-0.5 rounded-full border ${pm.is_active ? 'bg-green-500/15 text-green-400 border-green-500/30' : 'bg-red-500/15 text-red-400 border-red-500/30'}`}>
                                          {pm.is_active ? 'অ্যাক্টিভ' : 'ইনঅ্যাক্টিভ'}
                                        </span>
                                      </td>
                                      <td className="px-4 py-3">
                                        <div className="flex items-center gap-1">
                                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openPaymentForm(pm)}><Pencil className="w-3.5 h-3.5 text-muted-foreground" /></Button>
                                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deletePaymentMethod(pm.id)}><Trash2 className="w-3.5 h-3.5 text-red-400" /></Button>
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                        </div>
                      </div>
                    )}

                    {settingsTab === 'smtp' && (
                      <div className="rounded-xl bg-card border border-border/30 p-6 space-y-4">
                        <h3 className="font-semibold text-foreground flex items-center gap-2">
                          <Mail className="w-4 h-4 text-primary" /> SMTP / ইমেইল কনফিগারেশন
                        </h3>
                        <p className="text-xs text-muted-foreground">অর্ডার নোটিফিকেশন ও মার্কেটিং ইমেইল পাঠাতে SMTP সেটআপ করুন।</p>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">SMTP Host</Label>
                            <Input value={siteSettings.smtp?.host || ''} onChange={e => setSiteSettings(s => ({ ...s, smtp: { ...s.smtp, host: e.target.value } }))} className="bg-secondary border-border/40" placeholder="smtp.gmail.com" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">SMTP Port</Label>
                            <Input type="number" value={siteSettings.smtp?.port || 587} onChange={e => setSiteSettings(s => ({ ...s, smtp: { ...s.smtp, port: Number(e.target.value) } }))} className="bg-secondary border-border/40" placeholder="587" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">SMTP User</Label>
                            <Input value={siteSettings.smtp?.user || ''} onChange={e => setSiteSettings(s => ({ ...s, smtp: { ...s.smtp, user: e.target.value } }))} className="bg-secondary border-border/40" placeholder="your@email.com" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">SMTP Password</Label>
                            <Input type="password" value={siteSettings.smtp?.password || ''} onChange={e => setSiteSettings(s => ({ ...s, smtp: { ...s.smtp, password: e.target.value } }))} className="bg-secondary border-border/40" placeholder="••••••••" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">From Email</Label>
                            <Input value={siteSettings.smtp?.from_email || ''} onChange={e => setSiteSettings(s => ({ ...s, smtp: { ...s.smtp, from_email: e.target.value } }))} className="bg-secondary border-border/40" placeholder="noreply@yoursite.com" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">From Name</Label>
                            <Input value={siteSettings.smtp?.from_name || ''} onChange={e => setSiteSettings(s => ({ ...s, smtp: { ...s.smtp, from_name: e.target.value } }))} className="bg-secondary border-border/40" placeholder="Sohoj Solution bd" />
                          </div>
                          <div className="space-y-2 sm:col-span-2">
                            <Label className="text-xs text-muted-foreground">Admin Notification Email (নতুন অর্ডার হলে এই email-এ notification যাবে)</Label>
                            <Input value={siteSettings.smtp?.admin_email || ''} onChange={e => setSiteSettings(s => ({ ...s, smtp: { ...s.smtp, admin_email: e.target.value } }))} className="bg-secondary border-border/40" placeholder="admin@yoursite.com" />
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <Switch checked={siteSettings.smtp?.enabled || false} onCheckedChange={v => setSiteSettings(s => ({ ...s, smtp: { ...s.smtp, enabled: v } }))} />
                            <Label className="text-xs">{siteSettings.smtp?.enabled ? 'সক্রিয়' : 'নিষ্ক্রিয়'}</Label>
                          </div>
                          <Button onClick={() => saveSetting('smtp', siteSettings.smtp)} disabled={savingSettings === 'smtp'} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                            {savingSettings === 'smtp' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সেভ করুন
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* ===== FACEBOOK PIXEL ===== */}
                    {settingsTab === 'pixel' && (
                      <div className="rounded-xl bg-card border border-border/30 p-6 space-y-4">
                        <h3 className="font-semibold text-foreground flex items-center gap-2">
                          <Globe className="w-4 h-4 text-primary" /> Facebook Pixel & Conversion API
                        </h3>
                        <p className="text-xs text-muted-foreground">Facebook মার্কেটিং ট্র্যাকিং সেটআপ — Pixel ID, Conversion API Access Token ও Test Event Code।</p>
                        <div className="grid sm:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">Facebook Pixel ID</Label>
                            <Input value={siteSettings.facebook_pixel?.pixel_id || ''} onChange={e => setSiteSettings(s => ({ ...s, facebook_pixel: { ...s.facebook_pixel, pixel_id: e.target.value } }))} className="bg-secondary border-border/40 font-mono" placeholder="123456789012345" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">Conversion API Access Token</Label>
                            <Input type="password" value={siteSettings.facebook_pixel?.access_token || ''} onChange={e => setSiteSettings(s => ({ ...s, facebook_pixel: { ...s.facebook_pixel, access_token: e.target.value } }))} className="bg-secondary border-border/40 font-mono" placeholder="EAAxxxxxxx..." />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">Test Event Code</Label>
                            <Input value={siteSettings.facebook_pixel?.test_event_code || ''} onChange={e => setSiteSettings(s => ({ ...s, facebook_pixel: { ...s.facebook_pixel, test_event_code: e.target.value } }))} className="bg-secondary border-border/40 font-mono" placeholder="TEST12345" />
                          </div>
                          <div className="space-y-2 flex items-end gap-2">
                            <div className="flex items-center gap-2">
                              <Switch checked={siteSettings.facebook_pixel?.enabled || false} onCheckedChange={v => setSiteSettings(s => ({ ...s, facebook_pixel: { ...s.facebook_pixel, enabled: v } }))} />
                              <Label className="text-xs">{siteSettings.facebook_pixel?.enabled ? 'সক্রিয়' : 'নিষ্ক্রিয়'}</Label>
                            </div>
                          </div>
                        </div>
                        <div className="rounded-lg bg-secondary/30 border border-border/20 p-3 text-xs text-muted-foreground space-y-1">
                          <p><strong>📌 কীভাবে পাবেন:</strong></p>
                          <p>• <strong>Pixel ID:</strong> Facebook Events Manager → Data Sources → Pixel ID</p>
                          <p>• <strong>Access Token:</strong> Events Manager → Settings → Generate Access Token</p>
                          <p>• <strong>Test Event Code:</strong> Events Manager → Test Events → Test Event Code</p>
                        </div>
                        <Button onClick={() => saveSetting('facebook_pixel', siteSettings.facebook_pixel)} disabled={savingSettings === 'facebook_pixel'} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                          {savingSettings === 'facebook_pixel' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সেভ করুন
                        </Button>
                      </div>
                    )}

                    
                                        {/* ===== HEADER & MENU ===== */}
                    {settingsTab === 'header' && (
                      <motion.div key="header" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
{/* Logo & Brand */}
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">🎨 লোগো ও ব্র্যান্ড</h3>
                          <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">সাইট লোগো</Label>
                              <ImageUpload value={siteSettings.general_settings?.logo_url || ''} onChange={url => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, logo_url: url } }))} folder="logo" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">লোগো সাইজ (px): {siteSettings.general_settings?.logo_size || 36}</Label>
                              <input type="range" min="24" max="64" value={siteSettings.general_settings?.logo_size || 36} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, logo_size: Number(e.target.value) } }))} className="w-full accent-primary" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">ব্র্যান্ড নাম</Label>
                              <Input value={siteSettings.general_settings?.brand_name ?? ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, brand_name: e.target.value } }))} placeholder="Sohoj Solution bd" className="bg-secondary border-border/40" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">ব্র্যান্ড নাম সাইজ (px): {siteSettings.general_settings?.brand_name_size || 18}</Label>
                              <input type="range" min="12" max="32" value={siteSettings.general_settings?.brand_name_size || 18} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, brand_name_size: Number(e.target.value) } }))} className="w-full accent-primary" />
                            </div>
                          </div>
                          {/* Preview */}
                          <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/30 border border-border/20">
                            <span className="text-xs text-muted-foreground mr-2">প্রিভিউ:</span>
                            {siteSettings.general_settings?.logo_url ? (
                              <img src={siteSettings.general_settings.logo_url} alt="Logo" style={{ width: siteSettings.general_settings?.logo_size || 36, height: siteSettings.general_settings?.logo_size || 36 }} className="rounded-lg object-contain" />
                            ) : (
                              <div className="rounded-lg gradient-bg flex items-center justify-center" style={{ width: siteSettings.general_settings?.logo_size || 36, height: siteSettings.general_settings?.logo_size || 36 }}>
                                <span className="text-primary-foreground font-bold" style={{ fontSize: (siteSettings.general_settings?.logo_size || 36) * 0.5 }}>{(siteSettings.general_settings?.brand_name || 'W').charAt(0)}</span>
                              </div>
                            )}
                            <span className="font-bold text-foreground" style={{ fontSize: siteSettings.general_settings?.brand_name_size || 18 }}>
                              {siteSettings.general_settings?.brand_name || ''}
                            </span>
                          </div>
                        </div>
                        
                        {/* Navigation Menu Combined */}
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-6">
                          <h3 className="font-semibold text-foreground flex items-center gap-2"><Menu className="w-5 h-5 text-primary" /> নেভিগেশন মেনু (Navigation Menu)</h3>
                          
                          {/* Built-in Page Toggles */}
                          <div className="space-y-3 border-b border-border/30 pb-6">
                            <p className="text-sm font-medium flex items-center gap-2">📑 মেনু পেজ Enable/Disable</p>
                            <p className="text-xs text-muted-foreground mb-3">যে পেজ বন্ধ করবেন সেটি মেনু থেকে হাইড হবে</p>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                              {[
                                { key: 'home', label: '🏠 হোম' },
                                { key: 'shop', label: '🛍️ শপ' },
                                { key: 'howToBuy', label: '📖 কিভাবে কিনবেন' },
                                { key: 'trackOrder', label: '📦 অর্ডার ট্র্যাক' },
                                { key: 'reviews', label: '⭐ রিভিউ' },
                                { key: 'about', label: '📄 আমাদের সম্পর্কে' },
                                { key: 'blog', label: '📝 ব্লগ' },
                                { key: 'contact', label: '📞 যোগাযোগ' },
                                { key: 'legal', label: '⚖️ আইনি পেজ' },
                              ].map(page => (
                                <div key={page.key} className="flex items-center gap-2 bg-secondary/30 p-2 rounded-lg border border-border/20">
                                  <Switch
                                    checked={siteSettings.general_settings?.pages_enabled?.[page.key] !== false}
                                    onCheckedChange={v => setSiteSettings(s => ({
                                      ...s, general_settings: {
                                        ...s.general_settings,
                                        pages_enabled: { ...s.general_settings?.pages_enabled, [page.key]: v }
                                      }
                                    }))}
                                  />
                                  <Label className="text-xs font-medium cursor-pointer">{page.label}</Label>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Custom Menu Links */}
                          <div className="space-y-3">
                            <p className="text-sm font-medium flex items-center gap-2">🔗 কাস্টম মেনু লিংক</p>
                            <MenuManager />
                          </div>
                        </div>
                        
                        <div className="flex justify-end mt-8 border-t border-border/30 pt-6">
                          <Button onClick={() => { saveSetting('general_settings', siteSettings.general_settings); }} disabled={savingSettings === 'general_settings'} className="gradient-bg text-primary-foreground border-0 gap-1.5">
                            {savingSettings === 'general_settings' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সেভ করুন
                          </Button>
                        </div>
                      </motion.div>
                    )}

                    {/* ===== GENERAL SETTINGS ===== */}
                    {settingsTab === 'general' && (
                      <div className="space-y-6">
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">🎨 লোগো ও ব্র্যান্ড</h3>
                          <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">সাইট লোগো</Label>
                              <ImageUpload value={siteSettings.general_settings?.logo_url || ''} onChange={url => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, logo_url: url } }))} folder="logo" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">লোগো সাইজ (px): {siteSettings.general_settings?.logo_size || 36}</Label>
                              <input type="range" min="24" max="64" value={siteSettings.general_settings?.logo_size || 36} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, logo_size: Number(e.target.value) } }))} className="w-full accent-primary" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">ব্র্যান্ড নাম</Label>
                              <Input value={siteSettings.general_settings?.brand_name || ''} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, brand_name: e.target.value } }))} className="bg-secondary border-border/40" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">ব্র্যান্ড নাম সাইজ (px): {siteSettings.general_settings?.brand_name_size || 20}</Label>
                              <input type="range" min="16" max="40" value={siteSettings.general_settings?.brand_name_size || 20} onChange={e => setSiteSettings(s => ({ ...s, general_settings: { ...s.general_settings, brand_name_size: Number(e.target.value) } }))} className="w-full accent-primary" />
                            </div>
                          </div>
                        </div>


                        {/* Save Button */}
                        <div className="flex justify-end mt-8 border-t border-border/30 pt-6">
                          <Button onClick={() => { saveSetting('general_settings', siteSettings.general_settings); }} disabled={savingSettings === 'general_settings'} className="gradient-bg text-primary-foreground border-0 gap-1.5">
                            {savingSettings === 'general_settings' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সেভ করুন
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* ===== FOOTER SETTINGS ===== */}
                    {settingsTab === 'footer' && (
                      <div className="space-y-6">
                        {/* About Text */}
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">📝 ফুটার টেক্সট</h3>
                          <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">সম্পর্কে (বাংলা)</Label>
                              <Textarea value={siteSettings.footer_settings?.about_text_bn || defaultFooterSettings.about_text_bn} onChange={e => setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, about_text_bn: e.target.value } }))} className="bg-secondary border-border/40" rows={3} />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">About (English)</Label>
                              <Textarea value={siteSettings.footer_settings?.about_text_en || defaultFooterSettings.about_text_en} onChange={e => setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, about_text_en: e.target.value } }))} className="bg-secondary border-border/40" rows={3} />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-muted-foreground">কপিরাইট টেক্সট</Label>
                            <Input value={siteSettings.footer_settings?.copyright_text || defaultFooterSettings.copyright_text} onChange={e => setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, copyright_text: e.target.value } }))} className="bg-secondary border-border/40" placeholder="© 2026 Sohoj Solution bd. All Rights Reserved." />
                            <p className="text-[10px] text-muted-foreground">নোট: "Developed by RakZen" সবসময় দেখাবে, এটি পরিবর্তন করা যাবে না।</p>
                          </div>
                        </div>

                        {/* Social Links */}
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">🔗 সোশ্যাল মিডিয়া লিংক</h3>
                          <div className="grid sm:grid-cols-2 gap-4">
                            {[
                              { key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/...' },
                              { key: 'whatsapp', label: 'WhatsApp (নম্বর)', placeholder: '8801XXXXXXXXX' },
                              { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/...' },
                              { key: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/...' },
                              { key: 'telegram', label: 'Telegram', placeholder: 'https://t.me/...' },
                              { key: 'tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/...' },
                            ].map(s => (
                              <div key={s.key} className="space-y-2">
                                <Label className="text-xs text-muted-foreground">{s.label}</Label>
                                <Input value={(siteSettings.footer_settings?.social_links as any)?.[s.key] || ''} onChange={e => setSiteSettings(st => ({ ...st, footer_settings: { ...defaultFooterSettings, ...st.footer_settings, social_links: { ...defaultFooterSettings.social_links, ...st.footer_settings?.social_links, [s.key]: e.target.value } } }))} className="bg-secondary border-border/40" placeholder={s.placeholder} />
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Quick Links */}
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">⚡ দ্রুত লিংক</h3>
                          {(siteSettings.footer_settings?.quick_links || defaultFooterSettings.quick_links).map((link: any, i: number) => (
                            <div key={i} className="grid grid-cols-3 gap-2 items-end">
                              <Input value={link.label_bn} onChange={e => { const links = [...(siteSettings.footer_settings?.quick_links || defaultFooterSettings.quick_links)]; links[i] = { ...links[i], label_bn: e.target.value }; setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, quick_links: links } })); }} className="bg-secondary border-border/40 text-xs" placeholder="বাংলা নাম" />
                              <Input value={link.label_en} onChange={e => { const links = [...(siteSettings.footer_settings?.quick_links || defaultFooterSettings.quick_links)]; links[i] = { ...links[i], label_en: e.target.value }; setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, quick_links: links } })); }} className="bg-secondary border-border/40 text-xs" placeholder="English name" />
                              <div className="flex gap-1">
                                <Input value={link.path} onChange={e => { const links = [...(siteSettings.footer_settings?.quick_links || defaultFooterSettings.quick_links)]; links[i] = { ...links[i], path: e.target.value }; setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, quick_links: links } })); }} className="bg-secondary border-border/40 text-xs flex-1" placeholder="/path" />
                                <Button size="sm" variant="ghost" className="text-destructive h-9 w-9 p-0" onClick={() => { const links = [...(siteSettings.footer_settings?.quick_links || defaultFooterSettings.quick_links)]; links.splice(i, 1); setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, quick_links: links } })); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                              </div>
                            </div>
                          ))}
                          <Button size="sm" variant="outline" onClick={() => { const links = [...(siteSettings.footer_settings?.quick_links || defaultFooterSettings.quick_links), { label_bn: '', label_en: '', path: '/' }]; setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, quick_links: links } })); }} className="gap-1.5"><Plus className="w-3.5 h-3.5" /> লিংক যোগ করুন</Button>
                        </div>

                        {/* Legal Links */}
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">⚖️ আইনি লিংক</h3>
                          {(siteSettings.footer_settings?.legal_links || defaultFooterSettings.legal_links).map((link: any, i: number) => (
                            <div key={i} className="grid grid-cols-3 gap-2 items-end">
                              <Input value={link.label_bn} onChange={e => { const links = [...(siteSettings.footer_settings?.legal_links || defaultFooterSettings.legal_links)]; links[i] = { ...links[i], label_bn: e.target.value }; setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, legal_links: links } })); }} className="bg-secondary border-border/40 text-xs" placeholder="বাংলা নাম" />
                              <Input value={link.label_en} onChange={e => { const links = [...(siteSettings.footer_settings?.legal_links || defaultFooterSettings.legal_links)]; links[i] = { ...links[i], label_en: e.target.value }; setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, legal_links: links } })); }} className="bg-secondary border-border/40 text-xs" placeholder="English name" />
                              <div className="flex gap-1">
                                <Input value={link.path} onChange={e => { const links = [...(siteSettings.footer_settings?.legal_links || defaultFooterSettings.legal_links)]; links[i] = { ...links[i], path: e.target.value }; setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, legal_links: links } })); }} className="bg-secondary border-border/40 text-xs flex-1" placeholder="/path" />
                                <Button size="sm" variant="ghost" className="text-destructive h-9 w-9 p-0" onClick={() => { const links = [...(siteSettings.footer_settings?.legal_links || defaultFooterSettings.legal_links)]; links.splice(i, 1); setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, legal_links: links } })); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                              </div>
                            </div>
                          ))}
                          <Button size="sm" variant="outline" onClick={() => { const links = [...(siteSettings.footer_settings?.legal_links || defaultFooterSettings.legal_links), { label_bn: '', label_en: '', path: '/' }]; setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, legal_links: links } })); }} className="gap-1.5"><Plus className="w-3.5 h-3.5" /> লিংক যোগ করুন</Button>
                        </div>

                        {/* Contact Info */}
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <h3 className="font-semibold text-foreground flex items-center gap-2">📞 যোগাযোগ তথ্য</h3>
                          <div className="grid sm:grid-cols-2 gap-4">
                            
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">Telegram</Label>
                              <Input value={siteSettings.footer_settings?.contact_telegram || defaultFooterSettings.contact_telegram} onChange={e => setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, contact_telegram: e.target.value } }))} className="bg-secondary border-border/40" placeholder="@username" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">ঠিকানা (বাংলা)</Label>
                              <Input value={siteSettings.footer_settings?.contact_address_bn || defaultFooterSettings.contact_address_bn} onChange={e => setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, contact_address_bn: e.target.value } }))} className="bg-secondary border-border/40" />
                            </div>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">Address (English)</Label>
                              <Input value={siteSettings.footer_settings?.contact_address_en || defaultFooterSettings.contact_address_en} onChange={e => setSiteSettings(s => ({ ...s, footer_settings: { ...defaultFooterSettings, ...s.footer_settings, contact_address_en: e.target.value } }))} className="bg-secondary border-border/40" />
                            </div>
                          </div>
                        </div>

                        <Button onClick={() => { saveSetting('footer_settings', siteSettings.footer_settings); invalidateFooterSettings(); }} disabled={savingSettings === 'footer_settings'} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                          {savingSettings === 'footer_settings' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সেভ করুন
                        </Button>
                      </div>
                    )}

                    {/* ===== CUSTOM SECTIONS ===== */}
                    {settingsTab === 'custom_sections' && (
                      <div className="space-y-4">
                        <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-foreground flex items-center gap-2">
                              <LayoutDashboard className="w-4 h-4 text-primary" /> কাস্টম প্রোডাক্ট সেকশন
                            </h3>
                            <Button size="sm" onClick={() => {
                              const newSection: CustomSection = {
                                id: crypto.randomUUID(),
                                title_bn: 'নতুন সেকশন',
                                title_en: 'New Section',
                                product_ids: [],
                                is_active: true,
                                color: 'primary',
                                show_view_more: false,
                                view_more_category: '',
                              };
                              setSiteSettings(s => ({ ...s, custom_sections: [...(s.custom_sections || []), newSection] }));
                            }} className="gap-1.5"><Plus className="w-3.5 h-3.5" /> সেকশন যোগ করুন</Button>
                          </div>
                          <p className="text-xs text-muted-foreground">হোমপেজে কাস্টম প্রোডাক্ট সেকশন তৈরি করুন। প্রতিটি সেকশনে ৪টি বা তার বেশি প্রোডাক্ট সিলেক্ট করতে পারবেন। ওয়ার্ডপ্রেস থিম, প্লাগইন, ফ্রি ফায়ার ইত্যাদির জন্য আলাদা সেকশন তৈরি করুন।</p>
                        </div>

                        {((siteSettings.custom_sections || []) as CustomSection[]).map((section: CustomSection, idx: number) => (
                          <div key={section.id} className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                            <div className="flex items-center justify-between">
                              <h4 className="font-semibold text-foreground text-sm">
                                সেকশন #{idx + 1}: {section.title_bn || 'Untitled'}
                              </h4>
                              <div className="flex items-center gap-2">
                                <div className="flex items-center gap-2">
                                  <Label className="text-xs text-muted-foreground">সচল</Label>
                                  <Switch checked={section.is_active} onCheckedChange={(v) => {
                                    const sections = [...(siteSettings.custom_sections || [])];
                                    sections[idx] = { ...sections[idx], is_active: v };
                                    setSiteSettings(s => ({ ...s, custom_sections: sections }));
                                  }} />
                                </div>
                                <Button size="sm" variant="ghost" className="text-destructive h-8 w-8 p-0" onClick={() => {
                                  const sections = [...(siteSettings.custom_sections || [])];
                                  sections.splice(idx, 1);
                                  setSiteSettings(s => ({ ...s, custom_sections: sections }));
                                }}><Trash2 className="w-3.5 h-3.5" /></Button>
                              </div>
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                              <div className="space-y-2">
                                <Label className="text-xs text-muted-foreground">টাইটেল (বাংলা)</Label>
                                <Input value={section.title_bn} onChange={e => {
                                  const sections = [...(siteSettings.custom_sections || [])];
                                  sections[idx] = { ...sections[idx], title_bn: e.target.value };
                                  setSiteSettings(s => ({ ...s, custom_sections: sections }));
                                }} className="bg-secondary border-border/40" placeholder="ওয়ার্ডপ্রেস থিম" />
                              </div>
                              <div className="space-y-2">
                                <Label className="text-xs text-muted-foreground">টাইটেল (English)</Label>
                                <Input value={section.title_en} onChange={e => {
                                  const sections = [...(siteSettings.custom_sections || [])];
                                  sections[idx] = { ...sections[idx], title_en: e.target.value };
                                  setSiteSettings(s => ({ ...s, custom_sections: sections }));
                                }} className="bg-secondary border-border/40" placeholder="WordPress Themes" />
                              </div>
                              <div className="space-y-2">
                                <Label className="text-xs text-muted-foreground">কালার থিম</Label>
                                <Select value={section.color} onValueChange={v => {
                                  const sections = [...(siteSettings.custom_sections || [])];
                                  sections[idx] = { ...sections[idx], color: v };
                                  setSiteSettings(s => ({ ...s, custom_sections: sections }));
                                }}>
                                  <SelectTrigger className="bg-secondary border-border/40"><SelectValue /></SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="primary">🟣 প্রাইমারি (বেগুনি)</SelectItem>
                                    <SelectItem value="accent">🔵 অ্যাকসেন্ট (নীল)</SelectItem>
                                    <SelectItem value="destructive">🔴 লাল</SelectItem>
                                    <SelectItem value="green">🟢 সবুজ</SelectItem>
                                    <SelectItem value="orange">🟠 কমলা</SelectItem>
                                    <SelectItem value="pink">🩷 গোলাপি</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                              <div className="space-y-2">
                                <Label className="text-xs text-muted-foreground">"আরো দেখুন" ক্যাটেগরি</Label>
                                <Input value={section.view_more_category} onChange={e => {
                                  const sections = [...(siteSettings.custom_sections || [])];
                                  sections[idx] = { ...sections[idx], view_more_category: e.target.value, show_view_more: !!e.target.value };
                                  setSiteSettings(s => ({ ...s, custom_sections: sections }));
                                }} className="bg-secondary border-border/40" placeholder="WordPress Themes (খালি রাখলে বাটন দেখাবে না)" />
                              </div>
                            </div>

                            {/* Product selector */}
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">প্রোডাক্ট সিলেক্ট করুন ({section.product_ids.length}টি সিলেক্ট করা হয়েছে)</Label>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                {products.filter(p => p.is_active).map(p => {
                                  const selected = section.product_ids.includes(p.id);
                                  return (
                                    <button
                                      key={p.id}
                                      onClick={() => {
                                        const sections = [...(siteSettings.custom_sections || [])];
                                        const ids = selected ? section.product_ids.filter((id: string) => id !== p.id) : [...section.product_ids, p.id];
                                        sections[idx] = { ...sections[idx], product_ids: ids };
                                        setSiteSettings(s => ({ ...s, custom_sections: sections }));
                                      }}
                                      className={`flex items-center gap-2 p-2.5 rounded-lg border transition-all text-left ${selected ? 'border-primary bg-primary/10 shadow-sm' : 'border-border/30 bg-card hover:border-border/60'}`}
                                    >
                                      {p.image_url ? (
                                        <img src={p.image_url} alt={p.name} className="w-10 h-10 rounded-lg object-cover border border-border/20 flex-shrink-0" />
                                      ) : (
                                        <div className="w-10 h-10 rounded-lg bg-secondary/50 flex items-center justify-center flex-shrink-0"><ImageIcon className="w-4 h-4 text-muted-foreground" /></div>
                                      )}
                                      <div className="min-w-0 flex-1">
                                        <p className="text-xs font-medium text-foreground truncate">{p.name}</p>
                                        <p className="text-[10px] text-muted-foreground">{formatPrice(p.price)}</p>
                                      </div>
                                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selected ? 'border-primary bg-primary' : 'border-border/40'}`}>
                                        {selected && <CheckSquare className="w-2.5 h-2.5 text-primary-foreground" />}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        ))}

                        <div className="flex justify-end">
                          <Button onClick={() => {
                            saveSetting('custom_sections', siteSettings.custom_sections || []);
                            invalidateCustomSections();
                          }} disabled={savingSettings === 'custom_sections'} className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5">
                            {savingSettings === 'custom_sections' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সব সেকশন সেভ করুন
                          </Button>
                        </div>
                      </div>
                    )}

                    {/* ===== ACCOUNT ===== */}
                    {settingsTab === 'account' && (
                      <div className="rounded-xl bg-card border border-border/30 p-6">
                        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                          <Key className="w-4 h-4 text-primary" /> অ্যাকাউন্ট তথ্য
                        </h3>
                        <div className="space-y-3 text-sm">
                          <div className="flex justify-between items-center py-2 border-b border-border/20">
                            <span className="text-muted-foreground">ইমেইল</span>
                            <span className="text-foreground font-medium">{user?.email}</span>
                          </div>
                          <div className="flex justify-between items-center py-2 border-b border-border/20">
                            <span className="text-muted-foreground">রোল</span>
                            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-primary/20 text-primary border border-primary/30">Admin</span>
                          </div>
                          <div className="flex justify-between items-center py-2 border-b border-border/20">
                            <span className="text-muted-foreground">মোট অর্ডার</span>
                            <span className="text-foreground font-medium">{orders.length}টি</span>
                          </div>
                          <div className="flex justify-between items-center py-2">
                            <span className="text-muted-foreground">মোট কাস্টমার</span>
                            <span className="text-foreground font-medium">{customers.length} জন</span>
                          </div>
                        </div>
                      </div>
                    )}
                    {/* ===== SUPPLIER API ===== */}
                    {settingsTab === 'webhut_api' && (() => {
                      const CASHOUT_RATE = 0.0185; // 1.85% cashout charge
                      const STANDARD_PRICE = 2150;
                      const PREMIUM_PRICE = 4850;
                      const STANDARD_MAX = 6;
                      const PREMIUM_MAX = 15;
                      const planPrice = webhutApiSettings.plan === 'standard' ? STANDARD_PRICE : webhutApiSettings.plan === 'premium' ? PREMIUM_PRICE : 0;
                      const maxProducts = webhutApiSettings.plan === 'standard' ? STANDARD_MAX : webhutApiSettings.plan === 'premium' ? PREMIUM_MAX : 0;

                      // Days remaining calc — expiry date based
                      let daysRemaining: number | null = null;
                      let daysWarning = false;
                      let isExpired = false;
                      const expiryDate = webhutApiSettings.plan_expiry_date || webhutApiSettings.plan_start_date;
                      if (expiryDate) {
                        const expiry = new Date(expiryDate);
                        // if old start_date logic, calculate month end
                        const target = webhutApiSettings.plan_expiry_date
                          ? expiry
                          : new Date(expiry.getFullYear(), expiry.getMonth() + 1, 1);
                        const now = new Date();
                        daysRemaining = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                        isExpired = daysRemaining <= 0;
                        daysWarning = daysRemaining <= 5 && !isExpired;
                      }

                      // 40% calc
                      const saleAmt = parseFloat(webhutApiSettings.sale_amount || '0');
                      const payable40 = isNaN(saleAmt) ? 0 : Math.round(saleAmt * 0.4);

                      return (
                        <div className="space-y-6">
                          {/* Business Email */}
                          <div className="rounded-xl bg-card border border-border/30 p-5 space-y-3">
                            <h3 className="font-semibold text-foreground flex items-center gap-2">📧 বিজনেস ইমেইল</h3>
                            <div className="space-y-2">
                              <Label className="text-xs text-muted-foreground">Share Business Email</Label>
                              <Input value={webhutApiSettings.business_email} onChange={e => setWebhutApiSettings(p => ({ ...p, business_email: e.target.value }))} placeholder="business@example.com" className="bg-secondary border-border/40" />
                            </div>
                          </div>

                          {/* Supplier Credentials */}
                          <div className="rounded-xl bg-card border border-yellow-500/20 p-5 space-y-4">
                            <h3 className="font-semibold text-foreground flex items-center gap-2">🔐 Supplier Credentials</h3>
                            <div className="grid sm:grid-cols-2 gap-3">
                              {([
                                { label: 'API Number', key: 'api_number', placeholder: 'WH-API-XXXX' },
                                { label: 'Secret Code', key: 'secret_code', placeholder: 'WHSEC-XXXX' },
                                { label: 'ANON Number', key: 'anon_number', placeholder: 'ANON-XXXXXX' },
                                { label: 'License ID', key: 'license_id', placeholder: 'LIC-WH-XXXX' },
                              ] as {label:string;key:string;placeholder:string}[]).map(({ label, key, placeholder }) => (
                                <div key={key} className="space-y-1">
                                  <Label className="text-xs text-muted-foreground">{label}</Label>
                                  <Input value={(webhutApiSettings as any)[key] || ''} onChange={e => setWebhutApiSettings(p => ({ ...p, [key]: e.target.value }))} placeholder={placeholder} className="bg-secondary border-border/40 font-mono text-xs" />
                                </div>
                              ))}
                              <div className="space-y-1 sm:col-span-2">
                                <Label className="text-xs text-muted-foreground">Products Cookies Record</Label>
                                <Input value={webhutApiSettings.cookies_record || ''} onChange={e => setWebhutApiSettings(p => ({ ...p, cookies_record: e.target.value }))} placeholder="WH-COOKIE-XXXX" className="bg-secondary border-border/40 font-mono text-xs" />
                              </div>
                            </div>
                            <p className="text-xs text-yellow-500/80">⚠️ এই credentials গুলো শুধুমাত্র admin দেখতে পাবেন। কাউকে শেয়ার করবেন না।</p>
                          </div>

                          {/* Plan Selection */}
                          <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                            <h3 className="font-semibold text-foreground flex items-center gap-2">📦 প্যাকেজ সিলেক্ট করুন</h3>
                            <div className="grid sm:grid-cols-2 gap-4">
                              {/* Standard */}
                              <button onClick={() => setWebhutApiSettings(p => ({ ...p, plan: 'standard', selected_products: p.selected_products.slice(0, STANDARD_MAX) }))}
                                className={`p-4 rounded-xl border-2 text-left transition-all ${webhutApiSettings.plan === 'standard' ? 'border-primary bg-primary/10' : 'border-border/40 bg-secondary/30 hover:border-primary/50'}`}>
                                <div className="font-bold text-foreground text-lg">Standard</div>
                                <div className="text-2xl font-bold text-primary mt-1">৳{STANDARD_PRICE.toLocaleString()}<span className="text-sm font-normal text-muted-foreground"> / মাস</span></div>
                                <div className="text-xs text-muted-foreground mt-2">সর্বোচ্চ {STANDARD_MAX}টি প্রোডাক্ট</div>
                              </button>
                              {/* Premium */}
                              <button onClick={() => setWebhutApiSettings(p => ({ ...p, plan: 'premium' }))}
                                className={`p-4 rounded-xl border-2 text-left transition-all ${webhutApiSettings.plan === 'premium' ? 'border-primary bg-primary/10' : 'border-border/40 bg-secondary/30 hover:border-primary/50'}`}>
                                <div className="font-bold text-foreground text-lg">Premium</div>
                                <div className="text-2xl font-bold text-primary mt-1">৳{PREMIUM_PRICE.toLocaleString()}<span className="text-sm font-normal text-muted-foreground"> / মাস</span></div>
                                <div className="text-xs text-muted-foreground mt-2">সর্বোচ্চ {PREMIUM_MAX}টি প্রোডাক্ট</div>
                              </button>
                            </div>

                            {/* Plan expiry date & status */}
                            {webhutApiSettings.plan && (
                              <div className="space-y-3">
                                <div className="space-y-2">
                                  <Label className="text-xs text-muted-foreground">প্ল্যান মেয়াদ শেষের তারিখ (Renew করলে নতুন তারিখ দিন)</Label>
                                  <Input type="date" value={webhutApiSettings.plan_expiry_date || webhutApiSettings.plan_start_date} onChange={e => setWebhutApiSettings(p => ({ ...p, plan_expiry_date: e.target.value, plan_start_date: e.target.value }))} className="bg-secondary border-border/40 w-48" />
                                </div>
                                {daysRemaining !== null && (
                                  <div className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium ${
                                    isExpired ? 'bg-red-500/10 border border-red-500/30 text-red-400' :
                                    daysWarning ? 'bg-yellow-500/10 border border-yellow-500/30 text-yellow-400' :
                                    'bg-green-500/10 border border-green-500/30 text-green-400'
                                  }`}>
                                    {isExpired ? '🔴 প্ল্যান মেয়াদ শেষ — Renew করুন!' :
                                     daysWarning ? `⚠️ মাত্র ${daysRemaining} দিন বাকি — Renew করুন!` :
                                     `✅ ${daysRemaining} দিন বাকি`}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>

                          {/* Product Selection */}
                          {webhutApiSettings.plan && (
                            <div className="rounded-xl bg-card border border-border/30 p-5 space-y-4">
                              <h3 className="font-semibold text-foreground flex items-center gap-2">
                                🛒 প্রোডাক্ট সিলেক্ট করুন
                                <span className="text-xs font-normal text-muted-foreground">({webhutApiSettings.selected_products.length}/{maxProducts}টি সিলেক্ট করা)</span>
                              </h3>
                              <div className="grid sm:grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
                                {products.filter(p => p.is_active).map(p => {
                                  const selected = webhutApiSettings.selected_products.includes(p.id);
                                  const disabled = !selected && webhutApiSettings.selected_products.length >= maxProducts;
                                  return (
                                    <label key={p.id} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${selected ? 'border-primary bg-primary/10' : disabled ? 'border-border/20 opacity-40 cursor-not-allowed' : 'border-border/30 hover:border-primary/40 bg-secondary/20'}`}>
                                      <input type="checkbox" checked={selected} disabled={disabled} onChange={() => {
                                        setWebhutApiSettings(prev => ({
                                          ...prev,
                                          selected_products: selected
                                            ? prev.selected_products.filter(id => id !== p.id)
                                            : [...prev.selected_products, p.id]
                                        }));
                                      }} className="accent-primary w-4 h-4" />
                                      {p.image_url && <img src={p.image_url} alt="" className="w-8 h-8 rounded object-cover flex-shrink-0" />}
                                      <div className="min-w-0">
                                        <p className="text-xs font-medium text-foreground truncate">{p.name}</p>
                                        <p className="text-xs text-primary">৳{p.price}</p>
                                      </div>
                                    </label>
                                  );
                                })}
                              </div>
                              <div className="space-y-2 pt-2 border-t border-border/20">
                                <p className="text-sm font-semibold text-green-400">🟢 এগুলো শেয়ার একাউন্ট তাই যত বিক্রি তত প্রফিট এর সুযোগ</p>
                                <p className="text-xs text-muted-foreground leading-relaxed">পার্সোনাল একাউন্ট যদি বিক্রি হয় সেটির <span className="text-primary font-semibold">৪০%</span> সাপ্লায়ারের একাউন্টে ট্রান্সফার করতে হবে। পার্সোনাল একাউন্ট সেল এর পরে এই একাউন্টগুলোর মধ্যে আপনি পেমেন্ট করে দিতে পারবেন।</p>
                                <p className="text-sm font-bold text-yellow-400">হালাল বিজনেস করুন, স্ক্যাম করার চেষ্টা করবেন না।</p>
                              </div>
                            </div>
                          )}

                          {/* Settings Save */}
                          <Button onClick={async () => { setSavingWebhutApi(true); await saveSetting('webhut_api', webhutApiSettings); setSavingWebhutApi(false); }} disabled={savingWebhutApi} className="gradient-bg text-primary-foreground gap-1.5">
                            {savingWebhutApi ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} সেটিংস সেভ করুন
                          </Button>

                          {/* ===== ORDER SUBMISSION FLOW ===== */}
                          <div className="rounded-xl bg-card border border-primary/20 p-5 space-y-5">
                            <h3 className="font-semibold text-foreground flex items-center gap-2 text-base">🛒 অর্ডার সাবমিট ও পেমেন্ট</h3>

                            {/* Step indicators */}
                            <div className="flex items-center gap-2 text-xs">
                              {[1,2,3].map(s => (
                                <div key={s} className="flex items-center gap-2">
                                  <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${webhutOrderStep >= s ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>{s}</div>
                                  <span className={webhutOrderStep >= s ? 'text-foreground' : 'text-muted-foreground'}>{s === 1 ? 'অর্ডার তথ্য' : s === 2 ? 'পেমেন্ট করুন' : 'কনফার্ম করুন'}</span>
                                  {s < 3 && <div className="w-8 h-px bg-border/50" />}
                                </div>
                              ))}
                            </div>

                            {/* STEP 1: Order Info */}
                            {webhutOrderStep === 1 && (
                              <div className="space-y-4">
                                {/* Pending Orders Picker */}
                                <div className="rounded-lg bg-secondary/40 border border-border/30 p-4 space-y-3">
                                  <div className="flex items-center justify-between flex-wrap gap-2">
                                    <p className="text-xs font-semibold text-foreground">📋 Pending অর্ডার থেকে সিলেক্ট করুন</p>
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <Input type="date" value={webhutOrderDateFrom} onChange={e => { setWebhutOrderDateFrom(e.target.value); setWebhutOrdersPage(0); }} className="bg-secondary border-border/40 w-36 text-xs h-7" />
                                      <span className="text-xs text-muted-foreground">—</span>
                                      <Input type="date" value={webhutOrderDateTo} onChange={e => { setWebhutOrderDateTo(e.target.value); setWebhutOrdersPage(0); }} className="bg-secondary border-border/40 w-36 text-xs h-7" />
                                      <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => { setWebhutOrderDateFrom(''); setWebhutOrderDateTo(''); setWebhutOrdersPage(0); }}>ক্লিয়ার</Button>
                                    </div>
                                  </div>
                                  {(() => {
                                    const filtered = orders.filter(o => {
                                      if (o.status !== 'pending') return false;
                                      if (webhutOrderDateFrom && new Date(o.created_at) < new Date(webhutOrderDateFrom)) return false;
                                      if (webhutOrderDateTo && new Date(o.created_at) > new Date(webhutOrderDateTo + 'T23:59:59')) return false;
                                      return true;
                                    });
                                    const PAGE_SIZE = 10;
                                    const paged = filtered.slice(0, (webhutOrdersPage + 1) * PAGE_SIZE);
                                    return (
                                      <div className="space-y-2">
                                        {paged.length === 0 && <p className="text-xs text-muted-foreground text-center py-3">কোনো pending অর্ডার নেই</p>}
                                        {paged.map(o => (
                                          <button key={o.id} onClick={() => {
                                            const item = (o.items as any[])?.[0];
                                            const prod = products.find(p => p.name === item?.name || p.id === item?.id);
                                            setWebhutOrder(prev => ({
                                              ...prev,
                                              order_id: o.id.slice(0, 8).toUpperCase(),
                                              customer_name: o.customer_name || '',
                                              customer_email: o.customer_email || '',
                                              customer_phone: o.customer_phone || '',
                                              product_id: prod?.id || '',
                                              order_amount: String(o.amount || ''),
                                              access_email: (o.metadata as any)?.access_email || '',
                                            }));
                                          }}
                                          className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg bg-card border border-border/30 hover:border-primary/50 hover:bg-primary/5 transition-all text-left">
                                            <div className="min-w-0">
                                              <p className="text-xs font-medium text-foreground truncate">{o.customer_name} — {(o.items as any[])?.[0]?.name || 'N/A'}</p>
                                              <p className="text-[10px] text-muted-foreground">{o.customer_email} • {new Date(o.created_at).toLocaleDateString('bn-BD')}</p>
                                            </div>
                                            <span className="text-xs font-bold text-primary flex-shrink-0">৳{Number(o.amount).toLocaleString()}</span>
                                          </button>
                                        ))}
                                        {filtered.length > paged.length && (
                                          <button onClick={() => setWebhutOrdersPage(p => p + 1)} className="w-full text-xs text-primary hover:underline py-1">
                                            আরো দেখুন ({filtered.length - paged.length} টি বাকি)
                                          </button>
                                        )}
                                      </div>
                                    );
                                  })()}
                                </div>
                                <p className="text-xs text-muted-foreground text-center">— অথবা নিচে manually পূরণ করুন —</p>
                                <div className="grid sm:grid-cols-2 gap-3">
                                  <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">অর্ডার ID / রেফারেন্স</Label>
                                    <Input value={webhutOrder.order_id} onChange={e => setWebhutOrder(p => ({...p, order_id: e.target.value}))} placeholder="ORD-001" className="bg-secondary border-border/40" />
                                  </div>
                                  <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">কাস্টমারের নাম</Label>
                                    <Input value={webhutOrder.customer_name} onChange={e => setWebhutOrder(p => ({...p, customer_name: e.target.value}))} placeholder="কাস্টমারের নাম" className="bg-secondary border-border/40" />
                                  </div>
                                  <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">কাস্টমারের ইমেইল</Label>
                                    <Input type="email" value={webhutOrder.customer_email} onChange={e => setWebhutOrder(p => ({...p, customer_email: e.target.value}))} placeholder="customer@email.com" className="bg-secondary border-border/40" />
                                  </div>
                                  <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">কাস্টমারের ফোন</Label>
                                    <Input value={webhutOrder.customer_phone} onChange={e => setWebhutOrder(p => ({...p, customer_phone: e.target.value}))} placeholder="01XXXXXXXXX" className="bg-secondary border-border/40" />
                                  </div>
                                  <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">📧 Access Email (যদি থাকে)</Label>
                                    <Input type="email" value={webhutOrder.access_email} onChange={e => setWebhutOrder(p => ({...p, access_email: e.target.value}))} placeholder="access@gmail.com" className="bg-secondary border-border/40" />
                                  </div>
                                  <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">প্রোডাক্ট সিলেক্ট করুন</Label>
                                    <select value={webhutOrder.product_id} onChange={e => { const p = products.find(x => x.id === e.target.value); setWebhutOrder(prev => ({...prev, product_id: e.target.value, order_amount: p ? String(p.price) : prev.order_amount})); }} className="w-full px-3 py-2 rounded-lg bg-secondary border border-border/40 text-sm text-foreground">
                                      <option value="">— প্রোডাক্ট সিলেক্ট করুন —</option>
                                      {products.filter(p => webhutApiSettings.selected_products.includes(p.id) || webhutApiSettings.selected_products.length === 0).filter(p => p.is_active).map(p => (
                                        <option key={p.id} value={p.id}>{p.name} — ৳{p.price}</option>
                                      ))}
                                    </select>
                                  </div>
                                  <div className="space-y-1">
                                    <Label className="text-xs text-muted-foreground">অর্ডার মূল্য (৳)</Label>
                                    <Input type="number" value={webhutOrder.order_amount} onChange={e => setWebhutOrder(p => ({...p, order_amount: e.target.value}))} placeholder="500" className="bg-secondary border-border/40" />
                                  </div>
                                  <div className="space-y-1 sm:col-span-2">
                                    <Label className="text-xs text-muted-foreground">আপনার ব্র্যান্ড নাম</Label>
                                    <Input value={webhutOrder.brand_name} onChange={e => setWebhutOrder(p => ({...p, brand_name: e.target.value}))} placeholder="আপনার শপ / ব্র্যান্ডের নাম" className="bg-secondary border-border/40" />
                                  </div>
                                </div>
                                {webhutOrder.order_amount && parseFloat(webhutOrder.order_amount) > 0 && (
                                  <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 text-sm space-y-1">
                                    <div className="flex justify-between"><span className="text-muted-foreground">অর্ডার মূল্য</span><span className="font-semibold">৳{parseFloat(webhutOrder.order_amount).toLocaleString()}</span></div>
                                    <div className="flex justify-between"><span className="text-muted-foreground">সাপ্লায়ার ৪০%</span><span className="font-bold text-primary">৳{Math.round(parseFloat(webhutOrder.order_amount) * 0.4).toLocaleString()}</span></div>
                                  </div>
                                )}
                                <Button onClick={() => setWebhutOrderStep(2)} disabled={!webhutOrder.product_id || !webhutOrder.order_amount || !webhutOrder.customer_email} className="gradient-bg text-primary-foreground">
                                  পরবর্তী → পেমেন্ট করুন
                                </Button>
                              </div>
                            )}

                            {/* STEP 2: Payment */}
                            {webhutOrderStep === 2 && (() => {
                              const amt = parseFloat(webhutOrder.order_amount || '0');
                              const pay40 = Math.round(amt * 0.4);
                              const cashout = Math.round(pay40 * CASHOUT_RATE);
                              const totalSend = pay40 + cashout;
                              return (
                                <div className="space-y-4">
                                  <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30 space-y-2">
                                    <p className="text-sm font-semibold text-yellow-400">💳 পেমেন্ট করুন</p>
                                    <div className="space-y-1 text-sm">
                                      <div className="flex justify-between"><span className="text-muted-foreground">৪০% পেমেন্ট</span><span className="font-semibold">৳{pay40.toLocaleString()}</span></div>
                                      <div className="flex justify-between"><span className="text-muted-foreground">ক্যাশআউট চার্জ (~১.৮৫%)</span><span className="font-semibold">৳{cashout.toLocaleString()}</span></div>
                                      <div className="flex justify-between border-t border-border/30 pt-1 mt-1"><span className="font-bold text-foreground">মোট পাঠাতে হবে</span><span className="font-bold text-primary text-lg">৳{totalSend.toLocaleString()}</span></div>
                                    </div>
                                  </div>

                                  <div className="space-y-2">
                                    <Label className="text-xs text-muted-foreground font-semibold">পেমেন্ট মেথড সিলেক্ট করুন</Label>
                                    <div className="grid grid-cols-3 gap-3">
                                      <button onClick={() => setWebhutOrder(p => ({...p, payment_method: 'bkash'}))} disabled className="p-3 rounded-xl border border-border/30 bg-secondary/30 opacity-40 text-center">
                                        <div className="font-semibold text-sm text-foreground">বিকাশ</div>
                                        <div className="text-[10px] text-red-400">Available নাই</div>
                                      </button>
                                      <button onClick={() => setWebhutOrder(p => ({...p, payment_method: 'nagad'}))} className={`p-3 rounded-xl border-2 text-center transition-all ${webhutOrder.payment_method === 'nagad' ? 'border-primary bg-primary/10' : 'border-border/30 hover:border-primary/50'}`}>
                                        <div className="font-semibold text-sm text-foreground">নগদ</div>
                                        <div className="text-xs font-bold text-primary">01721132995</div>
                                      </button>
                                      <button onClick={() => setWebhutOrder(p => ({...p, payment_method: 'upay'}))} className={`p-3 rounded-xl border-2 text-center transition-all ${webhutOrder.payment_method === 'upay' ? 'border-primary bg-primary/10' : 'border-border/30 hover:border-primary/50'}`}>
                                        <div className="font-semibold text-sm text-foreground">উপায়</div>
                                        <div className="text-xs font-bold text-primary">01721132995</div>
                                      </button>
                                    </div>
                                  </div>

                                  {webhutOrder.payment_method !== 'bkash' && (
                                    <div className="p-3 rounded-lg bg-secondary/50 border border-border/30 text-sm">
                                      <p className="text-muted-foreground">Send Money করুন: <span className="font-bold text-primary">01721132995</span> ({webhutOrder.payment_method === 'nagad' ? 'নগদ' : 'উপায়'} Personal)</p>
                                      <p className="text-muted-foreground mt-1">Amount: <span className="font-bold text-foreground">৳{totalSend.toLocaleString()}</span></p>
                                    </div>
                                  )}

                                  <div className="grid sm:grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                      <Label className="text-xs text-muted-foreground">যে নম্বর থেকে পাঠিয়েছেন</Label>
                                      <Input value={webhutOrder.sender_number} onChange={e => setWebhutOrder(p => ({...p, sender_number: e.target.value}))} placeholder="01XXXXXXXXX" className="bg-secondary border-border/40" />
                                    </div>
                                    <div className="space-y-1">
                                      <Label className="text-xs text-muted-foreground">Transaction ID</Label>
                                      <Input value={webhutOrder.transaction_id} onChange={e => setWebhutOrder(p => ({...p, transaction_id: e.target.value}))} placeholder="TXN ID" className="bg-secondary border-border/40" />
                                    </div>
                                  </div>

                                  <div className="flex gap-3">
                                    <Button variant="outline" onClick={() => setWebhutOrderStep(1)}>← পিছনে</Button>
                                    <Button onClick={() => setWebhutOrderStep(3)} disabled={!webhutOrder.sender_number || !webhutOrder.transaction_id} className="gradient-bg text-primary-foreground">
                                      পরবর্তী → কনফার্ম করুন
                                    </Button>
                                  </div>
                                </div>
                              );
                            })()}

                            {/* STEP 3: Confirm & Submit */}
                            {webhutOrderStep === 3 && (() => {
                              const amt = parseFloat(webhutOrder.order_amount || '0');
                              const pay40 = Math.round(amt * 0.4);
                              const selectedProduct = products.find(p => p.id === webhutOrder.product_id);
                              return (
                                <div className="space-y-4">
                                  <div className="p-4 rounded-xl bg-secondary/50 border border-border/30 space-y-2 text-sm">
                                    <p className="font-semibold text-foreground mb-3">📋 অর্ডার সারসংক্ষেপ</p>
                                    {[
                                      ['অর্ডার ID', webhutOrder.order_id || '—'],
                                      ['কাস্টমার', webhutOrder.customer_name],
                                      ['ইমেইল', webhutOrder.customer_email],
                                      ['ফোন', webhutOrder.customer_phone || '—'],
                                      ['প্রোডাক্ট', selectedProduct?.name || '—'],
                                      ['অর্ডার মূল্য', `৳${amt.toLocaleString()}`],
                                      ['৪০% পেমেন্ট', `৳${pay40.toLocaleString()}`],
                                      ['পেমেন্ট মেথড', webhutOrder.payment_method],
                                      ['Sender Number', webhutOrder.sender_number],
                                      ['Transaction ID', webhutOrder.transaction_id],
                                      ['ব্র্যান্ড নাম', webhutOrder.brand_name || '—'],
                                    ].map(([k, v]) => (
                                      <div key={k} className="flex justify-between border-b border-border/10 pb-1">
                                        <span className="text-muted-foreground">{k}</span>
                                        <span className="font-medium text-foreground">{v}</span>
                                      </div>
                                    ))}
                                  </div>
                                  <p className="text-xs text-yellow-400">⏱️ সাবমিট করার পর ১০–৩০ মিনিটের মধ্যে কাস্টমারের ইমেইলে প্রোডাক্ট ডেলিভারি হবে।</p>
                                  <div className="flex gap-3">
                                    <Button variant="outline" onClick={() => setWebhutOrderStep(2)}>← পিছনে</Button>
                                    <Button disabled={submittingWebhutOrder} onClick={async () => {
                                      setSubmittingWebhutOrder(true);
                                      try {
                                        const selectedProduct = products.find(p => p.id === webhutOrder.product_id);
                                        const amt = parseFloat(webhutOrder.order_amount || '0');
                                        const pay40 = Math.round(amt * 0.4);
                                        const emailBody = `
<!DOCTYPE html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f4f4f7;font-family:Arial,sans-serif;">
<div style="max-width:600px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;">
  <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:28px;text-align:center;">
    <h1 style="color:#fff;margin:0;font-size:22px;">🛒 নতুন Products Request</h1>
    <p style="color:rgba(255,255,255,0.85);margin:6px 0 0;font-size:13px;">Sohoj Solution bd Partner Order</p>
  </div>
  <div style="padding:24px;">
    <table style="width:100%;border-collapse:collapse;font-size:14px;">
      <tr style="background:#f8fafc;"><th colspan="2" style="padding:10px 12px;text-align:left;color:#6366f1;font-size:13px;">📦 অর্ডার তথ্য</th></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">অর্ডার ID</td><td style="padding:8px 12px;font-weight:bold;border-bottom:1px solid #eee;">${webhutOrder.order_id || 'N/A'}</td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">প্রোডাক্ট</td><td style="padding:8px 12px;font-weight:bold;border-bottom:1px solid #eee;">${selectedProduct?.name || 'N/A'}</td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">অর্ডার মূল্য</td><td style="padding:8px 12px;font-weight:bold;border-bottom:1px solid #eee;">৳${amt.toLocaleString()}</td></tr>
      <tr style="background:#f8fafc;"><th colspan="2" style="padding:10px 12px;text-align:left;color:#6366f1;font-size:13px;">👤 কাস্টমার তথ্য</th></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">নাম</td><td style="padding:8px 12px;border-bottom:1px solid #eee;">${webhutOrder.customer_name}</td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">ইমেইল</td><td style="padding:8px 12px;border-bottom:1px solid #eee;">${webhutOrder.customer_email}</td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">ফোন</td><td style="padding:8px 12px;border-bottom:1px solid #eee;">${webhutOrder.customer_phone || 'N/A'}</td></tr>
      ${webhutOrder.access_email ? `<tr style="background:#eff6ff;"><td style="padding:8px 12px;color:#1e40af;font-weight:bold;border-bottom:1px solid #eee;">📧 Access Email</td><td style="padding:8px 12px;font-weight:bold;color:#1e40af;border-bottom:1px solid #eee;">${webhutOrder.access_email}</td></tr>` : ''}
      <tr style="background:#f8fafc;"><th colspan="2" style="padding:10px 12px;text-align:left;color:#6366f1;font-size:13px;">💳 পেমেন্ট তথ্য</th></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">৪০% পেমেন্ট</td><td style="padding:8px 12px;font-weight:bold;color:#6366f1;border-bottom:1px solid #eee;">৳${pay40.toLocaleString()}</td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">পেমেন্ট মেথড</td><td style="padding:8px 12px;border-bottom:1px solid #eee;">${webhutOrder.payment_method}</td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">Sender Number</td><td style="padding:8px 12px;border-bottom:1px solid #eee;">${webhutOrder.sender_number}</td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;border-bottom:1px solid #eee;">Transaction ID</td><td style="padding:8px 12px;font-weight:bold;border-bottom:1px solid #eee;">${webhutOrder.transaction_id}</td></tr>
      <tr><td style="padding:8px 12px;color:#64748b;">ব্র্যান্ড নাম</td><td style="padding:8px 12px;">${webhutOrder.brand_name || 'N/A'}</td></tr>
    </table>
  </div>
  <div style="background:#f8fafc;padding:14px;text-align:center;border-top:1px solid #e2e8f0;">
    <p style="margin:0;color:#94a3b8;font-size:12px;">Sohoj Solution bd Partner System</p>
  </div>
</div></body></html>`;
                                        const { error } = await supabase.functions.invoke('send-smtp-email', {
                                          body: {
                                            type: 'custom',
                                            to: 'support@webhutonline.com',
                                            cc: 'webhutonline01@gmail.com',
                                            subject: `[Products Request] ${selectedProduct?.name} — ${webhutOrder.brand_name} — ৳${amt}`,
                                            html: emailBody,
                                            data: {}
                                          }
                                        });
                                        if (error) throw error;
                                        toast.success('অর্ডার সাবমিট হয়েছে! ১০–৩০ মিনিটে ডেলিভারি হবে।');
                                        setWebhutOrderStep(1);
                                        setWebhutOrder({ order_id: '', customer_name: '', customer_email: '', customer_phone: '', product_id: '', order_amount: '', payment_method: 'nagad', sender_number: '', transaction_id: '', brand_name: '', access_email: '' });
                                      } catch(err: any) {
                                        toast.error('সাবমিট ব্যর্থ: ' + (err?.message || 'Unknown error'));
                                      } finally { setSubmittingWebhutOrder(false); }
                                    }} className="gradient-bg text-primary-foreground gap-1.5">
                                      {submittingWebhutOrder ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} সাবমিট করুন
                                    </Button>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        </div>
                      );
                    })()}

                    {/* ===== ABOUT PAGE ===== */}
                    {settingsTab === 'about_page' && (
                      <AboutPageSettings
                        siteSettings={siteSettings}
                        saveSetting={saveSetting}
                        savingSettings={savingSettings}
                      />
                    )}

                    {/* ===== AI CHAT PAGE ===== */}
                    {settingsTab === 'ai_chat' && (
                      <AiChatSettings />
                    )}
                  </>
                )}
              </motion.div>
            )}

            {activeTab === 'courses' && (
              <motion.div key="courses" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                <CourseManager />
              </motion.div>
            )}

            {activeTab === 'instructors' && (
              <motion.div key="instructors" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                <InstructorManager />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default Admin;
