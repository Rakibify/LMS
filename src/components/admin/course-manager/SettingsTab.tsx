import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

interface Props {
  formData: any;
  setFormData: (data: any) => void;
}

export default function SettingsTab({ formData, setFormData }: Props) {
  return (
    <div className="space-y-8 max-w-2xl">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold border-b border-border/30 pb-2">Visibility & Access</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label>Visibility Status</Label>
            <select 
              className="w-full bg-secondary border border-border/30 rounded-lg px-3 py-2"
              value={formData.status || 'published'} 
              onChange={e => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="draft">Draft (Hidden)</option>
              <option value="published">Published (Public)</option>
              <option value="private">Private (Invite Only)</option>
            </select>
          </div>
          
          <div className="space-y-2">
            <Label>Access Type</Label>
            <select 
              className="w-full bg-secondary border border-border/30 rounded-lg px-3 py-2"
              value={formData.access_type || 'lifetime'} 
              onChange={e => setFormData({ ...formData, access_type: e.target.value })}
            >
              <option value="lifetime">Lifetime Access</option>
              <option value="limited">Limited Time Access</option>
            </select>
          </div>

          {formData.access_type === 'limited' && (
            <div className="space-y-2">
              <Label>Access Expiry Days</Label>
              <Input 
                type="number"
                value={formData.access_expiry_days || ''} 
                onChange={e => setFormData({ ...formData, access_expiry_days: e.target.value })} 
                placeholder="e.g. 365"
              />
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold border-b border-border/30 pb-2">Certificate Settings</h3>
        <div className="flex items-center space-x-3 p-4 bg-secondary/20 rounded-lg border border-border/50">
          <Switch 
            checked={formData.certificate_enabled} 
            onCheckedChange={c => setFormData({ ...formData, certificate_enabled: c })} 
          />
          <div>
            <Label className="text-base font-medium">Enable Certificate of Completion</Label>
            <p className="text-xs text-muted-foreground mt-1">Students will receive a certificate after completing 100% of the lessons.</p>
          </div>
        </div>

        {formData.certificate_enabled && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div className="space-y-2">
              <Label>Certificate Title</Label>
              <Input 
                value={formData.certificate_title || ''} 
                onChange={e => setFormData({ ...formData, certificate_title: e.target.value })} 
                placeholder="e.g. Certificate of Completion"
              />
            </div>
            <div className="space-y-2">
              <Label>Certificate Template</Label>
              <select 
                className="w-full bg-secondary border border-border/30 rounded-lg px-3 py-2"
                value={formData.certificate_template || 'default'} 
                onChange={e => setFormData({ ...formData, certificate_template: e.target.value })}
              >
                <option value="default">Default Modern</option>
                <option value="classic">Classic Minimal</option>
                <option value="dark">Dark Theme</option>
              </select>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold border-b border-border/30 pb-2">Engagement Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center space-x-3 p-4 bg-secondary/20 rounded-lg border border-border/50">
            <Switch 
              checked={formData.reviews_enabled ?? true} 
              onCheckedChange={c => setFormData({ ...formData, reviews_enabled: c })} 
            />
            <div>
              <Label className="text-base font-medium">Enable Reviews</Label>
              <p className="text-xs text-muted-foreground mt-1">Allow students to rate and review the course.</p>
            </div>
          </div>
          <div className="flex items-center space-x-3 p-4 bg-secondary/20 rounded-lg border border-border/50">
            <Switch 
              checked={formData.discussion_enabled ?? true} 
              onCheckedChange={c => setFormData({ ...formData, discussion_enabled: c })} 
            />
            <div>
              <Label className="text-base font-medium">Enable Discussions (Q&A)</Label>
              <p className="text-xs text-muted-foreground mt-1">Allow students to ask questions in lessons.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
