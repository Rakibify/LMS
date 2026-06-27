import { useState, useMemo } from 'react';
import { useInstructors, useInstructorMutations } from '@/hooks/useInstructors';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import ImageUpload from '@/components/ImageUpload';
import { Plus, Search, Pencil, Trash2, User, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Instructor } from '@/types/course';

export default function InstructorManager() {
  const { data: instructors = [], isLoading } = useInstructors();
  const { createInstructor, updateInstructor, deleteInstructor } = useInstructorMutations();
  const [search, setSearch] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const defaultForm = {
    name: '',
    designation: '',
    email: '',
    bio: '',
    photo_url: '',
    social_links: { facebook: '', linkedin: '', website: '' }
  };
  
  const [formData, setFormData] = useState<Partial<Instructor>>(defaultForm);

  const filtered = useMemo(() => {
    return instructors.filter(i => 
      i.name.toLowerCase().includes(search.toLowerCase()) || 
      (i.email || '').toLowerCase().includes(search.toLowerCase())
    );
  }, [instructors, search]);

  const handleEdit = (instructor: Instructor) => {
    setFormData({
      id: instructor.id,
      name: instructor.name,
      designation: instructor.designation || '',
      email: instructor.email || '',
      bio: instructor.bio || '',
      photo_url: instructor.photo_url || '',
      social_links: instructor.social_links || { facebook: '', linkedin: '', website: '' }
    });
    setIsDialogOpen(true);
  };

  const handleCreateNew = () => {
    setFormData(defaultForm);
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.id) {
      await updateInstructor.mutateAsync(formData as Instructor);
    } else {
      await createInstructor.mutateAsync(formData);
    }
    setIsDialogOpen(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this instructor? This might break courses that reference them.')) {
      await deleteInstructor.mutateAsync(id);
    }
  };

  const handleSocialChange = (key: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      social_links: {
        ...(prev.social_links || {}),
        [key]: value
      }
    }));
  };

  if (isLoading) {
    return <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Instructors</h2>
          <p className="text-muted-foreground text-sm">Manage course instructors and their profiles.</p>
        </div>
        <Button onClick={handleCreateNew} className="gradient-bg border-0">
          <Plus className="w-4 h-4 mr-2" /> Add Instructor
        </Button>
      </div>

      <div className="bg-card border border-border/30 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border/30 bg-secondary/20">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search instructors..."
              className="pl-9 bg-background"
            />
          </div>
        </div>
        
        <div className="divide-y divide-border/30">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No instructors found.
            </div>
          ) : (
            filtered.map(instructor => (
              <div key={instructor.id} className="p-4 flex items-center justify-between hover:bg-secondary/20 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-secondary border border-border/50 flex-shrink-0">
                    {instructor.photo_url ? (
                      <img src={instructor.photo_url} alt={instructor.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        <User className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{instructor.name}</h4>
                    <p className="text-sm text-muted-foreground">{instructor.designation || 'No designation'}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleEdit(instructor)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(instructor.id)} className="text-destructive hover:bg-destructive hover:text-destructive-foreground">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{formData.id ? 'Edit Instructor' : 'Add New Instructor'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-6 mt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Full Name *</Label>
                <Input 
                  required
                  value={formData.name || ''} 
                  onChange={e => setFormData({ ...formData, name: e.target.value })} 
                />
              </div>
              <div className="space-y-2">
                <Label>Designation</Label>
                <Input 
                  value={formData.designation || ''} 
                  onChange={e => setFormData({ ...formData, designation: e.target.value })} 
                  placeholder="e.g. Senior Software Engineer"
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input 
                  type="email"
                  value={formData.email || ''} 
                  onChange={e => setFormData({ ...formData, email: e.target.value })} 
                />
              </div>
              <div className="space-y-2">
                <Label>Photo URL</Label>
                <ImageUpload 
                  value={formData.photo_url || ''} 
                  onChange={url => setFormData({ ...formData, photo_url: url })} 
                  placeholder="Upload photo..."
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Biography</Label>
              <Textarea 
                value={formData.bio || ''} 
                onChange={e => setFormData({ ...formData, bio: e.target.value })} 
                rows={4}
              />
            </div>

            <div className="space-y-4 pt-4 border-t border-border/30">
              <h4 className="font-medium text-sm">Social Links</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs">Facebook URL</Label>
                  <Input 
                    value={formData.social_links?.facebook || ''} 
                    onChange={e => handleSocialChange('facebook', e.target.value)} 
                    placeholder="https://facebook.com/..."
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">LinkedIn URL</Label>
                  <Input 
                    value={formData.social_links?.linkedin || ''} 
                    onChange={e => handleSocialChange('linkedin', e.target.value)} 
                    placeholder="https://linkedin.com/in/..."
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Website URL</Label>
                  <Input 
                    value={formData.social_links?.website || ''} 
                    onChange={e => handleSocialChange('website', e.target.value)} 
                    placeholder="https://..."
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 border-t border-border/30">
              <Button type="button" variant="outline" className="mr-2" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="gradient-bg border-0" disabled={createInstructor.isPending || updateInstructor.isPending}>
                {(createInstructor.isPending || updateInstructor.isPending) && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Save Instructor
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
