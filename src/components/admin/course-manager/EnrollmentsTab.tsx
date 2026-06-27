import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Search, Trash2, UserPlus, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export default function EnrollmentsTab({ courseId }: { courseId: string | null }) {
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isGranting, setIsGranting] = useState(false);

  useEffect(() => {
    if (courseId) {
      fetchEnrollments();
      fetchUsers();
    }
  }, [courseId]);

  const fetchEnrollments = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('course_enrollments')
        .select(`*`)
        .eq('course_id', courseId)
        .order('enrolled_at', { ascending: false });

      if (error) throw error;
      setEnrollments(data || []);
    } catch (err: any) {
      console.error('Error fetching enrollments:', err);
      toast.error('Failed to load enrollments');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      // Limit to 500 to avoid huge payloads, or implement pagination if needed
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(500);

      if (error) throw error;
      setUsers(data || []);
    } catch (err: any) {
      console.error('Error fetching users:', err);
    }
  };

  const handleGrantAccess = async (userId: string) => {
    if (!courseId) return;
    setIsGranting(true);
    try {
      // Check if already enrolled
      const exists = enrollments.some(e => e.user_id === userId);
      if (exists) {
        toast.error('User is already enrolled in this course');
        return;
      }

      const { error } = await supabase
        .from('course_enrollments')
        .insert({
          course_id: courseId,
          user_id: userId,
          progress_percent: 0
        });

      if (error) throw error;
      toast.success('Course access granted successfully!');
      fetchEnrollments(); // Refresh list
    } catch (err: any) {
      console.error('Error granting access:', err);
      toast.error(err.message || 'Failed to grant access');
    } finally {
      setIsGranting(false);
    }
  };

  const handleRevokeAccess = async (enrollmentId: string) => {
    if (!confirm('Are you sure you want to revoke access for this user?')) return;
    
    try {
      const { error } = await supabase
        .from('course_enrollments')
        .delete()
        .eq('id', enrollmentId);

      if (error) throw error;
      toast.success('Course access revoked');
      setEnrollments(prev => prev.filter(e => e.id !== enrollmentId));
    } catch (err: any) {
      console.error('Error revoking access:', err);
      toast.error('Failed to revoke access');
    }
  };

  if (!courseId) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>Please save the basic course info first before managing students.</p>
      </div>
    );
  }

  // Filter users based on search
  const filteredUsers = users.filter(u => {
    if (!searchQuery) return false; // Don't show all users unless searching
    const term = searchQuery.toLowerCase();
    return (
      (u.display_name && u.display_name.toLowerCase().includes(term)) ||
      (u.email && u.email.toLowerCase().includes(term)) ||
      (u.phone && u.phone.includes(term))
    );
  }).slice(0, 5); // Show max 5 results

  return (
    <div className="space-y-6">
      <div className="bg-secondary/20 p-4 rounded-xl border border-border/30">
        <h3 className="text-lg font-semibold text-foreground mb-4">Grant Access Manually</h3>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-muted-foreground" />
          </div>
          <Input
            placeholder="Search users by name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-background"
          />
        </div>

        {searchQuery && filteredUsers.length > 0 && (
          <div className="mt-2 bg-background border border-border/50 rounded-lg shadow-lg overflow-hidden max-h-60 overflow-y-auto">
            {filteredUsers.map(user => {
              const isEnrolled = enrollments.some(e => e.user_id === user.user_id);
              return (
                <div key={user.user_id} className="flex items-center justify-between p-3 hover:bg-secondary/50 border-b border-border/20 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-foreground">{user.display_name || 'No Name'}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  {isEnrolled ? (
                    <span className="flex items-center text-xs text-emerald-500 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Enrolled
                    </span>
                  ) : (
                    <Button 
                      size="sm" 
                      variant="outline"
                      className="h-8 text-xs bg-primary/10 text-primary hover:bg-primary/20 border-0"
                      onClick={() => handleGrantAccess(user.user_id)}
                      disabled={isGranting}
                    >
                      <UserPlus className="w-3.5 h-3.5 mr-1.5" />
                      Grant Access
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {searchQuery && filteredUsers.length === 0 && (
          <p className="text-sm text-muted-foreground mt-2 px-2">No users found matching "{searchQuery}"</p>
        )}
      </div>

      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Enrolled Students ({enrollments.length})</h3>
        
        {loading ? (
          <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
        ) : enrollments.length === 0 ? (
          <div className="text-center py-8 bg-secondary/10 rounded-xl border border-dashed border-border/50">
            <p className="text-muted-foreground text-sm">No students are currently enrolled in this course.</p>
          </div>
        ) : (
          <div className="border border-border/30 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-secondary/30">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Student</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Enrolled Date</th>
                  <th className="text-left px-4 py-3 font-medium text-muted-foreground">Progress</th>
                  <th className="text-right px-4 py-3 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/20 bg-card">
                {enrollments.map((enrollment) => {
                  const userProfile = users.find(u => u.user_id === enrollment.user_id);
                  return (
                  <tr key={enrollment.id} className="hover:bg-secondary/10">
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="font-medium text-foreground">{userProfile?.display_name || 'Unknown'}</span>
                        <span className="text-xs text-muted-foreground">{userProfile?.email || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(enrollment.enrolled_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden max-w-[80px]">
                          <div 
                            className="h-full bg-primary" 
                            style={{ width: `${enrollment.progress_percent || 0}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium">{enrollment.progress_percent || 0}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 text-destructive hover:bg-destructive/10 hover:text-destructive px-2"
                        onClick={() => handleRevokeAccess(enrollment.id)}
                      >
                        <Trash2 className="w-4 h-4 mr-1.5" /> Remove
                      </Button>
                    </td>
                  </tr>
                )})}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
