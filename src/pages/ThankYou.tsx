import { useLocation, Link, useSearchParams } from 'react-router-dom';
import MainLayout from '@/components/layout/MainLayout';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Phone, Download, ArrowLeft, CheckCircle2, Clock, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { useRef, useEffect } from 'react';
import jsPDF from 'jspdf';
import { useGeneralSettings } from '@/hooks/useSiteSettings';
import { pixel } from '@/lib/pixel';

const ThankYou = () => {
  const { lang, formatPrice } = useLanguage();
  const { settings: gs } = useGeneralSettings();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const state = location.state as {
    productName?: string;
    price?: number;
    method?: string;
    trxId?: string;
    customerName?: string;
    email?: string;
    phone?: string;
    items?: { name: string; price: number; slug?: string }[];
  } | null;

  const invoiceRef = useRef<HTMLDivElement>(null);

  const methodEnMap: Record<string, string> = {
    'বিকাশ': 'bKash', 'বিকাশ (Bkash)': 'bKash', 'bkash': 'bKash', 'Bkash': 'bKash',
    'নগদ': 'Nagad', 'nagad': 'Nagad',
    'রকেট': 'Rocket', 'rocket': 'Rocket',
    'উপায়': 'Upay', 'upay': 'Upay',
    'ডাচ-বাংলা': 'Dutch-Bangla', 'dutch-bangla': 'Dutch-Bangla',
  };

  // Handle gateway redirect with query params
  const qMethod = searchParams.get('paymentMethod') || searchParams.get('method') || '';
  const qTrxId = searchParams.get('transactionId') || searchParams.get('trxId') || searchParams.get('transaction_id') || '';
  const qAmount = searchParams.get('paymentAmount') || searchParams.get('amount') || '';
  const qStatus = searchParams.get('status') || '';
  const isGatewayRedirect = !!(qMethod || qTrxId || qAmount);

  const orderData = {
    productName: state?.productName || 'Digital Product',
    price: state?.price || Number(qAmount) || 0,
    method: methodEnMap[state?.method || qMethod] || state?.method || qMethod || 'Auto Payment',
    trxId: state?.trxId || qTrxId || 'N/A',
    customerName: state?.customerName || 'Customer',
    email: state?.email || 'N/A',
    phone: state?.phone || 'N/A',
    orderId: `WH-${Date.now().toString(36).toUpperCase()}`,
    date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    items: state?.items || [{ name: state?.productName || 'Digital Product', price: state?.price || Number(qAmount) || 0 }],
    status: qStatus || 'pending',
  };

  // Fire Facebook Purchase event
  useEffect(() => {
    if (state?.price) {
      pixel.purchase({
        value: state.price,
        currency: 'BDT',
        content_name: state.productName || 'Digital Product',
        content_type: 'product',
        contents: (state.items || [{ name: state.productName, price: state.price }]).map((i: any) => ({
          id: i.slug || i.name,
          quantity: 1,
          item_price: i.price,
        })),
      });
    }
  }, [state]);

  const handleDownloadInvoice = () => {
    const doc = new jsPDF();
    const w = doc.internal.pageSize.getWidth();
    const brandName = gs.brand_name || 'STORE';
    const waNumber = gs.whatsapp_number || '';
    
    // Header
    doc.setFillColor(99, 102, 241);
    doc.rect(0, 0, w, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text(brandName.toUpperCase(), w / 2, 18, { align: 'center' });
    doc.setFontSize(10);
    doc.text('INVOICE', w / 2, 28, { align: 'center' });
    
    // Order Info
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(10);
    let y = 55;
    
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('Order ID:', 20, y);
    doc.setTextColor(30, 41, 59);
    doc.text(orderData.orderId, 65, y);
    y += 8;
    
    doc.setTextColor(100, 116, 139);
    doc.text('Date:', 20, y);
    doc.setTextColor(30, 41, 59);
    doc.text(orderData.date, 65, y);
    y += 8;
    
    doc.setTextColor(100, 116, 139);
    doc.text('Customer:', 20, y);
    doc.setTextColor(30, 41, 59);
    doc.text(orderData.customerName, 65, y);
    y += 8;
    
    doc.setTextColor(100, 116, 139);
    doc.text('Email:', 20, y);
    doc.setTextColor(30, 41, 59);
    doc.text(orderData.email, 65, y);
    y += 8;
    
    doc.setTextColor(100, 116, 139);
    doc.text('Phone:', 20, y);
    doc.setTextColor(30, 41, 59);
    doc.text(orderData.phone, 65, y);
    y += 8;
    
    doc.setTextColor(100, 116, 139);
    doc.text('Payment:', 20, y);
    doc.setTextColor(30, 41, 59);
    doc.text(orderData.method, 65, y);
    y += 8;
    
    if (orderData.trxId !== 'N/A') {
      doc.setTextColor(100, 116, 139);
      doc.text('Transaction:', 20, y);
      doc.setTextColor(30, 41, 59);
      doc.text(orderData.trxId, 65, y);
      y += 8;
    }
    
    // Divider
    y += 5;
    doc.setDrawColor(226, 232, 240);
    doc.line(20, y, w - 20, y);
    y += 10;
    
    // Items Table Header
    doc.setFillColor(241, 245, 249);
    doc.rect(20, y - 5, w - 40, 10, 'F');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text('Product', 25, y + 1);
    doc.text('Price', w - 25, y + 1, { align: 'right' });
    y += 12;
    
    // Items
    doc.setTextColor(30, 41, 59);
    orderData.items.forEach((item) => {
      doc.text(item.name, 25, y);
      doc.text(`BDT ${Number(item.price).toLocaleString()}`, w - 25, y, { align: 'right' });
      y += 8;
    });
    
    // Total
    y += 5;
    doc.line(20, y, w - 20, y);
    y += 10;
    doc.setFontSize(12);
    doc.setTextColor(99, 102, 241);
    doc.text('Total:', 25, y);
    doc.text(`BDT ${Number(orderData.price).toLocaleString()}`, w - 25, y, { align: 'right' });
    
    // Status
    y += 15;
    doc.setFillColor(254, 243, 199);
    doc.roundedRect(20, y - 5, w - 40, 14, 3, 3, 'F');
    doc.setFontSize(10);
    doc.setTextColor(146, 64, 14);
    doc.text('Status: Verification Pending', w / 2, y + 3, { align: 'center' });
    
    // Footer
    y += 25;
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text('Thank you for your order!', w / 2, y, { align: 'center' });
    if (waNumber) doc.text(`For support: WhatsApp - ${waNumber}`, w / 2, y + 6, { align: 'center' });
    
    doc.save(`Invoice-${orderData.orderId}.pdf`);
  };

  return (
    <MainLayout>
      <div className="max-w-2xl mx-auto px-4 py-12 sm:py-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-400" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
            {lang === 'bn' ? 'ধন্যবাদ!' : 'Thank You!'}
          </h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            {lang === 'bn'
              ? 'আপনার অর্ডার সফলভাবে সাবমিট হয়েছে। আমরা আপনার পেমেন্ট ভেরিফাই করে প্রোডাক্ট ডেলিভারি করবো।'
              : 'Your order has been submitted successfully. We will verify your payment and deliver the product.'
            }
          </p>
        </motion.div>

        {/* Order Summary Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} ref={invoiceRef}>
          <div className="bg-card border border-border/30 rounded-2xl overflow-hidden">
            <div className="bg-primary/10 px-6 py-4 border-b border-border/20">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-foreground">{lang === 'bn' ? 'অর্ডার সামারি' : 'Order Summary'}</h2>
                <span className={`text-xs px-3 py-1 rounded-full font-medium flex items-center gap-1 ${
                  orderData.status === 'paid' || orderData.status === 'delivered'
                    ? 'bg-green-500/20 text-green-400'
                    : orderData.status === 'failed' || orderData.status === 'cancelled'
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-yellow-500/20 text-yellow-400'
                }`}>
                  <Clock className="w-3 h-3" />
                  {orderData.status === 'paid' ? (lang === 'bn' ? 'পেমেন্ট সফল' : 'Payment Successful')
                    : orderData.status === 'delivered' ? (lang === 'bn' ? 'ডেলিভারড' : 'Delivered')
                    : orderData.status === 'failed' ? (lang === 'bn' ? 'পেমেন্ট ব্যর্থ' : 'Payment Failed')
                    : orderData.status === 'cancelled' ? (lang === 'bn' ? 'বাতিল' : 'Cancelled')
                    : (lang === 'bn' ? 'ভেরিফিকেশন পেন্ডিং' : 'Verification Pending')}
                </span>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs mb-1">{lang === 'bn' ? 'অর্ডার আইডি' : 'Order ID'}</p>
                  <p className="font-mono font-medium text-foreground">{orderData.orderId}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-1">{lang === 'bn' ? 'তারিখ' : 'Date'}</p>
                  <p className="font-medium text-foreground">{orderData.date}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-1">{lang === 'bn' ? 'প্রোডাক্ট' : 'Product'}</p>
                  <p className="font-medium text-foreground">{orderData.productName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-1">{lang === 'bn' ? 'মূল্য' : 'Price'}</p>
                  <p className="font-bold text-foreground text-lg">{formatPrice(orderData.price)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-1">{lang === 'bn' ? 'পেমেন্ট মেথড' : 'Payment Method'}</p>
                  <p className="font-medium text-foreground">{orderData.method}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-1">{lang === 'bn' ? 'ট্রানজাকশন আইডি' : 'Transaction ID'}</p>
                  <p className="font-mono font-medium text-foreground">{orderData.trxId}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-1">{lang === 'bn' ? 'গ্রাহকের নাম' : 'Customer Name'}</p>
                  <p className="font-medium text-foreground">{orderData.customerName}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs mb-1">{lang === 'bn' ? 'ফোন নম্বর' : 'Phone Number'}</p>
                  <p className="font-medium text-foreground">{orderData.phone}</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-8 space-y-4">
          {/* Download Invoice */}
          <Button onClick={handleDownloadInvoice} variant="outline" className="w-full h-12 border-border/50 text-foreground">
            <Download className="w-4 h-4 mr-2" />
            {lang === 'bn' ? 'ইনভয়েস PDF ডাউনলোড করুন' : 'Download Invoice PDF'}
          </Button>

          {/* WhatsApp Support */}
          <div className="bg-card border border-border/30 rounded-2xl p-6 text-center space-y-4">
            <div className="flex items-center justify-center gap-2">
              <Shield className="w-5 h-5 text-green-400" />
              <h3 className="text-sm font-semibold text-foreground">
                {lang === 'bn' ? 'কোনো সমস্যা হলে যোগাযোগ করুন' : 'Contact Us for Any Issues'}
              </h3>
            </div>
            <p className="text-xs text-muted-foreground">
              {lang === 'bn'
                ? 'যেকোনো সমস্যায় আমাদের WhatsApp নম্বরে কল বা মেসেজ করুন। আমরা ২৪/৭ সাপোর্ট দিচ্ছি।'
                : 'Call or message us on WhatsApp for any issues. We provide 24/7 support.'
              }
            </p>
            <a
              href={gs.whatsapp_number ? `https://wa.me/${gs.whatsapp_number}` : '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2"
            >
              <Button className="bg-green-600 hover:bg-green-700 text-white border-0 h-11 px-6">
                <Phone className="w-4 h-4 mr-2" />
                {gs.whatsapp_number ? `WhatsApp: ${gs.whatsapp_number}` : (lang === 'bn' ? 'WhatsApp সাপোর্ট' : 'WhatsApp Support')}
              </Button>
            </a>
          </div>

          {/* Back to Home */}
          <Link to="/" className="block">
            <Button variant="ghost" className="w-full text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4 mr-2" />
              {lang === 'bn' ? 'হোমপেজে ফিরে যান' : 'Back to Home'}
            </Button>
          </Link>
        </motion.div>
      </div>
    </MainLayout>
  );
};

export default ThankYou;
