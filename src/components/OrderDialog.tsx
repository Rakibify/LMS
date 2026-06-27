import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { Copy, Check, CreditCard, Wallet, Loader2, CheckCircle2, ChevronRight, ShieldCheck, ShoppingBag, Info, AlertTriangle, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { pixel } from '@/lib/pixel';

interface OrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  productName: string;
  price: number;
  originalPrice: number;
  accessEmail?: string;
  downloadUrl?: string;
  requiresEmailAccess?: boolean;
  courseId?: string;
}

interface PaymentMethod {
  id: string;
  name: string;
  name_bn: string | null;
  account_number: string;
  account_type: string;
  logo_url: string | null;
  instructions: string | null;
  instructions_bn: string | null;
}

const OrderDialog = ({ open, onOpenChange, productName, price, originalPrice, accessEmail, downloadUrl, requiresEmailAccess, courseId }: OrderDialogProps) => {
  const { lang, formatPrice } = useLanguage();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [paymentType, setPaymentType] = useState<'auto' | 'manual' | null>(null);
  const [step, setStep] = useState<'choose' | 'method' | 'form'>('choose');
  const [manualMethods, setManualMethods] = useState<PaymentMethod[]>([]);
  const [loadingMethods, setLoadingMethods] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', whatsapp: '', trxId: '', accessEmail: '' });
  const [loading, setLoading] = useState(false);

  const [activeGateway, setActiveGateway] = useState<'piprapay' | 'nagorikpay' | 'rakzenpay' | null>(null);
  const [enabledGateways, setEnabledGateways] = useState({ rakzenpay: false, piprapay: false, nagorikpay: false, manual: true });
  
  const isFree = !price || price === 0;

  // Auto-fill user info and accessEmail when dialog opens
  useEffect(() => {
    if (open) {
      setFormData(f => ({ 
        ...f, 
        accessEmail: f.accessEmail || accessEmail || '',
        name: f.name || user?.user_metadata?.full_name || '',
        email: f.email || user?.email || '',
        phone: f.phone || user?.user_metadata?.phone || (user ? '01000000000' : ''),
      }));

      pixel.initiateCheckout({
        value: price,
        currency: 'BDT',
        num_items: 1
      });
    }
  }, [open, user, accessEmail, price]);

  useEffect(() => {
    if (open) {
      const isFree = !price || price === 0;
      setStep(isFree ? 'form' : 'choose');
      setPaymentType(isFree ? 'manual' : null);
      setLoadingMethods(true);
      // Fetch payment methods and gateway settings in parallel
      Promise.all([
        supabase.from('payment_methods').select('*').eq('is_active', true).order('sort_order', { ascending: true }),
        supabase.rpc('get_active_gateways')
      ]).then(([methodsRes, gatewaysRes]) => {
        const methods = (methodsRes.data || []) as PaymentMethod[];
        setManualMethods(methods);
        if (methods.length > 0) setSelectedMethod(methods[0]);

        const gateways = (gatewaysRes.data || {}) as any;
        const pipraEnabled = gateways.piprapay || false;
        const nagorikEnabled = gateways.nagorikpay || false;
        const rakzenEnabled = gateways.rakzenpay || false;
        const manualEnabled = gateways.manual !== false;

        setEnabledGateways({
          rakzenpay: rakzenEnabled,
          piprapay: pipraEnabled,
          nagorikpay: nagorikEnabled,
          manual: manualEnabled && methods.length > 0,
        });

        // Default to whichever is enabled, with Rakzenpay highest priority for now
        if (rakzenEnabled) setActiveGateway('rakzenpay');
        else if (pipraEnabled) setActiveGateway('piprapay');
        else if (nagorikEnabled) setActiveGateway('nagorikpay');
        else setActiveGateway(null);
        
        setLoadingMethods(false);
      });
    }
  }, [open]);

  const copyNumber = () => {
    if (!selectedMethod) return;
    navigator.clipboard.writeText(selectedMethod.account_number);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleAutoPay = async () => {
    const finalName = formData.name || profile?.display_name || user?.user_metadata?.name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Customer';
    const finalEmail = formData.email || user?.email || 'customer@example.com';
    const finalPhone = formData.phone || profile?.phone || user?.user_metadata?.phone || '01000000000';

    if (!user && (!formData.name || !formData.phone || !formData.email)) {
      toast({
        title: lang === 'bn' ? 'নাম, ইমেইল ও ফোন নম্বর দিন' : 'Please enter name, email & phone',
        variant: 'destructive',
      });
      return;
    }
    if (!user && !isValidEmail(formData.email)) {
      toast({
        title: lang === 'bn' ? 'সঠিক ইমেইল দিন' : 'Please enter a valid email',
        variant: 'destructive',
      });
      return;
    }

    const paymentWindow = window.open('', '_blank');

    if (paymentWindow) {
      paymentWindow.document.write(`
        <!doctype html>
        <html lang="${lang === 'bn' ? 'bn' : 'en'}">
          <head>
            <meta charset="utf-8" />
            <title>${lang === 'bn' ? 'পেমেন্ট খুলছে...' : 'Opening payment...'}</title>
            <style>
              body {
                margin: 0;
                min-height: 100vh;
                display: grid;
                place-items: center;
                padding: 24px;
                font-family: Inter, system-ui, sans-serif;
                background: #0f172a;
                color: #f8fafc;
                text-align: center;
              }
              p { margin: 0 0 12px; }
              small { opacity: 0.7; }
            </style>
          </head>
          <body>
            <div>
              <p>${lang === 'bn' ? 'পেমেন্ট পেজ খুলছে...' : 'Opening payment page...'}</p>
              <small>${lang === 'bn' ? 'অটোমেটিক রিডাইরেক্ট না হলে এই ট্যাব বন্ধ করে আবার চেষ্টা করুন।' : 'If redirect does not happen automatically, close this tab and try again.'}</small>
            </div>
          </body>
        </html>
      `);
      paymentWindow.document.close();
    }

    setLoading(true);
    try {
      let functionName = 'piprapay-checkout';
      if (activeGateway === 'rakzenpay') functionName = 'rakzenpay-checkout';
      else if (activeGateway === 'nagorikpay') functionName = 'nagorikpay-checkout';
      const { data, error } = await supabase.functions.invoke(functionName, {
        body: {
          full_name: finalName,
          email_address: finalEmail,
          mobile_number: finalPhone,
          whatsapp: formData.whatsapp,
          amount: price,
          items: [{ name: productName, price, course_id: courseId || null }],
          return_url: `${window.location.origin}/thank-you`,
          cancel_url: window.location.origin,
          user_id: user?.id || null,
          access_email: formData.accessEmail || accessEmail || null,
          download_url: downloadUrl || null,
          course_id: courseId || null,
        },
      });

      if (error) throw error;

      if (data?.pp_url) {
        if (paymentWindow && !paymentWindow.closed) {
          paymentWindow.location.href = data.pp_url;
          paymentWindow.focus();
        } else {
          const fallbackWindow = window.open(data.pp_url, '_blank');
          if (!fallbackWindow) {
            window.location.assign(data.pp_url);
          }
        }

        onOpenChange(false);
        resetState();
      } else {
        if (paymentWindow && !paymentWindow.closed) {
          paymentWindow.close();
        }
        console.log('PipraPay response:', data);
        toast({
          title: lang === 'bn' ? 'পেমেন্ট শুরু করতে সমস্যা হয়েছে' : 'Failed to get payment URL',
          variant: 'destructive',
        });
      }
    } catch (err) {
      if (paymentWindow && !paymentWindow.closed) {
        paymentWindow.close();
      }
      console.error('PipraPay error:', err);
      toast({
        title: lang === 'bn' ? 'পেমেন্ট শুরু করতে সমস্যা হয়েছে' : 'Failed to initiate payment',
        description: lang === 'bn' ? 'আবার চেষ্টা করুন বা ম্যানুয়াল পেমেন্ট ব্যবহার করুন' : 'Please try again or use manual payment',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleManualSubmit = async () => {
    const isFree = !price || price === 0;
    const finalName = formData.name || profile?.display_name || user?.user_metadata?.name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Customer';
    const finalEmail = formData.email || user?.email || 'customer@example.com';
    const finalPhone = formData.phone || profile?.phone || user?.user_metadata?.phone || '01000000000';

    if (!user && (!formData.name || !formData.phone || (!isFree && !formData.trxId))) {
      toast({
        title: lang === 'bn' ? 'সকল তথ্য পূরণ করুন' : 'Please fill all required fields',
        variant: 'destructive',
      });
      return;
    }
    if (user && !isFree && !formData.trxId) {
      toast({
        title: lang === 'bn' ? 'ট্রানজাকশন আইডি (TrxID) দিন' : 'Please enter Transaction ID',
        variant: 'destructive',
      });
      return;
    }

    // Resolve the final access email: user-typed > prop > null
    const resolvedAccessEmail = formData.accessEmail || accessEmail || null;

    // Save order to database
    const orderItems = [{ name: productName, price, course_id: courseId || null }];
    const methodName = isFree ? 'Free Enrollment' : (selectedMethod ? selectedMethod.name : 'Manual');
    const orderId = `WH-${Date.now().toString(36).toUpperCase()}`;
    try {
      await supabase.from('orders').insert({
        customer_name: finalName,
        customer_email: finalEmail || null,
        customer_phone: finalPhone,
        amount: price,
        currency: 'BDT',
        status: isFree ? 'completed' : 'pending',
        items: orderItems as any,
        metadata: { method: methodName, trxId: isFree ? 'FREE' : formData.trxId, gateway: isFree ? 'free' : 'manual', whatsapp: formData.whatsapp, access_email: resolvedAccessEmail, download_url: downloadUrl || null, course_id: courseId || null } as any,
        user_id: user?.id || null,
      });

      const emailData = {
        customerName: formData.name,
        orderId,
        items: orderItems,
        total: price,
        phone: formData.phone,
        whatsapp: formData.whatsapp,
        email: formData.email,
        method: methodName,
        trxId: formData.trxId,
        gateway: 'manual',
        accessEmail: resolvedAccessEmail,
      };

      const emailHeaders = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
      };
      const emailEndpoint = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-smtp-email`;

      // Send confirmation email to customer
      if (formData.email) {
        fetch(emailEndpoint, {
          method: 'POST',
          headers: emailHeaders,
          body: JSON.stringify({ type: 'order_confirmation', to: formData.email, data: emailData }),
        }).catch(e => console.error('Customer email failed:', e));
      }

      // Send admin notification separately (so accessEmail is always included)
      supabase.from('site_settings').select('value').eq('key', 'smtp').maybeSingle().then(({ data: smtpSetting }) => {
        const smtp = smtpSetting?.value as any;
        const adminEmail = smtp?.admin_email || smtp?.user;
        if (adminEmail) {
          fetch(emailEndpoint, {
            method: 'POST',
            headers: emailHeaders,
            body: JSON.stringify({ type: 'order_confirmation_admin', to: adminEmail, data: emailData }),
          }).catch(e => console.error('Admin email failed:', e));
        }
      });
    } catch (e) {
      console.error('Failed to save order:', e);
    }

    onOpenChange(false);
    resetState();
    navigate('/thank-you', {
      state: {
        productName,
        price,
        method: selectedMethod ? (lang === 'bn' ? (selectedMethod.name_bn || selectedMethod.name) : selectedMethod.name) : '',
        trxId: formData.trxId,
        customerName: formData.name,
        email: formData.email,
        phone: formData.phone,
        items: orderItems,
      }
    });
  };

  const resetState = () => {
    setStep('choose');
    setPaymentType(null);
    setFormData({ name: '', email: '', phone: '', whatsapp: '', trxId: '', accessEmail: '' });
  };

  const handleClose = (val: boolean) => {
    onOpenChange(val);
    if (!val) resetState();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md bg-card border-border/50 p-0 overflow-hidden">
        {!user ? (
          <div className="p-8 text-center space-y-6">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
              <User className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground mb-2">
                {lang === 'bn' ? 'লগইন প্রয়োজন' : 'Login Required'}
              </h2>
              <p className="text-sm text-muted-foreground">
                {lang === 'bn' 
                  ? 'কোর্সটি কিনতে বা এনরোল করতে প্রথমে আপনার অ্যাকাউন্টে লগইন করুন অথবা নতুন অ্যাকাউন্ট তৈরি করুন।' 
                  : 'You must log in or create an account to enroll in this course.'}
              </p>
            </div>
            <div className="space-y-3 pt-4">
              <Button 
                className="w-full gradient-bg border-0 glow" 
                onClick={() => {
                  onOpenChange(false);
                  navigate('/auth');
                }}
              >
                {lang === 'bn' ? 'লগইন / রেজিস্টার করুন' : 'Login / Register'}
              </Button>
              <Button 
                variant="outline" 
                className="w-full border-border/50 text-foreground"
                onClick={() => onOpenChange(false)}
              >
                {lang === 'bn' ? 'পরে করুন' : 'Maybe Later'}
              </Button>
            </div>
          </div>
        ) : step === 'choose' ? (
          <div className="p-6 space-y-4">
            <DialogHeader>
              <DialogTitle className="text-foreground text-lg">
                {lang === 'bn' ? 'পেমেন্ট মেথড নির্বাচন করুন' : 'Choose Payment Method'}
              </DialogTitle>
            </DialogHeader>

            {loadingMethods ? (
              <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : (!enabledGateways.rakzenpay && !enabledGateways.piprapay && !enabledGateways.nagorikpay && !enabledGateways.manual) ? (
              <div className="text-center py-8">
                <Wallet className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-foreground font-medium">{lang === 'bn' ? 'কোনো পেমেন্ট মেথড অ্যাক্টিভ নেই' : 'No payment methods active'}</p>
                <p className="text-xs text-muted-foreground mt-1">{lang === 'bn' ? 'দয়া করে অ্যাডমিনের সাথে যোগাযোগ করুন' : 'Please contact administrator'}</p>
              </div>
            ) : (
              <div className="grid gap-3">
                {/* RakzenPay */}
                {enabledGateways.rakzenpay && (
                  <button
                    onClick={() => { setActiveGateway('rakzenpay'); setPaymentType('auto'); setStep('form'); }}
                    className="w-full flex items-center gap-4 p-4 rounded-xl border border-border/30 hover:border-primary/50 transition-all bg-secondary/20"
                  >
                    <div className="w-12 h-12 rounded-xl bg-card border border-border/30 flex items-center justify-center shrink-0 shadow-sm">
                      <CreditCard className="w-6 h-6 text-primary" />
                    </div>
                    <div className="text-left flex-1">
                      <p className="text-sm font-semibold text-foreground">
                        {lang === 'bn' ? 'RakzenPay (অটোমেটিক)' : 'RakzenPay (Auto)'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {lang === 'bn' ? 'বিকাশ, নগদ, রকেট — অটো কনফার্ম' : 'bKash, Nagad, Rocket — Auto confirm'}
                      </p>
                    </div>
                  </button>
                )}

                {/* PipraPay */}
                {enabledGateways.piprapay && (
                  <button
                    onClick={() => { setActiveGateway('piprapay'); setPaymentType('auto'); setStep('form'); }}
                    className="w-full flex items-center gap-4 p-4 rounded-xl border border-border/30 hover:border-primary/50 transition-all bg-secondary/20"
                  >
                    <div className="w-12 h-12 rounded-xl bg-card border border-border/30 flex items-center justify-center shrink-0 shadow-sm">
                      <CreditCard className="w-6 h-6 text-primary" />
                    </div>
                    <div className="text-left flex-1">
                      <p className="text-sm font-semibold text-foreground">
                        {lang === 'bn' ? 'PipraPay (অটোমেটিক)' : 'PipraPay (Auto)'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {lang === 'bn' ? 'বিকাশ, নগদ, রকেট — অটো কনফার্ম' : 'bKash, Nagad, Rocket — Auto confirm'}
                      </p>
                    </div>
                  </button>
                )}

                {/* NagorikPay */}
                {enabledGateways.nagorikpay && (
                  <button
                    onClick={() => { setActiveGateway('nagorikpay'); setPaymentType('auto'); setStep('form'); }}
                    className="w-full flex items-center gap-4 p-4 rounded-xl border border-border/30 hover:border-primary/50 transition-all bg-secondary/20"
                  >
                    <div className="w-12 h-12 rounded-xl bg-card border border-border/30 flex items-center justify-center shrink-0 shadow-sm">
                      <CreditCard className="w-6 h-6 text-primary" />
                    </div>
                    <div className="text-left flex-1">
                      <p className="text-sm font-semibold text-foreground">
                        {lang === 'bn' ? 'NagorikPay (অটোমেটিক)' : 'NagorikPay (Auto)'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {lang === 'bn' ? 'বিকাশ, নগদ, রকেট — অটো কনফার্ম' : 'bKash, Nagad, Rocket — Auto confirm'}
                      </p>
                    </div>
                  </button>
                )}

                {/* Manual Pay */}
                {enabledGateways.manual && (
                  <button
                    onClick={() => { setPaymentType('manual'); setStep('method'); }}
                    className="w-full flex items-center gap-4 p-4 rounded-xl border border-border/30 hover:border-border/60 transition-all bg-secondary/20"
                  >
                    <div className="w-12 h-12 rounded-xl bg-card border border-border/30 flex items-center justify-center shrink-0 shadow-sm">
                      <Wallet className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <div className="text-left flex-1">
                      <p className="text-sm font-semibold text-foreground">
                        {lang === 'bn' ? 'ম্যানুয়াল পেমেন্ট' : 'Manual Payment'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {lang === 'bn' ? 'Send Money করে TrxID দিন' : 'Send Money & provide TrxID'}
                      </p>
                    </div>
                  </button>
                )}
              </div>
            )}
          </div>

        ) : step === 'form' && paymentType === 'auto' ? (
          /* PipraPay Auto Payment Form */
          <div className="p-6 space-y-4">
            <DialogHeader>
              <DialogTitle className="text-foreground text-lg">
                {lang === 'bn' ? 'আপনার তথ্য দিন' : 'Enter Your Details'}
              </DialogTitle>
            </DialogHeader>

            <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 text-center">
              <p className="text-sm font-semibold text-foreground">{lang === 'bn' ? 'পরিমাণ:' : 'Amount:'} {formatPrice(price)}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {lang === 'bn' ? 'পেমেন্ট গেটওয়েতে রিডাইরেক্ট হবেন' : 'You will be redirected to payment gateway'}
              </p>
            </div>

            <div className="space-y-3">
              {!user && (
                <>
                  <input
                    value={formData.name}
                    onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                    placeholder={lang === 'bn' ? 'আপনার পূর্ণ নাম *' : 'Your Full Name *'}
                    className="w-full bg-secondary/50 border border-border/30 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
                  />
                  <input
                    value={formData.email}
                    onChange={e => setFormData(f => ({ ...f, email: e.target.value }))}
                    placeholder={lang === 'bn' ? 'ইমেইল *' : 'Email *'}
                    type="email"
                    className="w-full bg-secondary/50 border border-border/30 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
                  />
                  <input
                    value={formData.phone}
                    onChange={e => setFormData(f => ({ ...f, phone: e.target.value }))}
                    placeholder={lang === 'bn' ? 'মোবাইল নম্বর *' : 'Mobile Number *'}
                    className="w-full bg-secondary/50 border border-border/30 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
                  />
                  <input
                    value={formData.whatsapp}
                    onChange={e => setFormData(f => ({ ...f, whatsapp: e.target.value }))}
                    placeholder={lang === 'bn' ? 'WhatsApp নম্বর (ঐচ্ছিক)' : 'WhatsApp Number (optional)'}
                    className="w-full bg-secondary/50 border border-border/30 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
                  />
                </>
              )}
              {requiresEmailAccess && (
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 space-y-2">
                  <p className="text-xs text-primary font-medium">📧 {lang === 'bn' ? 'এই প্রোডাক্টের জন্য আপনার ইমেইল অ্যাক্সেস দিতে হবে' : 'Email access required for this product'}</p>
                  <input
                    value={formData.accessEmail}
                    onChange={e => setFormData(f => ({ ...f, accessEmail: e.target.value }))}
                    placeholder={lang === 'bn' ? 'আপনার Gmail/Email দিন' : 'Your Gmail/Email address'}
                    type="email"
                    className="w-full bg-secondary/50 border border-border/30 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
                  />
                </div>
              )}
            </div>

            <Button
              onClick={handleAutoPay}
              disabled={loading}
              className="w-full gradient-bg text-primary-foreground border-0 h-11 glow"
            >
              {loading
                ? (lang === 'bn' ? 'প্রসেসিং...' : 'Processing...')
                : (lang === 'bn' ? 'পেমেন্ট করুন' : 'Pay Now')
              }
            </Button>
            <button onClick={() => { setStep('choose'); setPaymentType(null); }} className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors">
              {lang === 'bn' ? 'পিছনে যান' : 'Go Back'}
            </button>
          </div>

        ) : step === 'method' ? (
          /* Manual Payment - Select Method */
          <div className="p-6 space-y-4">
            <DialogHeader>
              <DialogTitle className="text-foreground text-lg">
                {lang === 'bn' ? 'পেমেন্ট মেথড নির্বাচন করুন' : 'Select Payment Method'}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-2">
              {loadingMethods ? (
                <div className="flex items-center justify-center py-8"><Loader2 className="w-5 h-5 animate-spin text-primary" /></div>
              ) : manualMethods.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8">{lang === 'bn' ? 'কোনো ম্যানুয়াল পেমেন্ট মেথড সেটআপ করা হয়নি' : 'No manual payment methods configured'}</p>
              ) : (
                manualMethods.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => setSelectedMethod(method)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${
                      selectedMethod?.id === method.id
                        ? 'border-primary bg-primary/10'
                        : 'border-border/30 hover:border-border/60'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                        selectedMethod?.id === method.id ? 'border-primary' : 'border-muted-foreground'
                      }`}>
                        {selectedMethod?.id === method.id && <div className="w-2 h-2 rounded-full bg-primary" />}
                      </div>
                      {method.logo_url ? (
                        <img src={method.logo_url} alt={method.name} className="w-5 h-5 rounded object-contain" />
                      ) : (
                        <Wallet className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    <span className="text-sm text-foreground">{lang === 'bn' ? (method.name_bn || method.name) : method.name}</span>
                    <span className="text-xs text-muted-foreground ml-auto">{method.account_type}</span>
                  </button>
                ))
              )}
            </div>

            {selectedMethod && (
              <div className="bg-secondary/50 rounded-xl p-4 text-center space-y-2">
                <p className="text-xs text-muted-foreground">
                  {lang === 'bn' ? `${selectedMethod.name_bn || selectedMethod.name} এ Send Money করুন` : `Send Money to ${selectedMethod.name}`}
                </p>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-lg font-bold text-foreground tracking-wider">{selectedMethod.account_number}</span>
                  <button onClick={copyNumber} className="p-1 rounded hover:bg-secondary transition-colors">
                    {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">
                  {lang === 'bn' ? `পরিমাণ: ${formatPrice(price)}` : `Amount: ${formatPrice(price)}`}
                </p>
                {selectedMethod.instructions && (
                  <p className="text-xs text-muted-foreground mt-1">{lang === 'bn' ? (selectedMethod.instructions_bn || selectedMethod.instructions) : selectedMethod.instructions}</p>
                )}
              </div>
            )}

            <Button onClick={() => setStep('form')} className="w-full gradient-bg text-primary-foreground border-0 h-11 glow">
              {lang === 'bn' ? 'টাকা পাঠিয়েছি, পরবর্তী ধাপ' : 'Money Sent, Next Step'}
            </Button>
            <button onClick={() => { setStep('choose'); setPaymentType(null); }} className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors">
              {lang === 'bn' ? 'পিছনে যান' : 'Go Back'}
            </button>
          </div>

        ) : (
          /* Manual Payment - Confirm Form */
          <div className="p-6 space-y-4">
            <DialogHeader>
              <DialogTitle className="text-foreground text-lg">
                {isFree ? (lang === 'bn' ? 'ফ্রি কোর্সে এনরোল করুন' : 'Enroll in Free Course') : (lang === 'bn' ? 'অর্ডার নিশ্চিত করুন' : 'Confirm Order')}
              </DialogTitle>
            </DialogHeader>

            {!isFree && (
              <p className="text-xs text-muted-foreground bg-secondary/50 rounded-lg p-3">
                {selectedMethod && (lang === 'bn'
                  ? `${selectedMethod.name_bn || selectedMethod.name} - ${selectedMethod.account_number} এ ${formatPrice(price)} Send Money করার পর নিচের তথ্য পূরণ করুন।`
                  : `After sending ${formatPrice(price)} to ${selectedMethod.name} - ${selectedMethod.account_number}, fill in the details below.`
                )}
              </p>
            )}

            <div className="space-y-3">
              {!user && (
                <>
                  <input
                    value={formData.name}
                    onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                    placeholder={lang === 'bn' ? 'আপনার পূর্ণ নাম লিখুন' : 'Your Full Name'}
                    className="w-full bg-secondary/50 border border-border/30 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
                  />
                  <input
                    value={formData.email}
                    onChange={e => setFormData(f => ({ ...f, email: e.target.value }))}
                    placeholder={lang === 'bn' ? 'ইমেইল *' : 'Email *'}
                    type="email"
                    className="w-full bg-secondary/50 border border-border/30 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
                  />
                  <input
                    value={formData.phone}
                    onChange={e => setFormData(f => ({ ...f, phone: e.target.value }))}
                    placeholder={lang === 'bn' ? 'যে নম্বর থেকে টাকা পাঠিয়েছেন' : 'Phone Number (Sender)'}
                    className="w-full bg-secondary/50 border border-border/30 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
                  />
                  <input
                    value={formData.whatsapp}
                    onChange={e => setFormData(f => ({ ...f, whatsapp: e.target.value }))}
                    placeholder={lang === 'bn' ? 'WhatsApp নম্বর (ঐচ্ছিক)' : 'WhatsApp Number (optional)'}
                    className="w-full bg-secondary/50 border border-border/30 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
                  />
                </>
              )}
              {!isFree && (
                <input
                  value={formData.trxId}
                  onChange={e => setFormData(f => ({ ...f, trxId: e.target.value }))}
                  placeholder={lang === 'bn' ? 'ট্রানজাকশন আইডি (TrxID)' : 'Transaction ID (TrxID)'}
                  className="w-full bg-secondary/50 border border-border/30 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
                />
              )}
              {requiresEmailAccess && (
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 space-y-2">
                  <p className="text-xs text-primary font-medium">📧 {lang === 'bn' ? 'এই প্রোডাক্টের জন্য আপনার ইমেইল অ্যাক্সেস দিতে হবে' : 'Email access required for this product'}</p>
                  <input
                    value={formData.accessEmail}
                    onChange={e => setFormData(f => ({ ...f, accessEmail: e.target.value }))}
                    placeholder={lang === 'bn' ? 'আপনার Gmail/Email দিন' : 'Your Gmail/Email address'}
                    type="email"
                    className="w-full bg-secondary/50 border border-border/30 rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary/50"
                  />
                </div>
              )}
            </div>

            <Button onClick={handleManualSubmit} className="w-full gradient-bg text-primary-foreground border-0 h-11 glow">
              {isFree ? (lang === 'bn' ? 'ফ্রি এনরোল করুন' : 'Enroll for Free') : (lang === 'bn' ? 'অর্ডার কনফার্ম করুন' : 'Confirm Order')}
            </Button>
            {!isFree && (
              <button onClick={() => setStep('method')} className="w-full text-center text-sm text-muted-foreground hover:text-foreground transition-colors">
                {lang === 'bn' ? 'পিছনে যান' : 'Go Back'}
              </button>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default OrderDialog;