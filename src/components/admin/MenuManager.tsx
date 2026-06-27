import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, GripVertical, Save, Loader2, ChevronRight, ExternalLink } from 'lucide-react';

interface MenuItem {
  id: string;
  label_bn: string;
  label_en: string;
  url: string;
  page_id: string | null;
  parent_id: string | null;
  sort_order: number;
  is_visible: boolean;
  open_in_new_tab: boolean;
}

interface PageOption {
  id: string;
  title_en: string;
  title_bn: string;
  slug: string;
}

const builtInRoutes = [
  { label: 'Home', value: '/' },
  { label: 'Shop', value: '/shop' },
  { label: 'Blog', value: '/blog' },
  { label: 'About', value: '/about' },
  { label: 'Contact', value: '/contact' },
  { label: 'Track Order', value: '/track-order' },
  { label: 'Cart', value: '/cart' },
  { label: 'Privacy Policy', value: '/privacy-policy' },
  { label: 'Terms', value: '/terms' },
  { label: 'Refund Policy', value: '/refund-policy' },
  { label: 'Delivery Policy', value: '/delivery-policy' },
];

const MenuManager = () => {
  const { toast } = useToast();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [pages, setPages] = useState<PageOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newItem, setNewItem] = useState({
    label_bn: '', label_en: '', url: '', page_id: '', parent_id: '', is_visible: true, open_in_new_tab: false, linkType: 'route' as 'route' | 'page' | 'custom',
  });

  const fetchAll = async () => {
    const [menuRes, pagesRes] = await Promise.all([
      supabase.from('menu_items').select('*').order('sort_order'),
      supabase.from('pages').select('id, title_en, title_bn, slug'),
    ]);
    setItems((menuRes.data as any[]) || []);
    setPages((pagesRes.data as any[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const topItems = items.filter(i => !i.parent_id);
  const getChildren = (pid: string) => items.filter(i => i.parent_id === pid);

  const addItem = async () => {
    if (!newItem.label_en && !newItem.label_bn) {
      toast({ title: 'Label required', variant: 'destructive' });
      return;
    }

    let url = newItem.url;
    let page_id: string | null = null;

    if (newItem.linkType === 'page' && newItem.page_id) {
      const pg = pages.find(p => p.id === newItem.page_id);
      url = pg ? `/page/${pg.slug}` : '';
      page_id = newItem.page_id;
    }

    const insertData: any = {
      label_bn: newItem.label_bn,
      label_en: newItem.label_en,
      url,
      page_id,
      parent_id: newItem.parent_id || null,
      sort_order: items.length,
      is_visible: newItem.is_visible,
      open_in_new_tab: newItem.open_in_new_tab,
    };

    const { error } = await supabase.from('menu_items').insert(insertData);
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
      return;
    }

    setNewItem({ label_bn: '', label_en: '', url: '', page_id: '', parent_id: '', is_visible: true, open_in_new_tab: false, linkType: 'route' });
    fetchAll();
    toast({ title: 'Menu item added!' });
  };

  const deleteItem = async (id: string) => {
    if (!confirm('Delete this menu item?')) return;
    await supabase.from('menu_items').delete().eq('id', id);
    fetchAll();
    toast({ title: 'Deleted' });
  };

  const toggleVisibility = async (id: string, visible: boolean) => {
    await supabase.from('menu_items').update({ is_visible: visible } as any).eq('id', id);
    setItems(prev => prev.map(i => i.id === id ? { ...i, is_visible: visible } : i));
  };

  const moveItem = async (id: string, direction: 'up' | 'down') => {
    const idx = items.findIndex(i => i.id === id);
    if (idx < 0) return;
    const newItems = [...items];
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= newItems.length) return;

    // Swap sort_order
    const tmpOrder = newItems[idx].sort_order;
    newItems[idx].sort_order = newItems[swapIdx].sort_order;
    newItems[swapIdx].sort_order = tmpOrder;

    await Promise.all([
      supabase.from('menu_items').update({ sort_order: newItems[idx].sort_order } as any).eq('id', newItems[idx].id),
      supabase.from('menu_items').update({ sort_order: newItems[swapIdx].sort_order } as any).eq('id', newItems[swapIdx].id),
    ]);

    fetchAll();
  };

  const renderItem = (item: MenuItem, depth = 0) => {
    const children = getChildren(item.id);
    return (
      <div key={item.id}>
        <div className={`flex items-center gap-2 p-3 bg-secondary/50 rounded-lg border border-border/30 ${depth > 0 ? 'ml-8' : ''}`}>
          <GripVertical className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              {depth > 0 && <ChevronRight className="w-3 h-3 text-muted-foreground" />}
              <span className="font-medium text-foreground text-sm truncate">{item.label_en || item.label_bn}</span>
              {item.label_bn && item.label_en && <span className="text-xs text-muted-foreground truncate">({item.label_bn})</span>}
              {item.open_in_new_tab && <ExternalLink className="w-3 h-3 text-muted-foreground" />}
            </div>
            <span className="text-xs text-muted-foreground">{item.url || '(no link)'}</span>
          </div>
          <div className="flex items-center gap-1">
            <Switch checked={item.is_visible} onCheckedChange={v => toggleVisibility(item.id, v)} />
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => moveItem(item.id, 'up')}>↑</Button>
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => moveItem(item.id, 'down')}>↓</Button>
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-destructive" onClick={() => deleteItem(item.id)}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
        {children.map(child => renderItem(child, depth + 1))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-foreground">📋 Menu Manager</h2>

      {/* Add new item */}
      <div className="p-4 bg-card border border-border/40 rounded-xl space-y-3">
        <h3 className="text-sm font-semibold text-foreground">Add Menu Item</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-muted-foreground">Label (English)</label>
            <Input value={newItem.label_en} onChange={e => setNewItem(p => ({ ...p, label_en: e.target.value }))} className="bg-secondary border-border/40" placeholder="About Us" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground">Label (Bangla)</label>
            <Input value={newItem.label_bn} onChange={e => setNewItem(p => ({ ...p, label_bn: e.target.value }))} className="bg-secondary border-border/40" placeholder="আমাদের সম্পর্কে" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="text-xs text-muted-foreground">Link Type</label>
            <Select value={newItem.linkType} onValueChange={(v: any) => setNewItem(p => ({ ...p, linkType: v, url: '', page_id: '' }))}>
              <SelectTrigger className="bg-secondary border-border/40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="route">Built-in Route</SelectItem>
                <SelectItem value="page">Custom Page</SelectItem>
                <SelectItem value="custom">Custom URL</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {newItem.linkType === 'route' && (
            <div>
              <label className="text-xs text-muted-foreground">Route</label>
              <Select value={newItem.url} onValueChange={v => setNewItem(p => ({ ...p, url: v }))}>
                <SelectTrigger className="bg-secondary border-border/40"><SelectValue placeholder="Select route" /></SelectTrigger>
                <SelectContent>
                  {builtInRoutes.map(r => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}

          {newItem.linkType === 'page' && (
            <div>
              <label className="text-xs text-muted-foreground">Page</label>
              <Select value={newItem.page_id} onValueChange={v => setNewItem(p => ({ ...p, page_id: v }))}>
                <SelectTrigger className="bg-secondary border-border/40"><SelectValue placeholder="Select page" /></SelectTrigger>
                <SelectContent>
                  {pages.map(p => <SelectItem key={p.id} value={p.id}>{p.title_en || p.title_bn}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}

          {newItem.linkType === 'custom' && (
            <div>
              <label className="text-xs text-muted-foreground">URL</label>
              <Input value={newItem.url} onChange={e => setNewItem(p => ({ ...p, url: e.target.value }))} className="bg-secondary border-border/40" placeholder="https://..." />
            </div>
          )}

          <div>
            <label className="text-xs text-muted-foreground">Parent (Submenu of)</label>
            <Select value={newItem.parent_id || 'none'} onValueChange={v => setNewItem(p => ({ ...p, parent_id: v === 'none' ? '' : v }))}>
              <SelectTrigger className="bg-secondary border-border/40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">— Top Level —</SelectItem>
                {topItems.map(i => <SelectItem key={i.id} value={i.id}>{i.label_en || i.label_bn}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-foreground">
            <Switch checked={newItem.open_in_new_tab} onCheckedChange={v => setNewItem(p => ({ ...p, open_in_new_tab: v }))} />
            Open in new tab
          </label>
          <Button onClick={addItem} className="gap-1.5 ml-auto">
            <Plus className="w-4 h-4" /> Add
          </Button>
        </div>
      </div>

      {/* Current menu items */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">Current Menu</h3>
        {loading ? (
          <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
        ) : items.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No menu items yet. The navbar will use default navigation.
          </div>
        ) : (
          <div className="space-y-2">
            {topItems.map(item => renderItem(item))}
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        * When menu items exist here, the navbar will use this dynamic menu instead of the default hardcoded links.
        If no items are added, the default navigation will be used.
      </p>
    </div>
  );
};

export default MenuManager;
