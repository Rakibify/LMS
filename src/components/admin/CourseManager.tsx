import { useState } from 'react';
import { useCourses, useCourseMutations } from '@/hooks/useCourses';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Plus, Pencil, Trash2, Search, Save, X, Settings, Image as ImageIcon, BookOpen, User, Users, DollarSign, Globe } from 'lucide-react';
import { toast } from 'sonner';

import BasicInfoTab from './course-manager/BasicInfoTab';
import MediaTab from './course-manager/MediaTab';
import InstructorTab from './course-manager/InstructorTab';
import PricingTab from './course-manager/PricingTab';
import SeoTab from './course-manager/SeoTab';
import SettingsTab from './course-manager/SettingsTab';
import CurriculumTab from './course-manager/CurriculumTab';
import SectionsTab from './course-manager/SectionsTab';
import { LearnInterfaceTab } from './course-manager/LearnInterfaceTab';
import EnrollmentsTab from './course-manager/EnrollmentsTab';

type TabType = 'basic' | 'curriculum' | 'media' | 'instructor' | 'pricing' | 'seo' | 'sections' | 'learn_interface' | 'settings' | 'enrollments';

export default function CourseManager() {
  const { data: courses, isLoading } = useCourses();
  const { createCourse, updateCourse, deleteCourse } = useCourseMutations();
  const [search, setSearch] = useState('');
  const [editingCourse, setEditingCourse] = useState<any>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('basic');

  const emptyForm = {
    title: '', slug: '', description: '', price: '0', original_price: '',
    category: 'General', course_type: 'Pre-Recorded', profession: 'All',
    thumbnail_url: '', instructor_name: '', instructor_bio: '',
    features: [], learning_outcomes: [], requirements: [], target_audience: [], faqs: [],
    sections_order: ['description', 'outcomes', 'requirements', 'audience', 'curriculum', 'instructor', 'reviews', 'faq'],
    status: 'published', skill_level: 'Beginner', language: 'Bengali',
    certificate_enabled: true, reviews_enabled: true, discussion_enabled: true
  };

  const [formData, setFormData] = useState<any>(emptyForm);

  const filteredCourses = courses?.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase())
  ) || [];

  const handleOpenForm = (course: any = null, tab: TabType = 'basic') => {
    if (course) {
      setEditingCourse(course.id);
      setFormData({
        ...course,
        price: String(course.price),
        original_price: course.original_price ? String(course.original_price) : ''
      });
    } else {
      setEditingCourse(null);
      setFormData(emptyForm);
    }
    setActiveTab(tab);
    setIsFormOpen(true);
  };

  const handleSave = async () => {
    if (!formData.title || !formData.slug) {
      toast.error('Title and slug are required');
      setActiveTab('basic');
      return;
    }
    setIsSaving(true);
    
    // Helper to remove broken unicode surrogate pairs that cause PGRST102 "Invalid JSON" in Postgres
    const sanitizeStrings = (obj: any): any => {
      if (typeof obj === 'string') {
        // Remove unpaired surrogates
        return obj.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|([^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/g, '$1');
      }
      if (Array.isArray(obj)) {
        return obj.map(sanitizeStrings);
      }
      if (obj !== null && typeof obj === 'object') {
        const newObj: any = {};
        for (const key in obj) {
          newObj[key] = sanitizeStrings(obj[key]);
        }
        return newObj;
      }
      return obj;
    };

    const payload = sanitizeStrings({
      ...formData,
      price: Number(formData.price || 0),
      original_price: formData.original_price ? Number(formData.original_price) : null,
      features: Array.isArray(formData.features) ? formData.features : [],
      learning_outcomes: Array.isArray(formData.learning_outcomes) ? formData.learning_outcomes : [],
      requirements: Array.isArray(formData.requirements) ? formData.requirements : [],
      target_audience: Array.isArray(formData.target_audience) ? formData.target_audience : [],
      faqs: Array.isArray(formData.faqs) ? formData.faqs : [],
      sections_order: Array.isArray(formData.sections_order) && formData.sections_order.length > 0 ? formData.sections_order : ['description', 'outcomes', 'requirements', 'audience', 'curriculum', 'instructor', 'reviews', 'faq'],
      gallery_images: Array.isArray(formData.gallery_images) ? formData.gallery_images : [],
      related_courses: Array.isArray(formData.related_courses) ? formData.related_courses : [],
      instructor_social: typeof formData.instructor_social === 'object' && formData.instructor_social !== null ? formData.instructor_social : {},
      learn_settings: typeof formData.learn_settings === 'object' && formData.learn_settings !== null ? formData.learn_settings : {
        show_gamification: true,
        show_notes: true,
        show_qa: true,
        show_resources: true
      }
    });

    // Remove joined relations from the payload before updating the database
    if ('instructor' in payload) {
      delete payload.instructor;
    }

    if (editingCourse) {
      updateCourse.mutate({ id: editingCourse, data: payload }, {
        onSuccess: () => {
          toast.success('Course updated successfully');
        },
        onError: (err: any) => toast.error('Error: ' + err.message),
        onSettled: () => setIsSaving(false)
      });
    } else {
      createCourse.mutate(payload, {
        onSuccess: (data) => {
          toast.success('Course created successfully');
          setEditingCourse(data.id);
          setFormData({ ...data, price: String(data.price), original_price: data.original_price ? String(data.original_price) : '' });
        },
        onError: (err: any) => toast.error('Error: ' + err.message),
        onSettled: () => setIsSaving(false)
      });
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      deleteCourse.mutate(id, {
        onSuccess: () => toast.success('Course deleted')
      });
    }
  };

  const tabs: { id: TabType, label: string, icon: any }[] = [
    { id: 'basic', label: 'Basic Info', icon: BookOpen },
    { id: 'curriculum', label: 'Curriculum', icon: Plus },
    { id: 'media', label: 'Media', icon: ImageIcon },
    { id: 'instructor', label: 'Instructor', icon: User },
    { id: 'pricing', label: 'Pricing', icon: DollarSign },
    { id: 'seo', label: 'SEO', icon: Globe },
    { id: 'sections', label: 'Sections Layout', icon: Plus },
    { id: 'learn_interface', label: 'Learn Interface', icon: BookOpen },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'enrollments', label: 'Students', icon: Users },
  ];

  if (isFormOpen) {
    return (
      <div className="bg-card border border-border/30 rounded-2xl flex flex-col h-[calc(100vh-120px)]">
        {/* Form Header */}
        <div className="flex items-center justify-between p-6 border-b border-border/30 shrink-0">
          <div>
            <h2 className="text-xl font-bold">{editingCourse ? 'Edit Course' : 'Create New Course'}</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {editingCourse ? 'Update course information below.' : 'Fill in the basic info first to unlock curriculum builder.'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => setIsFormOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving} className="gradient-bg border-0">
              {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              <Save className="w-4 h-4 mr-2" />
              Save Changes
            </Button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Vertical Tabs Sidebar */}
          <div className="w-48 sm:w-64 border-r border-border/30 p-4 shrink-0 overflow-y-auto hidden md:block">
            <nav className="space-y-1">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  disabled={tab.id === 'curriculum' && !editingCourse}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
                    ${activeTab === tab.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}
                    ${tab.id === 'curriculum' && !editingCourse ? 'opacity-50 cursor-not-allowed' : ''}
                  `}
                >
                  <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-primary' : ''}`} />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Form Content Area */}
          <div className="flex-1 p-6 overflow-y-auto">
            {activeTab === 'basic' && <BasicInfoTab formData={formData} setFormData={setFormData} />}
            {activeTab === 'media' && <MediaTab formData={formData} setFormData={setFormData} />}
            {activeTab === 'instructor' && <InstructorTab formData={formData} setFormData={setFormData} />}
            {activeTab === 'pricing' && <PricingTab formData={formData} setFormData={setFormData} />}
            {activeTab === 'seo' && <SeoTab formData={formData} setFormData={setFormData} />}
            { activeTab === 'sections' && <SectionsTab formData={formData} setFormData={setFormData} /> }
            { activeTab === 'learn_interface' && <LearnInterfaceTab form={{ watch: (key: string) => formData[key], getValues: (key: string) => formData[key], setValue: (key: string, value: any) => setFormData((prev: any) => ({ ...prev, [key]: value })), control: {} as any }} /> }
            { activeTab === 'settings' && <SettingsTab formData={formData} setFormData={setFormData} /> }
            {activeTab === 'curriculum' && (
              editingCourse ? (
                <CurriculumTab courseId={editingCourse} />
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  Save the course first to add curriculum.
                </div>
              )
            )}
            {activeTab === 'enrollments' && (
              editingCourse ? (
                <EnrollmentsTab courseId={editingCourse} />
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  Save the course first to manage students.
                </div>
              )
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-card p-4 rounded-xl border border-border/30">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            placeholder="Search courses..." 
            className="pl-9 bg-secondary"
          />
        </div>
        <Button onClick={() => handleOpenForm()} className="gradient-bg w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" /> Create Course
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : filteredCourses.length === 0 ? (
        <div className="text-center py-20 bg-card rounded-xl border border-border/30">
          <p className="text-muted-foreground">No courses found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredCourses.map(course => (
            <div key={course.id} className="flex gap-4 p-4 rounded-xl bg-card border border-border/30">
              <div className="w-24 h-24 rounded-lg bg-secondary overflow-hidden shrink-0">
                {course.thumbnail_url ? (
                  <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">No Image</div>
                )}
              </div>
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-foreground truncate">{course.title}</h3>
                  <p className="text-xs text-muted-foreground truncate mb-2">{course.category} • {course.course_level || 'Beginner'}</p>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="font-semibold text-primary">৳{course.price}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${course.visibility === 'published' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                      {course.visibility === 'published' ? 'Published' : 'Draft/Private'}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="outline" onClick={() => handleOpenForm(course)} className="flex-1 h-8 text-xs">
                    <Pencil className="w-3 h-3 mr-1" /> Edit
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleOpenForm(course, 'enrollments')} className="flex-1 h-8 text-xs text-primary hover:bg-primary/10 border-primary/20">
                    <Users className="w-3 h-3 mr-1" /> Enroll
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleDelete(course.id)} className="h-8 w-8 px-0 shrink-0 text-xs text-destructive hover:bg-destructive/10 border-destructive/20">
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
