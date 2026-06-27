import { useInstructors } from '@/hooks/useInstructors';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Loader2 } from 'lucide-react';

interface Props {
  formData: any;
  setFormData: (data: any) => void;
}

export default function InstructorTab({ formData, setFormData }: Props) {
  const { data: instructors = [], isLoading } = useInstructors();

  const selectedInstructor = instructors.find(i => i.id === formData.instructor_id);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 max-w-2xl">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Select Instructor</Label>
            {isLoading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground p-2 border border-border/30 rounded-lg">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading instructors...
              </div>
            ) : (
              <Select 
                value={formData.instructor_id || ''} 
                onValueChange={(val) => setFormData({ ...formData, instructor_id: val })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select an instructor" />
                </SelectTrigger>
                <SelectContent>
                  {instructors.map(instructor => (
                    <SelectItem key={instructor.id} value={instructor.id}>
                      {instructor.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {selectedInstructor && (
            <div className="p-4 rounded-xl border border-border/30 bg-secondary/20 space-y-4 mt-6">
              <h4 className="font-semibold text-sm border-b border-border/30 pb-2">Instructor Preview</h4>
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-full overflow-hidden bg-secondary border border-border/50 flex-shrink-0">
                  {selectedInstructor.photo_url ? (
                    <img src={selectedInstructor.photo_url} alt={selectedInstructor.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      <User className="w-6 h-6" />
                    </div>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-foreground text-lg">{selectedInstructor.name}</h4>
                  <p className="text-sm text-primary mb-2">{selectedInstructor.designation || 'No designation'}</p>
                  {selectedInstructor.bio && (
                    <p className="text-xs text-muted-foreground line-clamp-3">{selectedInstructor.bio}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-2 italic">
                    You can edit these details in the Instructors tab.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
