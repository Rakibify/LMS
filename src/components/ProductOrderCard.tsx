import { Download, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

interface ProductOrderCardProps {
  order: any;
}

export default function ProductOrderCard({ order }: ProductOrderCardProps) {
  const { lang, formatPrice } = useLanguage();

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
    return <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${s.cls}`}>{s.label}</span>;
  };

  const isPaidOrDelivered = order.status === 'paid' || order.status === 'delivered';
  const downloadUrl = order.metadata?.download_url;
  const accessEmail = order.metadata?.access_email;
  const itemName = (order.items as any[])?.map((i: any) => i.name).join(', ') || 'Product Order';

  return (
    <div className="p-4 sm:p-5 hover:bg-secondary/10 transition-colors border-b border-border/20 last:border-0 relative overflow-hidden group">
      <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
        
        {/* Icon/Thumbnail Placeholder */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-secondary/50 flex items-center justify-center flex-shrink-0 border border-border/40 shadow-sm">
          {downloadUrl ? (
            <Download className="w-8 h-8 text-primary opacity-80" />
          ) : (
            <Package className="w-8 h-8 text-muted-foreground opacity-60" />
          )}
        </div>

        {/* Details */}
        <div className="flex-1 min-w-0 w-full">
          <h3 className="font-bold text-base text-foreground truncate mb-1">
            {itemName}
          </h3>
          
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground mb-2">
            <span>{lang === 'bn' ? 'অর্ডার:' : 'Ordered:'} {new Date(order.created_at).toLocaleDateString('bn-BD')}</span>
            <span className="font-mono opacity-60">ID: {order.id.slice(0, 8)}</span>
          </div>

          <div className="flex items-center gap-3 mt-2">
            {getStatusBadge(order.status)}
            <span className="text-sm font-bold text-foreground">{formatPrice(order.amount)}</span>
          </div>
          
          {accessEmail && (
            <p className="text-[10px] text-muted-foreground mt-2 bg-secondary/50 inline-block px-2 py-1 rounded">
              Access Email: <span className="font-medium text-foreground">{accessEmail}</span>
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="w-full sm:w-auto flex-shrink-0 mt-3 sm:mt-0">
          {downloadUrl && isPaidOrDelivered ? (
            <Button 
              className="w-full sm:w-auto font-medium shadow-md transition-all bg-primary hover:bg-primary/90 text-primary-foreground hover:scale-[1.02] glow"
              asChild
            >
              <a href={downloadUrl} target="_blank" rel="noopener noreferrer">
                <Download className="w-4 h-4 mr-2" />
                {lang === 'bn' ? 'ডাউনলোড করুন' : 'Download Now'}
              </a>
            </Button>
          ) : !isPaidOrDelivered && downloadUrl ? (
            <Button variant="outline" disabled className="w-full sm:w-auto">
              {lang === 'bn' ? 'পেমেন্ট পেন্ডিং' : 'Payment Pending'}
            </Button>
          ) : (
             <div className="hidden sm:block">
               {/* No specific action for physical product other than checking status, which is already visible */}
             </div>
          )}
        </div>

      </div>
    </div>
  );
}
