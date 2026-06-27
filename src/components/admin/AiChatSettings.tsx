import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAiChatSettings, invalidateAiChatSettings, defaultAiChatSettings } from '@/hooks/useAiChatSettings';
import { useGeneralSettings, invalidateSiteSettings } from '@/hooks/useSiteSettings';
import { useFooterSettings, invalidateFooterSettings } from '@/hooks/useFooterSettings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { Loader2, Key, Phone, Mail } from 'lucide-react';

const AiChatSettings = () => {
  const { settings, loading, refetch } = useAiChatSettings();
  const { settings: genSettings, loading: genLoading, refetch: refetchGen } = useGeneralSettings();
  const { footerSettings: footSettings, loading: footLoading, refetch: refetchFoot } = useFooterSettings();
  
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(defaultAiChatSettings);
  const [whatsapp, setWhatsapp] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  useEffect(() => {
    if (!loading) setFormData(settings);
    if (!genLoading) setWhatsapp(genSettings.whatsapp_number || '');
    if (!footLoading) setContactEmail(footSettings.contact_email || '');
  }, [settings, loading, genSettings, genLoading, footSettings, footLoading]);

  const handleSave = async () => {
    setSaving(true);
    try {
      // Update AI Chat settings
      const { error: aiError } = await supabase
        .from('site_settings')
        .upsert({ key: 'ai_chat_settings', value: formData as any }, { onConflict: 'key' });
      if (aiError) throw aiError;
      
      // Update General Settings (WhatsApp)
      const updatedGenSettings = { ...genSettings, whatsapp_number: whatsapp };
      const { error: genError } = await supabase
        .from('site_settings')
        .upsert({ key: 'general_settings', value: updatedGenSettings as any }, { onConflict: 'key' });
      if (genError) throw genError;

      // Update Footer Settings (Email)
      const updatedFootSettings = { ...footSettings, contact_email: contactEmail };
      const { error: footError } = await supabase
        .from('site_settings')
        .upsert({ key: 'footer_settings', value: updatedFootSettings as any }, { onConflict: 'key' });
      if (footError) throw footError;
      
      invalidateAiChatSettings();
      invalidateSiteSettings();
      invalidateFooterSettings();
      
      await Promise.all([refetch(), refetchGen(), refetchFoot()]);
      toast.success('সেটিংস সফলভাবে সেভ করা হয়েছে');
    } catch (err: any) {
      toast.error('সেটিংস সেভ করতে সমস্যা হয়েছে: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading || genLoading || footLoading) {
    return <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>;
  }

  const updateApiKey = (index: number, value: string) => {
    const newKeys = [...formData.api_keys];
    newKeys[index] = value;
    setFormData({ ...formData, api_keys: newKeys });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold">কাস্টমার সাপোর্ট ও AI Chat সেটিংস</h2>
        <p className="text-sm text-muted-foreground mt-1">
          ওয়েবসাইটের কাস্টমার সাপোর্ট উইজেট কনফিগার করুন।
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card border border-border p-5 rounded-xl space-y-4">
          <h3 className="font-bold flex items-center gap-2">
            <Phone className="w-4 h-4 text-green-500" /> WhatsApp নাম্বার
          </h3>
          <Input
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="88017..."
          />
          <p className="text-xs text-muted-foreground">এটি সাপোর্ট উইজেটে WhatsApp চ্যাটের জন্য ব্যবহৃত হবে।</p>
        </div>

        <div className="bg-card border border-border p-5 rounded-xl space-y-4">
          <h3 className="font-bold flex items-center gap-2">
            <Mail className="w-4 h-4 text-red-500" /> সাপোর্ট ইমেইল
          </h3>
          <Input
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="support@domain.com"
          />
          <p className="text-xs text-muted-foreground">এটি সাপোর্ট উইজেটে ইমেইল করার জন্য ব্যবহৃত হবে।</p>
        </div>
      </div>

      <div className="bg-card border border-border p-5 rounded-xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <Label className="text-base font-bold">AI Chat চালু করুন</Label>
            <p className="text-xs text-muted-foreground">এটি অফ থাকলে আগের মতো সাধারণ সাপোর্ট উইজেট দেখাবে।</p>
          </div>
          <Switch
            checked={formData.enabled}
            onCheckedChange={(checked) => setFormData({ ...formData, enabled: checked })}
          />
        </div>

        <div className="space-y-2">
          <Label>সিস্টেম প্রম্পট (System Prompt)</Label>
          <Textarea
            value={formData.system_prompt}
            onChange={(e) => setFormData({ ...formData, system_prompt: e.target.value })}
            placeholder="AI কীভাবে কথা বলবে তার ডিরেকশন..."
            className="min-h-[100px]"
          />
          <p className="text-xs text-muted-foreground">এখানে AI কে বলে দিন সে কে, এবং কীভাবে কাস্টমারদের প্রশ্নের উত্তর দিবে।</p>
        </div>
      </div>

      <div className="bg-card border border-border p-5 rounded-xl space-y-4">
        <div>
          <h3 className="font-bold flex items-center gap-2">
            <Key className="w-4 h-4 text-primary" /> Gemini API Keys
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            যেকোনো একটি লিমিট শেষ হলে অটোমেটিক পরের কি ব্যবহার করা হবে। (ফাঁকা রাখলে সেটি ইগনোর করা হবে)
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {formData.api_keys.map((key, i) => (
            <div key={i} className="space-y-1">
              <Label className="text-xs">API Key {i + 1}</Label>
              <Input
                type="password"
                placeholder={`AIzaSy...`}
                value={key}
                onChange={(e) => updateApiKey(i, e.target.value)}
                className="font-mono text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end pb-10">
        <Button onClick={handleSave} disabled={saving} className="w-32">
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
          সেভ করুন
        </Button>
      </div>
    </div>
  );
};

export default AiChatSettings;
