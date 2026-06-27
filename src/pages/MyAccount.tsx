import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import SeoHead from '@/components/SeoHead';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Package, User, Lock, Search, Loader2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import CourseOrderCard from '@/components/CourseOrderCard';
import ProductOrderCard from '@/components/ProductOrderCard';

const MyAccount = () => {
  const { user, profile, loading: authLoading, signOut, refreshProfile } = useAuth();
  const { lang, formatPrice } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'orders';
  const setActiveTab = (tab: string) => {
    setSearchParams(prev => {
      prev.set('tab', tab);
      return prev;
    }, { replace: true });
  };
  const [orders, setOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [profileForm, setProfileForm] = useState({ name: '', phone: '' });
  const [passwordForm, setPasswordForm] = useState({ password: '', confirm: '' });
  const [trackingId, setTrackingId] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth', { replace: true });
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (profile) {
      setProfileForm({ name: profile.display_name || '', phone: profile.phone || '' });
    }
  }, [profile]);

  useEffect(() => {
    if (user) {
      fetchOrders();
    }
  }, [user]);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    const { data } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', user!.id)
      .order('created_at', { ascending: false });
    setOrders(data || []);
    setLoadingOrders(false);
  };

  const handleProfileSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({ display_name: profileForm.name, phone: profileForm.phone })
      .eq('user_id', user.id);
    if (error) toast.error('আপডেট ব্যর্থ হয়েছে');
    else {
      toast.success('প্রোফাইল আপডেট হয়েছে!');
      await refreshProfile();
    }
    setSaving(false);
  };

  const handlePasswordChange = async () => {
    if (passwordForm.password.length < 6) {
      toast.error('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে');
      return;
    }
    if (passwordForm.password !== passwordForm.confirm) {
      toast.error('পাসওয়ার্ড মিলছে না');
      return;
    }
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password: passwordForm.password });
    if (error) toast.error(error.message);
    else {
      toast.success('পাসওয়ার্ড পরিবর্তন হয়েছে!');
      setPasswordForm({ password: '', confirm: '' });
    }
    setSaving(false);
  };

  const handleTrackOrder = async () => {
    if (!trackingId.trim()) return;
    const query = trackingId.trim();
    // Try exact UUID match first
    let { data } = await supabase.from('orders').select('*').eq('id', query).maybeSingle();
    // If not found, try matching by pp_id
    if (!data) {
      const res = await supabase.from('orders').select('*').eq('pp_id', query).maybeSingle();
      data = res.data;
    }
    // If not found, try partial ID match (first 8 chars)
    if (!data && query.length >= 6) {
      const res = await supabase.from('orders').select('*').ilike('id', `${query}%`).maybeSingle();
      data = res.data;
    }
    if (data) setTrackedOrder(data);
    else toast.error(lang === 'bn' ? 'অর্ডার পাওয়া যায়নি' : 'Order not found');
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; cls: string }> = {
      pending: { label: 'পেন্ডিং', cls: 'bg-yellow-500/20 text-yellow-400' },
      paid: { label: 'পেইড', cls: 'bg-emerald-500/20 text-emerald-400' },
      processing: { label: 'প্রসেসিং', cls: 'bg-blue-500/20 text-blue-400' },
      delivered: { label: 'ডেলিভারড', cls: 'bg-green-500/20 text-green-400' },
      failed: { label: 'ব্যর্থ', cls: 'bg-destructive/20 text-destructive' },
      cancelled: { label: 'বাতিল', cls: 'bg-destructive/20 text-destructive' },
    };
    const s = map[status] || { label: status, cls: 'bg-muted text-muted-foreground' };
    return <span className={`px-2 py-0.5 rounded text-xs font-medium ${s.cls}`}>{s.label}</span>;
  };

  if (authLoading) return <MainLayout><div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div></MainLayout>;
  if (!user) return null;

  return (
    <MainLayout>
      <SeoHead page="myAccount" />
      <div className="max-w-4xl mx-auto px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
                {lang === 'bn' ? 'আমার অ্যাকাউন্ট' : 'My Account'}
              </h1>
              <p className="text-muted-foreground text-sm mt-1">{user.email}</p>
            </div>
            <Button variant="outline" size="sm" onClick={async () => { await signOut(); navigate('/'); }}>
              {lang === 'bn' ? 'লগআউট' : 'Logout'}
            </Button>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="bg-secondary/50 w-full justify-start flex-wrap h-auto gap-1 p-1">
              <TabsTrigger value="orders" className="text-xs sm:text-sm"><Package className="w-4 h-4 mr-1" />{lang === 'bn' ? 'আমার কেনাকাটা' : 'My Purchases'}</TabsTrigger>
              <TabsTrigger value="profile" className="text-xs sm:text-sm"><User className="w-4 h-4 mr-1" />{lang === 'bn' ? 'প্রোফাইল' : 'Profile'}</TabsTrigger>
              <TabsTrigger value="password" className="text-xs sm:text-sm"><Lock className="w-4 h-4 mr-1" />{lang === 'bn' ? 'পাসওয়ার্ড' : 'Password'}</TabsTrigger>
              <TabsTrigger value="tracking" className="text-xs sm:text-sm"><Search className="w-4 h-4 mr-1" />{lang === 'bn' ? 'ট্র্যাকিং' : 'Track'}</TabsTrigger>
            </TabsList>

            {/* Orders Tab */}
            <TabsContent value="orders">
              <div className="rounded-xl bg-card border border-border/30 overflow-hidden">
                {loadingOrders ? (
                  <div className="flex items-center justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-16 text-muted-foreground">
                    <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>{lang === 'bn' ? 'কোনো অর্ডার নেই' : 'No orders yet'}</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border/20">
                    {orders.map(order => {
                      // Check if order has a course_id in its items or metadata
                      const courseId = (order.items as any[])?.find((i: any) => i.course_id)?.course_id || order.metadata?.course_id;
                      const isPaidCourse = order.status === 'completed' || order.status === 'paid' || order.status === 'delivered';
                      
                      if (courseId && isPaidCourse) {
                        return (
                          <CourseOrderCard 
                            key={order.id} 
                            order={order} 
                            courseId={courseId} 
                            userId={user.id}
                          />
                        );
                      }
                      return <ProductOrderCard key={order.id} order={order} />;
                    })}
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <div className="rounded-xl bg-card border border-border/30 p-6 space-y-4">
                <div className="space-y-2">
                  <Label>{lang === 'bn' ? 'নাম' : 'Name'}</Label>
                  <Input value={profileForm.name} onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))} className="bg-secondary border-border/50" />
                </div>
                <div className="space-y-2">
                  <Label>{lang === 'bn' ? 'ফোন নম্বর' : 'Phone'}</Label>
                  <Input value={profileForm.phone} onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))} className="bg-secondary border-border/50" />
                </div>
                <div className="space-y-2">
                  <Label>{lang === 'bn' ? 'ইমেইল' : 'Email'}</Label>
                  <Input value={user.email || ''} disabled className="bg-secondary/50 border-border/50 opacity-60" />
                </div>
                <Button onClick={handleProfileSave} disabled={saving} className="gradient-bg text-primary-foreground border-0">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {lang === 'bn' ? 'সেভ করুন' : 'Save'}
                </Button>
              </div>
            </TabsContent>

            {/* Password Tab */}
            <TabsContent value="password">
              <div className="rounded-xl bg-card border border-border/30 p-6 space-y-4">
                <div className="space-y-2">
                  <Label>{lang === 'bn' ? 'নতুন পাসওয়ার্ড' : 'New Password'}</Label>
                  <Input type="password" value={passwordForm.password} onChange={e => setPasswordForm(p => ({ ...p, password: e.target.value }))} className="bg-secondary border-border/50" />
                </div>
                <div className="space-y-2">
                  <Label>{lang === 'bn' ? 'পাসওয়ার্ড নিশ্চিত করুন' : 'Confirm Password'}</Label>
                  <Input type="password" value={passwordForm.confirm} onChange={e => setPasswordForm(p => ({ ...p, confirm: e.target.value }))} className="bg-secondary border-border/50" />
                </div>
                <Button onClick={handlePasswordChange} disabled={saving} className="gradient-bg text-primary-foreground border-0">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  {lang === 'bn' ? 'পাসওয়ার্ড পরিবর্তন করুন' : 'Change Password'}
                </Button>
              </div>
            </TabsContent>

            {/* Tracking Tab */}
            <TabsContent value="tracking">
              <div className="rounded-xl bg-card border border-border/30 p-6 space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={trackingId}
                    onChange={e => setTrackingId(e.target.value)}
                    placeholder={lang === 'bn' ? 'অর্ডার আইডি লিখুন...' : 'Enter Order ID...'}
                    className="bg-secondary border-border/50"
                  />
                  <Button onClick={handleTrackOrder} className="gradient-bg text-primary-foreground border-0 flex-shrink-0">
                    <Search className="w-4 h-4" />
                  </Button>
                </div>
                {trackedOrder && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg bg-secondary/50 p-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="font-semibold text-foreground">
                        {(trackedOrder.items as any[])?.map((i: any) => i.name).join(', ') || 'Order'}
                      </h3>
                      {getStatusBadge(trackedOrder.status)}
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div><span className="text-muted-foreground">পরিমাণ:</span> <span className="font-medium text-foreground">{formatPrice(trackedOrder.amount)}</span></div>
                      <div><span className="text-muted-foreground">তারিখ:</span> <span className="font-medium text-foreground">{new Date(trackedOrder.created_at).toLocaleDateString('bn-BD')}</span></div>
                      <div><span className="text-muted-foreground">নাম:</span> <span className="font-medium text-foreground">{trackedOrder.customer_name}</span></div>
                      <div><span className="text-muted-foreground">ফোন:</span> <span className="font-medium text-foreground">{trackedOrder.customer_phone}</span></div>
                    </div>
                    {/* Status timeline */}
                    <div className="flex items-center gap-1 pt-2">
                      {['pending', 'paid', 'processing', 'delivered'].map((step, i) => {
                        const steps = ['pending', 'paid', 'processing', 'delivered'];
                        const currentIdx = steps.indexOf(trackedOrder.status);
                        const active = i <= currentIdx && currentIdx >= 0;
                        const labels: Record<string, string> = { pending: 'পেন্ডিং', paid: 'পেইড', processing: 'প্রসেসিং', delivered: 'ডেলিভারড' };
                        return (
                          <div key={step} className="flex items-center gap-1 flex-1">
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0 ${active ? 'gradient-bg text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>
                              {i + 1}
                            </div>
                            <span className={`text-[9px] ${active ? 'text-foreground' : 'text-muted-foreground'} hidden sm:inline`}>
                              {labels[step]}
                            </span>
                            {i < 3 && <div className={`flex-1 h-0.5 ${active && i < currentIdx ? 'gradient-bg' : 'bg-border'}`} />}
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-[10px] text-muted-foreground font-mono pt-1">Order ID: {trackedOrder.id}</p>
                  </motion.div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </MainLayout>
  );
};

export default MyAccount;
