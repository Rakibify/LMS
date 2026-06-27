import { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { Search, Package, Clock, CheckCircle, XCircle, Loader2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import SeoHead from '@/components/SeoHead';

const statusSteps = [
  { key: 'pending', label: 'পেন্ডিং', labelEn: 'Pending', icon: Clock, color: 'text-yellow-400' },
  { key: 'paid', label: 'পেইড', labelEn: 'Paid', icon: CheckCircle, color: 'text-blue-400' },
  { key: 'processing', label: 'প্রসেসিং', labelEn: 'Processing', icon: Package, color: 'text-primary' },
  { key: 'delivered', label: 'ডেলিভারড', labelEn: 'Delivered', icon: CheckCircle, color: 'text-green-400' },
];

const TrackOrder = () => {
  const { lang, formatPrice } = useLanguage();
  const [trackingId, setTrackingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);

  const handleTrack = async () => {
    const query = trackingId.trim();
    if (!query) return;
    
    setLoading(true);
    setNotFound(false);
    setOrder(null);

    // Try exact UUID match
    let { data } = await supabase.from('orders').select('*').eq('id', query).maybeSingle();
    // Try pp_id
    if (!data) {
      const res = await supabase.from('orders').select('*').eq('pp_id', query).maybeSingle();
      data = res.data;
    }
    // Try phone number
    if (!data) {
      const res = await supabase.from('orders').select('*').eq('customer_phone', query).order('created_at', { ascending: false }).limit(1).maybeSingle();
      data = res.data;
    }
    // Try partial ID
    if (!data && query.length >= 6) {
      const res = await supabase.from('orders').select('*').ilike('id', `${query}%`).maybeSingle();
      data = res.data;
    }

    if (data) {
      setOrder(data);
    } else {
      setNotFound(true);
      toast.error(lang === 'bn' ? 'অর্ডার পাওয়া যায়নি' : 'Order not found');
    }
    setLoading(false);
  };

  const getStepIndex = (status: string) => {
    if (status === 'failed' || status === 'cancelled') return -1;
    const idx = statusSteps.findIndex(s => s.key === status);
    return idx >= 0 ? idx : 0;
  };

  const currentStep = order ? getStepIndex(order.status) : -1;
  const isFailed = order?.status === 'failed' || order?.status === 'cancelled';

  return (
    <MainLayout>
      <SeoHead page="trackOrder" title={lang === 'bn' ? 'অর্ডার ট্র্যাক করুন' : 'Track Your Order'} />
      <div className="max-w-2xl mx-auto px-4 py-10 sm:py-16 min-h-[60vh]">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="text-center mb-8">
            <Package className="w-12 h-12 text-primary mx-auto mb-4" />
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-2">
              {lang === 'bn' ? 'অর্ডার ট্র্যাক করুন' : 'Track Your Order'}
            </h1>
            <p className="text-muted-foreground text-sm">
              {lang === 'bn' ? 'আপনার অর্ডার আইডি, ফোন নম্বর বা ট্রানজেকশন আইডি দিন' : 'Enter your Order ID, phone number or transaction ID'}
            </p>
          </div>

          {/* Search */}
          <div className="flex gap-2 mb-8">
            <Input
              value={trackingId}
              onChange={e => setTrackingId(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleTrack()}
              placeholder={lang === 'bn' ? 'অর্ডার আইডি / ফোন নম্বর...' : 'Order ID / Phone number...'}
              className="bg-secondary/50 border-border/50"
            />
            <Button onClick={handleTrack} disabled={loading} className="gradient-bg text-primary-foreground border-0 px-6">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            </Button>
          </div>

          {/* Not Found */}
          {notFound && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12 bg-card rounded-xl border border-border/30">
              <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">{lang === 'bn' ? 'কোনো অর্ডার পাওয়া যায়নি। সঠিক তথ্য দিয়ে আবার চেষ্টা করুন।' : 'No order found. Please try again with correct details.'}</p>
            </motion.div>
          )}

          {/* Order Result */}
          {order && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              {/* Order Info */}
              <div className="bg-card rounded-xl border border-border/30 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">Order ID</span>
                  <span className="text-xs font-mono text-foreground">{order.id.slice(0, 8).toUpperCase()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{lang === 'bn' ? 'নাম' : 'Name'}</span>
                  <span className="text-sm font-medium text-foreground">{order.customer_name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{lang === 'bn' ? 'ফোন' : 'Phone'}</span>
                  <span className="text-sm text-foreground">{order.customer_phone}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{lang === 'bn' ? 'পরিমাণ' : 'Amount'}</span>
                  <span className="text-sm font-bold text-foreground">{formatPrice(order.amount)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{lang === 'bn' ? 'তারিখ' : 'Date'}</span>
                  <span className="text-xs text-foreground">{new Date(order.created_at).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
              </div>

              {/* Status Timeline */}
              {isFailed ? (
                <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-5 text-center">
                  <XCircle className="w-10 h-10 text-destructive mx-auto mb-2" />
                  <p className="font-semibold text-destructive">
                    {order.status === 'cancelled'
                      ? (lang === 'bn' ? 'অর্ডার বাতিল হয়েছে' : 'Order Cancelled')
                      : (lang === 'bn' ? 'পেমেন্ট ব্যর্থ হয়েছে' : 'Payment Failed')}
                  </p>
                </div>
              ) : (
                <div className="bg-card rounded-xl border border-border/30 p-5">
                  <p className="text-sm font-semibold text-foreground mb-5">
                    {lang === 'bn' ? 'অর্ডার স্ট্যাটাস' : 'Order Status'}
                  </p>
                  <div className="flex items-center justify-between relative">
                    {/* Progress line */}
                    <div className="absolute top-5 left-5 right-5 h-0.5 bg-border/50" />
                    <div
                      className="absolute top-5 left-5 h-0.5 bg-primary transition-all duration-500"
                      style={{ width: `${Math.max(0, (currentStep / (statusSteps.length - 1)) * 100)}%`, maxWidth: 'calc(100% - 40px)' }}
                    />
                    {statusSteps.map((step, i) => {
                      const StepIcon = step.icon;
                      const isActive = i <= currentStep;
                      const isCurrent = i === currentStep;
                      return (
                        <div key={step.key} className="flex flex-col items-center relative z-10">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isActive ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'} ${isCurrent ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : ''}`}>
                            <StepIcon className="w-4 h-4" />
                          </div>
                          <span className={`text-[10px] sm:text-xs mt-2 font-medium ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                            {lang === 'bn' ? step.label : step.labelEn}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Items */}
              {order.items && Array.isArray(order.items) && order.items.length > 0 && (
                <div className="bg-card rounded-xl border border-border/30 p-5">
                  <p className="text-sm font-semibold text-foreground mb-3">
                    {lang === 'bn' ? 'অর্ডার আইটেম' : 'Order Items'}
                  </p>
                  <div className="space-y-2">
                    {order.items.map((item: any, i: number) => (
                      <div key={i} className="flex items-center justify-between text-sm py-1.5 border-b border-border/10 last:border-0">
                        <span className="text-foreground">{item.name || item.product_name || `Item ${i + 1}`}</span>
                        <span className="text-muted-foreground">{formatPrice(item.price || 0)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </motion.div>
      </div>
    </MainLayout>
  );
};

export default TrackOrder;
