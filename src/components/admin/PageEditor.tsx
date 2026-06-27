import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, Edit, Save, Loader2, ArrowLeft, Eye } from 'lucide-react';
import RichTextEditor from '@/components/RichTextEditor';

interface Page {
  id: string;
  title_bn: string;
  title_en: string;
  slug: string;
  content_bn: string;
  content_en: string;
  is_published: boolean;
  meta_title: string;
  meta_description: string;
  created_at: string;
}

const emptyPage = {
  title_bn: '', title_en: '', slug: '', content_bn: '', content_en: '',
  is_published: false, meta_title: '', meta_description: '',
};

const PageEditor = () => {
  const { toast } = useToast();
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Page> | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeContentLang, setActiveContentLang] = useState<'bn' | 'en'>('bn');

  const fetchPages = async () => {
    const { data } = await supabase.from('pages').select('*').order('created_at', { ascending: false });
    setPages((data as any[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchPages(); }, []);

  const generateSlug = (text: string) =>
    text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const handleSave = async () => {
    if (!editing) return;
    if (!editing.title_en && !editing.title_bn) {
      toast({ title: 'Title required', variant: 'destructive' }); return;
    }
    const slug = editing.slug || generateSlug(editing.title_en || editing.title_bn || '');
    if (!slug) { toast({ title: 'Slug required', variant: 'destructive' }); return; }

    setSaving(true);
    try {
      const pageData = { ...editing, slug };
      if (editing.id) {
        const { error } = await supabase.from('pages').update(pageData as any).eq('id', editing.id);
        if (error) throw error;
        toast({ title: 'Page updated!' });
      } else {
        const { error } = await supabase.from('pages').insert(pageData as any);
        if (error) throw error;
        toast({ title: 'Page created!' });
      }
      setEditing(null);
      fetchPages();
    } catch (e: any) {
      toast({ title: 'Error', description: e.message, variant: 'destructive' });
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this page?')) return;
    await supabase.from('pages').delete().eq('id', id);
    fetchPages();
    toast({ title: 'Page deleted' });
  };

  if (editing) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => setEditing(null)}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>
          <h2 className="text-lg font-bold text-foreground">{editing.id ? 'Edit Page' : 'New Page'}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-muted-foreground">Title (Bangla)</label>
            <Input value={editing.title_bn || ''} onChange={e => setEditing(p => p ? { ...p, title_bn: e.target.value } : p)} className="bg-secondary border-border/40" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Title (English)</label>
            <Input value={editing.title_en || ''} onChange={e => {
              const v = e.target.value;
              setEditing(p => p ? { ...p, title_en: v, slug: p.slug || generateSlug(v) } : p);
            }} className="bg-secondary border-border/40" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-muted-foreground">Slug</label>
            <Input value={editing.slug || ''} onChange={e => setEditing(p => p ? { ...p, slug: e.target.value } : p)} className="bg-secondary border-border/40" placeholder="page-url-slug" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Meta Title (SEO)</label>
            <Input value={editing.meta_title || ''} onChange={e => setEditing(p => p ? { ...p, meta_title: e.target.value } : p)} className="bg-secondary border-border/40" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Meta Description</label>
            <Input value={editing.meta_description || ''} onChange={e => setEditing(p => p ? { ...p, meta_description: e.target.value } : p)} className="bg-secondary border-border/40" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Switch checked={editing.is_published || false} onCheckedChange={v => setEditing(p => p ? { ...p, is_published: v } : p)} />
          <span className="text-sm text-foreground">Published</span>
        </div>

        {/* Content Editor */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-foreground">Content</label>
            <div className="flex gap-1">
              <Button size="sm" variant={activeContentLang === 'bn' ? 'default' : 'outline'} onClick={() => setActiveContentLang('bn')} className="h-7 text-xs">বাংলা</Button>
              <Button size="sm" variant={activeContentLang === 'en' ? 'default' : 'outline'} onClick={() => setActiveContentLang('en')} className="h-7 text-xs">English</Button>
            </div>
          </div>

          {activeContentLang === 'bn' ? (
            <RichTextEditor
              key="bn"
              value={editing.content_bn || ''}
              onChange={v => setEditing(p => p ? { ...p, content_bn: v } : p)}
              placeholder="বাংলায় পেজ কন্টেন্ট লিখুন..."
              minHeight="300px"
            />
          ) : (
            <RichTextEditor
              key="en"
              value={editing.content_en || ''}
              onChange={v => setEditing(p => p ? { ...p, content_en: v } : p)}
              placeholder="Write page content in English..."
              minHeight="300px"
            />
          )}
        </div>

        <div className="flex gap-2">
          <Button onClick={handleSave} disabled={saving} className="gap-1.5">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Page
          </Button>
          <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-foreground">📄 Pages</h2>
        <Button size="sm" onClick={() => setEditing({ ...emptyPage })} className="gap-1.5">
          <Plus className="w-4 h-4" /> New Page
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : pages.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">No pages yet. Create your first page!</div>
      ) : (
        <div className="space-y-2">
          {pages.map(page => (
            <div key={page.id} className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg border border-border/30">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">{page.title_en || page.title_bn}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${page.is_published ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                    {page.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">/{page.slug}</span>
              </div>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" onClick={() => window.open(`/page/${page.slug}`, '_blank')}>
                  <Eye className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEditing(page)}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button size="sm" variant="ghost" className="text-destructive" onClick={() => handleDelete(page.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PageEditor;
