import { useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Props {
  formData: any;
  setFormData: (data: any) => void;
}

export default function PricingTab({ formData, setFormData }: Props) {
  
  // Auto calculate discount
  const discountPercent = formData.original_price && formData.price 
    ? Math.round(((Number(formData.original_price) - Number(formData.price)) / Number(formData.original_price)) * 100) 
    : 0;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label>Regular Price (Original Price ৳)</Label>
          <Input 
            type="number" 
            value={formData.original_price || ''} 
            onChange={e => setFormData({ ...formData, original_price: e.target.value })} 
            placeholder="e.g. 5000"
          />
        </div>
        <div className="space-y-2">
          <Label>Sale Price (Current Price ৳)</Label>
          <Input 
            type="number" 
            value={formData.price || 0} 
            onChange={e => setFormData({ ...formData, price: e.target.value })} 
          />
          {discountPercent > 0 && (
            <p className="text-xs text-green-500 font-medium mt-1">
              {discountPercent}% Discount Applied!
            </p>
          )}
        </div>
      </div>

      <div className="p-4 border border-border/30 rounded-xl bg-secondary/20 space-y-4">
        <h4 className="font-semibold text-sm">Offer Duration (Optional)</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Offer Start Date</Label>
            <Input 
              type="datetime-local" 
              value={formData.offer_start_date ? new Date(formData.offer_start_date).toISOString().slice(0, 16) : ''} 
              onChange={e => setFormData({ ...formData, offer_start_date: new Date(e.target.value).toISOString() })} 
            />
          </div>
          <div className="space-y-2">
            <Label>Offer End Date</Label>
            <Input 
              type="datetime-local" 
              value={formData.offer_end_date ? new Date(formData.offer_end_date).toISOString().slice(0, 16) : ''} 
              onChange={e => setFormData({ ...formData, offer_end_date: new Date(e.target.value).toISOString() })} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}
