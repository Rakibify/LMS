import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import RelatedCourses from '@/components/RelatedCourses';
import MainLayout from '@/components/layout/MainLayout';
import SeoHead from '@/components/SeoHead';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { PlayCircle, Star, Clock, Lock, ChevronDown, CheckCircle2, FileText, Loader2, Video, CheckSquare, Download, Users, Globe, Share2, Heart, ShieldCheck, MonitorSmartphone, HelpCircle, Award, Target, Rocket, Facebook, Linkedin, Instagram, Youtube, ChevronsRight, BarChart, PlaySquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCourse, useCourseCurriculum, useCourseEnrollment, useCourseStudentCount } from '@/hooks/useCourses';
import OrderDialog from '@/components/OrderDialog';
import { useAuth } from '@/contexts/AuthContext';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/components/ui/use-toast';
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { pixel } from '@/lib/pixel';

const DEFAULT_SECTIONS_ORDER = ['description', 'outcomes', 'requirements', 'audience', 'curriculum', 'instructor', 'reviews', 'faq'];

const CourseDetail = () => {
 const { slug } = useParams<{ slug: string }>();
 const navigate = useNavigate();
 const { lang } = useLanguage();
 const { data: course, isLoading: loadingCourse } = useCourse(slug || '');
 const { data: curriculum, isLoading: loadingCurriculum } = useCourseCurriculum(course?.id || '');
 
 const [orderOpen, setOrderOpen] = useState(false);
 const [videoOpen, setVideoOpen] = useState(false);
 const [isDescExpanded, setIsDescExpanded] = useState(false);
 const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
 const { user } = useAuth();
 const { addToCart } = useCart();
 const { toast } = useToast();
 const { data: isEnrolled } = useCourseEnrollment(user?.id, course?.id);
 const { data: studentCount } = useCourseStudentCount(course?.id);

 const [timeLeft, setTimeLeft] = useState({ days: 2, hours: 14, minutes: 32, seconds: 45 });
 const [isWishlisted, setIsWishlisted] = useState(() => {
   try {
     const saved = localStorage.getItem('course_wishlist');
     if (saved) {
       const list = JSON.parse(saved);
       return slug ? list.includes(slug) : false;
     }
   } catch (e) {}
   return false;
 });

 const handleAddToCart = () => {
   if (!course) return;
   addToCart({
     id: course.id,
     name: course.title,
     price: course.price,
     originalPrice: course.original_price || course.price,
     image: course.thumbnail_url || '',
   });
   toast({
     title: lang === 'bn' ? 'কার্টে যোগ করা হয়েছে' : 'Added to Cart',
     description: `${course.title} ${lang === 'bn' ? 'আপনার কার্টে যোগ করা হয়েছে।' : 'has been added to your cart.'}`,
   });
 };

 const toggleWishlist = () => {
   setIsWishlisted(prev => {
     const newState = !prev;
     try {
       const saved = localStorage.getItem('course_wishlist');
       let list = saved ? JSON.parse(saved) : [];
       if (newState) {
         if (!list.includes(slug)) list.push(slug);
       } else {
         list = list.filter((s: string) => s !== slug);
       }
       localStorage.setItem('course_wishlist', JSON.stringify(list));
     } catch (e) {}
     
     toast({
       title: newState 
         ? (lang === 'bn' ? 'উইশলিস্টে যোগ করা হয়েছে' : 'Added to Wishlist')
         : (lang === 'bn' ? 'উইশলিস্ট থেকে সরানো হয়েছে' : 'Removed from Wishlist'),
     });
     return newState;
   });
 };

 useEffect(() => {
 const timer = setInterval(() => {
 setTimeLeft(prev => {
 if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
 if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
 if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
 if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
 return prev;
 });
 }, 1000);
 return () => clearInterval(timer);
 }, []);

 useEffect(() => {
 if (curriculum && curriculum.length > 0) {
 setExpandedModules({ [curriculum[0].id]: true });
 }
 }, [curriculum]);

 // Track ViewContent when course is loaded
 useEffect(() => {
   if (course) {
     pixel.viewContent({
       content_name: course.title,
       content_type: 'course',
       content_ids: [course.id.toString()],
       value: course.price,
       currency: 'BDT'
     });
   }
 }, [course?.id]);

 const toggleModule = (id: string) => {
 setExpandedModules(prev => ({ ...prev, [id]: !prev[id] }));
 };

 if (loadingCourse) {
 return (
 <MainLayout>
 <div className="flex items-center justify-center min-h-[60vh]">
 <Loader2 className="w-10 h-10 animate-spin text-primary" />
 </div>
 </MainLayout>
 );
 }

 if (!course) {
 return (
 <MainLayout>
 <div className="flex flex-col items-center justify-center min-h-[60vh]">
 <h1 className="text-2xl font-bold text-foreground mb-4">Course Not Found</h1>
 <Button asChild><Link to="/courses">Browse All Courses</Link></Button>
 </div>
 </MainLayout>
 );
 }

 const sectionsOrder = course.sections_order?.length > 0 ? course.sections_order : DEFAULT_SECTIONS_ORDER;
 const totalLessons = curriculum?.reduce((acc, mod) => acc + (mod.lessons?.length || 0), 0) || 0;
 
 const renderSection = (section: string) => {
 switch (section) {
 case 'description': {
 if (!course.description) return null;
 const isLongDesc = course.description.length > 500;
 return (
 <div key="description" className="mb-12">
 <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
 <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-blue-500 rounded-full"></div>
 Course Description
 </h2>
 <div className={`prose prose-sm sm:prose-base max-w-none text-muted-foreground/90 dark:prose-invert leading-relaxed transition-all duration-300 relative ${isLongDesc && !isDescExpanded ? 'max-h-[300px] overflow-hidden' : ''}`}>
 <div dangerouslySetInnerHTML={{ __html: course.description }} />
 {isLongDesc && !isDescExpanded && (
 <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent pointer-events-none" />
 )}
 </div>
 {isLongDesc && (
 <button 
 onClick={() => setIsDescExpanded(!isDescExpanded)} 
 className="mt-4 font-bold text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
 >
 {isDescExpanded ? 'See less' : 'See more'} <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isDescExpanded ? 'rotate-180' : ''}`} />
 </button>
 )}
 </div>
 );
 }
 
 case 'outcomes': {
 const validOutcomes = course.learning_outcomes?.filter((i: string) => i && i.trim() !== '') || [];
 if (validOutcomes.length === 0) return null;
 return (
 <div key="outcomes" className="mb-12">
 <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
 <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-blue-500 rounded-full"></div>
 What you'll learn
 </h2>
 <div className="bg-secondary/20 border border-border/40 p-6 sm:p-8 rounded-2xl">
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
 {validOutcomes.map((item: string, idx: number) => (
 <div key={idx} className="flex items-start gap-3">
 <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
 <span className="text-[15px] text-foreground/80 leading-relaxed">{item}</span>
 </div>
 ))}
 </div>
 </div>
 </div>
 );
 }

 case 'requirements': {
 const validReqs = course.requirements?.filter((i: string) => i && i.trim() !== '') || [];
 if (validReqs.length === 0) return null;
 return (
 <div key="requirements" className="mb-12">
 <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
 <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-blue-500 rounded-full"></div>
 Requirements
 </h2>
 <div className="bg-card border border-border/40 shadow-sm rounded-2xl overflow-hidden">
 <ul className="divide-y divide-border/20">
 {validReqs.map((item: string, idx: number) => (
 <li key={idx} className="flex items-center gap-4 p-4 sm:px-6 hover:bg-secondary/10 transition-colors text-[15px] text-foreground/80">
 <div className="w-1.5 h-1.5 rounded-full bg-foreground/40 shrink-0"></div>
 {item}
 </li>
 ))}
 </ul>
 </div>
 </div>
 );
 }

 case 'audience': {
 const validAudience = course.target_audience?.filter((i: string) => i && i.trim() !== '') || [];
 if (validAudience.length === 0) return null;
 return (
 <div key="audience" className="mb-12">
 <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
 <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-blue-500 rounded-full"></div>
 Who this course is for:
 </h2>
 <div className="flex flex-wrap gap-2.5">
 {validAudience.map((item: string, idx: number) => (
 <div key={idx} className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border/60 bg-card hover:border-primary/50 hover:bg-primary/5 transition-all text-sm font-medium text-foreground/80">
 <Users className="w-4 h-4 text-primary" />
 {item}
 </div>
 ))}
 </div>
 </div>
 );
 }

 case 'curriculum':
 return (
 <div key="curriculum" className="mb-12">
 <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
 <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
 <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-blue-500 rounded-full"></div>
 Course Curriculum
 </h2>
 <div className="text-sm font-medium text-muted-foreground flex gap-4 bg-secondary/20 px-5 py-2 rounded-full border border-border/30">
 <span>{curriculum?.length || 0} Sections</span>
 <span className="opacity-30">•</span>
 <span>{totalLessons} Lessons</span>
 {course.duration_text && (
 <>
 <span className="opacity-30">•</span>
 <span>{course.duration_text} Total length</span>
 </>
 )}
 </div>
 </div>
 
 {loadingCurriculum ? (
 <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
 ) : curriculum && curriculum.length > 0 ? (
 <div className="space-y-3">
 {curriculum.map((module) => (
 <div key={module.id} className="border border-border/40 rounded-xl overflow-hidden bg-card/50 backdrop-blur-sm transition-all hover:border-border/80">
 <button 
 onClick={() => toggleModule(module.id)}
 className="w-full flex items-center justify-between p-5 bg-secondary/20 hover:bg-secondary/40 transition-colors"
 >
 <div className="flex items-center gap-3">
 <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform duration-300 ${expandedModules[module.id] ? 'rotate-180' : ''}`} />
 <span className="font-bold text-foreground text-left text-lg">{module.title}</span>
 </div>
 <span className="text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full hidden sm:block border border-primary/20">{module.lessons?.length || 0} Lessons</span>
 </button>
 
 <AnimatePresence>
 {expandedModules[module.id] && (
 <motion.div 
 initial={{ height: 0, opacity: 0 }} 
 animate={{ height: 'auto', opacity: 1 }} 
 exit={{ height: 0, opacity: 0 }}
 transition={{ duration: 0.2 }}
 className="divide-y divide-border/20 overflow-hidden bg-card/30"
 >
 {module.lessons && module.lessons.length > 0 ? (
 module.lessons.map((lesson) => {
 const canView = isEnrolled || lesson.is_free_preview;
 const LessonWrapper = canView ? Link : 'div';
 return (
 <LessonWrapper 
 key={lesson.id} 
 to={canView ? `/learn/${course.slug}` : undefined}
 className={`p-4 flex items-center justify-between group hover:bg-secondary/30 transition-colors ${canView ? 'cursor-pointer' : ''}`}
 >
 <div className="flex items-center gap-4">
 <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${canView ? 'bg-primary/10 border-primary/20' : 'bg-secondary/50 border-border/40'}`}>
 {lesson.lesson_type === 'video' ? <Video className={`w-3.5 h-3.5 ${canView ? 'text-primary' : 'text-muted-foreground'}`} /> :
 lesson.lesson_type === 'quiz' ? <CheckSquare className={`w-3.5 h-3.5 ${canView ? 'text-primary' : 'text-muted-foreground'}`} /> :
 lesson.lesson_type === 'resource' ? <Download className={`w-3.5 h-3.5 ${canView ? 'text-primary' : 'text-muted-foreground'}`} /> :
 <FileText className={`w-3.5 h-3.5 ${canView ? 'text-primary' : 'text-muted-foreground'}`} />}
 </div>
 <span className={`text-sm ${canView ? 'text-foreground font-medium group-hover:text-primary transition-colors' : 'text-muted-foreground font-medium'}`}>
 {lesson.title}
 </span>
 </div>
 <div className="flex items-center gap-4 text-muted-foreground">
 {lesson.is_free_preview ? (
 <span className="text-[10px] font-bold bg-primary/20 text-primary px-2.5 py-1 rounded-full tracking-wider uppercase border border-primary/20">Preview</span>
 ) : isEnrolled ? (
 <CheckCircle2 className="w-4 h-4 text-green-500 hidden sm:block" />
 ) : (
 <Lock className="w-4 h-4 opacity-40" />
 )}
 {lesson.duration && <span className="text-xs w-10 text-right font-medium opacity-80">{lesson.duration}</span>}
 </div>
 </LessonWrapper>
 );
 })
 ) : (
 <div className="p-4 text-sm text-muted-foreground text-center font-medium">No lessons available yet.</div>
 )}
 </motion.div>
 )}
 </AnimatePresence>
 </div>
 ))}
 </div>
 ) : (
 <p className="text-muted-foreground italic text-sm">Curriculum is being updated.</p>
 )}
 </div>
 );

 case 'instructor':
 const instName = course.instructor?.name || course.instructor_name || 'Expert Instructor';
 const instBio = course.instructor?.bio || course.instructor_bio;
 const instDesig = course.instructor?.designation || course.profession || 'Course Instructor';
 const instPhoto = course.instructor?.photo_url;
 
 return (
 <div key="instructor" className="mb-12">
 <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
 <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-blue-500 rounded-full"></div>
 Instructor
 </h2>
 <div className="p-8 border border-border/40 rounded-3xl bg-secondary/10 flex flex-col xl:flex-row gap-8 items-start relative overflow-hidden group hover:border-primary/20 transition-colors">
 <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 transition-all group-hover:bg-primary/10"></div>
 
 <div className="flex flex-col sm:flex-row gap-6 flex-1 z-10">
 <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-secondary overflow-hidden shrink-0 ring-4 ring-primary/10 shadow-xl shadow-primary/10">
 {instPhoto ? (
 <img src={instPhoto} alt={instName} className="w-full h-full object-cover" />
 ) : (
 <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary font-bold text-3xl">
 {instName.charAt(0)}
 </div>
 )}
 </div>
 <div className="flex-1">
 <div className="flex items-center gap-2 mb-1">
 <h3 className="font-bold text-2xl text-foreground">{instName}</h3>
 <CheckCircle2 className="w-5 h-5 text-blue-500 fill-white " />
 </div>
 <p className="text-sm font-semibold text-primary mb-4">{instDesig}</p>
 
 <div className="flex gap-4 mb-5 text-sm text-muted-foreground font-medium">
 <div className="flex items-center gap-1.5 bg-secondary/30 px-3 py-1.5 rounded-full border border-border/30"><Star className="w-4 h-4 fill-yellow-400 text-yellow-400" /> {course.rating.toFixed(1)} Rating</div>
 <div className="flex items-center gap-1.5 bg-secondary/30 px-3 py-1.5 rounded-full border border-border/30"><Users className="w-4 h-4" /> {studentCount || 0} Students</div>
 </div>
 {instBio && (
 <p className="text-sm text-muted-foreground/90 leading-relaxed max-w-2xl">{instBio}</p>
 )}
 
 <div className="flex items-center gap-3 mt-6">
 <a href="#" className="w-9 h-9 rounded-full bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors border border-border/30"><Facebook className="w-4 h-4" /></a>
 <a href="#" className="w-9 h-9 rounded-full bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors border border-border/30"><Youtube className="w-4 h-4" /></a>
 <a href="#" className="w-9 h-9 rounded-full bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors border border-border/30"><Linkedin className="w-4 h-4" /></a>
 <a href="#" className="w-9 h-9 rounded-full bg-secondary/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors border border-border/30"><Instagram className="w-4 h-4" /></a>
 </div>
 </div>
 </div>
 
 <div className="flex gap-4 w-full xl:w-auto xl:flex-col justify-center shrink-0 z-10 border-t xl:border-t-0 xl:border-l border-border/30 pt-6 xl:pt-0 xl:pl-8">
 <div className="text-center xl:text-left flex-1 xl:flex-none p-4 rounded-2xl bg-secondary/20 border border-border/20">
 <div className="text-2xl font-bold text-primary mb-1">3+</div>
 <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Years Exp</div>
 </div>
 <div className="text-center xl:text-left flex-1 xl:flex-none p-4 rounded-2xl bg-secondary/20 border border-border/20">
 <div className="text-2xl font-bold text-primary mb-1">20+</div>
 <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Projects</div>
 </div>
 <div className="text-center xl:text-left flex-1 xl:flex-none p-4 rounded-2xl bg-secondary/20 border border-border/20">
 <div className="text-2xl font-bold text-primary mb-1">500+</div>
 <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Students</div>
 </div>
 </div>
 </div>
 </div>
 );

 case 'reviews':
 if (!course.reviews_enabled) return null;
 return (
 <div key="reviews" className="mb-12">
 <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
 <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-blue-500 rounded-full"></div>
 Student Feedback
 </h2>
 <div className="flex flex-col md:flex-row gap-8 p-8 border border-border/40 rounded-3xl bg-secondary/10 relative overflow-hidden">
 <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
 
 <div className="flex flex-col items-center justify-center p-8 border border-border/30 rounded-2xl bg-card/60 min-w-[240px] shadow-sm backdrop-blur-sm z-10">
 <div className="text-7xl font-extrabold text-foreground mb-3">{course.rating.toFixed(1)}</div>
 <div className="flex gap-1.5 justify-center mb-3">
 {[1, 2, 3, 4, 5].map((star) => (
 <Star key={star} className={`w-5 h-5 ${star <= Math.round(course.rating) ? 'fill-yellow-400 text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]' : 'text-muted-foreground/20 fill-muted/20'}`} />
 ))}
 </div>
 <div className="text-sm font-semibold text-primary">Course Rating</div>
 </div>
 <div className="flex-1 flex flex-col justify-center gap-3 z-10">
 {[
 { star: 5, pct: 80, count: 0 },
 { star: 4, pct: 15, count: 0 },
 { star: 3, pct: 5, count: 0 },
 { star: 2, pct: 0, count: 0 },
 { star: 1, pct: 0, count: 0 },
 ].map(item => (
 <div key={item.star} className="flex items-center gap-4 group">
 <div className="flex items-center justify-end gap-1.5 w-10 text-sm text-muted-foreground font-medium group-hover:text-foreground transition-colors">
 <span>{item.star}</span><Star className="w-3.5 h-3.5 fill-current" />
 </div>
 <div className="flex-1 h-3 bg-secondary/60 rounded-full overflow-hidden border border-border/30">
 <div className="h-full bg-gradient-to-r from-yellow-500 to-yellow-300 rounded-full" style={{ width: `${item.pct}%` }}></div>
 </div>
 <div className="w-8 text-xs text-muted-foreground font-medium text-right">({item.count})</div>
 </div>
 ))}
 
 <div className="mt-6 flex justify-end">
 <Button variant="outline" className="border-primary/40 text-primary hover:bg-primary/10 rounded-xl px-6 h-11 text-sm font-bold shadow-sm transition-all hover:shadow-primary/20">
 Write a Review
 </Button>
 </div>
 </div>
 </div>
 </div>
 );

 case 'faq':
 if (!course.faqs || course.faqs.length === 0) return null;
 return (
 <div key="faq" className="mb-12">
 <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-3">
 <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-blue-500 rounded-full"></div>
 Frequently Asked Questions
 </h2>
 <div className="space-y-3">
 {course.faqs.map((faq: any, idx: number) => (
 <div key={idx} className="border border-border/40 rounded-2xl overflow-hidden bg-card/50 transition-all hover:border-border/80">
 <div className="p-5 font-semibold text-foreground text-base border-b border-border/20 bg-secondary/20 flex items-center justify-between">
 {faq.question}
 <HelpCircle className="w-5 h-5 text-muted-foreground/50 shrink-0 ml-4" />
 </div>
 <div className="p-6 text-muted-foreground/90 text-sm leading-relaxed bg-card/30">
 {faq.answer}
 </div>
 </div>
 ))}
 </div>
 </div>
 );

 default:
 return null;
 }
 };

 const titleWords = course.title.split(' ');
 const lastTwoWords = titleWords.length >= 2 ? titleWords.slice(-2).join(' ') : '';
 const firstWords = titleWords.length >= 2 ? titleWords.slice(0, -2).join(' ') : course.title;

 const courseMetaBlock = (
  <div className="space-y-6 mt-8">
    {/* Social Proof Avatars */}
    {studentCount && studentCount > 0 ? (
      <div className="flex items-center gap-4 pt-2">
        <div className="flex -space-x-3">
          <img className="w-10 h-10 rounded-full border-2 border-background" src="https://i.pravatar.cc/100?img=1" alt="Student" />
          {studentCount > 1 && <img className="w-10 h-10 rounded-full border-2 border-background" src="https://i.pravatar.cc/100?img=2" alt="Student" />}
          {studentCount > 2 && <img className="w-10 h-10 rounded-full border-2 border-background" src="https://i.pravatar.cc/100?img=3" alt="Student" />}
          {studentCount > 3 && <img className="w-10 h-10 rounded-full border-2 border-background" src="https://i.pravatar.cc/100?img=4" alt="Student" />}
          {studentCount > 4 && (
            <div className="w-10 h-10 rounded-full border-2 border-background bg-primary flex items-center justify-center text-xs font-bold text-white shadow-sm">
              +{studentCount > 1000 ? (studentCount / 1000).toFixed(1) + 'k' : studentCount - 4}
            </div>
          )}
        </div>
        <div className="text-sm font-medium text-foreground">
          <span className="font-bold text-primary">{studentCount.toLocaleString()}</span> Student{studentCount > 1 ? 's' : ''} Enrolled
        </div>
      </div>
    ) : null}

    {/* 2x2 Statistics Grid */}
    <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-6 border-t border-border/20">
      <div className="bg-secondary/40 backdrop-blur-md border border-border/50 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 shrink-0"><Clock className="w-5 h-5" /></div>
        <div><div className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">Duration</div><div className="font-bold text-foreground text-sm">{course.duration_text || 'Self-paced'}</div></div>
      </div>
      <div className="bg-secondary/40 backdrop-blur-md border border-border/50 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500 shrink-0"><PlayCircle className="w-5 h-5" /></div>
        <div><div className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">Lessons</div><div className="font-bold text-foreground text-sm">{totalLessons} Videos</div></div>
      </div>
      <div className="bg-secondary/40 backdrop-blur-md border border-border/50 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0"><CheckCircle2 className="w-5 h-5" /></div>
        <div><div className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">Modules</div><div className="font-bold text-foreground text-sm">{curriculum?.length || 0} Modules</div></div>
      </div>
      <div className="bg-secondary/40 backdrop-blur-md border border-border/50 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center text-orange-500 shrink-0"><Award className="w-5 h-5" /></div>
        <div><div className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">Certificate</div><div className="font-bold text-foreground text-sm">{course.certificate_enabled ? 'Included' : 'None'}</div></div>
      </div>
    </div>
  </div>
);

 return (
 <MainLayout>
 <SeoHead 
 page="course" 
 title={course.seo_meta_title || `${course.title} | Courses`} 
 description={course.seo_description || course.description || undefined}
 />
 
 {/* Premium Saas Hero Section */}
 <div className="relative bg-background text-foreground pt-10 pb-16 sm:pt-16 sm:pb-24 overflow-hidden border-b border-border/50">
 <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
 <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] -translate-y-1/3 translate-x-1/3"></div>
 <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[100px] translate-y-1/3 -translate-x-1/4"></div>
 {/* Subtle grid pattern overlay */}
 <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CjxwYXRoIGQ9Ik0wIDBoNDB2NDBIMHoiIGZpbGw9Im5vbmUiLz4KPHBhdGggZD0iTTAgMGg0MHYxSDB6TTAgMHY0MGgxdi00MHoiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wMykiLz4KPC9zdmc+')] opacity-50"></div>
 </div>
 
 <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
 <div className="flex items-center text-sm text-muted-foreground mb-8 font-medium bg-secondary/50 inline-flex px-4 py-1.5 rounded-full border border-border/50 backdrop-blur-md">
 <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
 <span className="mx-2.5 text-muted-foreground/50">/</span>
 <Link to="/courses" className="hover:text-foreground transition-colors">Courses</Link>
 <span className="mx-2.5 text-muted-foreground/50">/</span>
 <span className="text-foreground/90 truncate max-w-[200px] sm:max-w-md">{course.title}</span>
 </div>

 <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
 <div className="lg:col-span-7 xl:col-span-8 space-y-7">
 {course.is_featured && (
 <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-gradient-to-r from-primary/10 to-blue-500/10 border border-primary/20 text-primary text-xs font-bold tracking-wide uppercase mb-2 shadow-sm">
 <Star className="w-3.5 h-3.5 mr-1.5 text-yellow-500 fill-yellow-500" /> Bestseller
 </div>
 )}
 
 <h1 className="text-4xl sm:text-5xl xl:text-[4rem] font-extrabold leading-[1.15] tracking-tight text-foreground">
 {firstWords} <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#a855f7] via-[#c084fc] to-[#60a5fa]">{lastTwoWords}</span>
 </h1>
 
 {course.subtitle && (
 <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl leading-relaxed font-medium">
 {course.subtitle}
 </p>
 )}
 
 <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm text-muted-foreground font-medium bg-secondary/50 inline-flex p-3 pr-6 rounded-2xl border border-border/50 backdrop-blur-sm">
 <div className="flex items-center gap-1.5 text-yellow-600 pl-2">
 <Star className="w-4 h-4 fill-current drop-shadow-sm" />
 <span className="font-bold text-foreground text-base">{course.rating.toFixed(1)}</span>
 <span className="text-muted-foreground/70 ml-0.5">({course.reviews_count} ratings)</span>
 </div>
 <div className="w-px h-5 bg-border hidden sm:block"></div>
 <div className="flex items-center gap-1.5">
 <Users className="w-4 h-4 text-muted-foreground/70" />
 <span className="text-foreground">{(studentCount || 0).toLocaleString()}</span> Students
 </div>
 <div className="w-px h-5 bg-border hidden sm:block"></div>
 {course.language && (
 <div className="flex items-center gap-1.5">
 <Globe className="w-4 h-4 text-muted-foreground/70" />
 <span className="text-foreground">{course.language}</span>
 </div>
 )}
 </div>
 
 <div className="hidden lg:block">{courseMetaBlock}</div>
 </div>
 
 {/* Hero Video Preview */}
 <div className="lg:col-span-5 xl:col-span-4 w-full aspect-video lg:aspect-[4/3] rounded-3xl overflow-hidden relative shadow-[0_20px_50px_-12px_rgba(0,0,0,0.8)] border border-white/10 group cursor-pointer" onClick={() => {
 if (course.promo_video_url) {
 setVideoOpen(true);
 } else {
 setOrderOpen(true);
 }
 }}>
 {course.thumbnail_url ? (
 <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
 ) : (
 <div className="w-full h-full bg-[#111827] flex items-center justify-center text-white/50">Course Preview</div>
 )}
 {/* Play Button Overlay */}
 <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/50 transition-all duration-300">
 <div className="relative">
 <div className="absolute inset-0 bg-primary/40 rounded-full blur-xl group-hover:bg-primary/60 transition-all duration-300 scale-150"></div>
 <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center shadow-2xl shadow-black/50 text-white transition-all duration-300 border border-white/30 relative z-10 group-hover:bg-primary group-hover:border-primary/50 group-hover:scale-110">
 <PlayCircle className="w-10 h-10 ml-1 drop-shadow-md" />
 </div>
 </div>
 </div>
 <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs font-bold text-white">
 <PlayCircle className="w-3.5 h-3.5 text-primary" /> Preview Course
 </div>
 </div>
 </div>
 </div>
 </div>
 <div className="block lg:hidden mt-8">{courseMetaBlock}</div>

 <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 pb-32 xl:pb-16">
 <div className="flex flex-col-reverse xl:flex-row gap-12 items-start relative">
 
 {/* Main Content Area (Left) */}
 <div className="flex-1 min-w-0 w-full xl:pb-20 xl:pr-6">
 {sectionsOrder.map(section => renderSection(section))}
 </div>

 {/* Sticky Purchase Card (Right) */}
 <div className="w-full xl:w-[440px] shrink-0 xl:sticky top-28 z-10 space-y-6">
 
 <div className="bg-card border border-border/50 rounded-[2rem] overflow-hidden shadow-2xl p-6 sm:p-8 relative">
 <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
 
 <div className="flex flex-col mb-8 relative z-10">
 <div className="flex items-end gap-4 mb-2">
 <span className="text-4xl sm:text-5xl font-black text-foreground tracking-tight">৳{course.price}</span>
 {course.original_price && course.price < course.original_price && (
 <span className="text-xl text-muted-foreground line-through font-semibold mb-1">৳{course.original_price}</span>
 )}
 </div>
 {course.original_price && course.price < course.original_price && (
 <div className="self-start bg-red-500/10 text-red-600 font-bold px-3 py-1 rounded-md text-xs uppercase tracking-wider border border-red-500/20">
 {Math.round(((course.original_price - course.price) / course.original_price) * 100)}% OFF
 </div>
 )}
 </div>

 <div className="space-y-4 mb-8 relative z-10">
 {isEnrolled ? (
 <Button 
 asChild 
 className="w-full bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white border-0 h-16 text-lg font-bold rounded-2xl shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:shadow-[0_0_30px_rgba(168,85,247,0.6)] transition-all"
 >
 <Link to={`/learn/${course.slug}`}>
 Go to Course
 </Link>
 </Button>
 ) : (
 <>
 <Button 
 className="w-full bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 text-white border-0 h-16 text-lg font-bold rounded-2xl shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:shadow-[0_0_30px_rgba(168,85,247,0.6)] transition-all"
 onClick={() => setOrderOpen(true)}
 >
 Enroll Now
 </Button>
 <div className="flex gap-3">
 <Button 
 variant="outline"
 className="flex-1 h-14 text-base font-semibold border-border/50 hover:bg-secondary rounded-2xl bg-card text-foreground "
 onClick={handleAddToCart}
 >
 Add to Cart
 </Button>
 <Button 
   variant="outline" 
   size="icon" 
   onClick={toggleWishlist}
   className={`h-14 w-14 rounded-2xl border-border/50 transition-colors ${isWishlisted ? 'text-red-500 bg-red-500/10 border-red-500/30' : 'hover:text-red-500 hover:bg-red-500/10 hover:border-red-500/30 bg-card text-muted-foreground'}`}
 >
 <Heart className={`w-6 h-6 ${isWishlisted ? 'fill-current' : ''}`} />
 </Button>
 </div>
 </>
 )}
 </div>

 <div className="space-y-4 relative z-10">
 <h4 className="font-bold text-foreground text-lg border-b border-border/50 pb-3">ফিচার সমূহ</h4>
 <ul className="space-y-3">
 {course.features && course.features.length > 0 ? (
 course.features.map((feature: string, idx: number) => (
 <li key={idx} className="flex items-start gap-3 text-sm text-muted-foreground font-medium">
 <ChevronsRight className="w-5 h-5 text-emerald-500 shrink-0" /> 
 <span className="mt-0.5">{feature}</span>
 </li>
 ))
 ) : (
 <>
 {course.duration_text && (
 <li className="flex items-start gap-3 text-sm text-muted-foreground font-medium">
 <ChevronsRight className="w-5 h-5 text-emerald-500 shrink-0" /> 
 <span className="mt-0.5">{course.duration_text} প্রিমিয়াম প্র্যাক্টিক্যাল ভিডিও লেসন</span>
 </li>
 )}
 <li className="flex items-start gap-3 text-sm text-muted-foreground font-medium">
 <ChevronsRight className="w-5 h-5 text-emerald-500 shrink-0" /> 
 <span className="mt-0.5">স্টেপ-বাই-স্টেপ বাংলা টিউটোরিয়াল</span>
 </li>
 <li className="flex items-start gap-3 text-sm text-muted-foreground font-medium">
 <ChevronsRight className="w-5 h-5 text-emerald-500 shrink-0" /> 
 <span className="mt-0.5">লাইফটাইম এক্সেস ও ফ্রি আপডেট</span>
 </li>
 {course.certificate_enabled && (
 <li className="flex items-start gap-3 text-sm text-muted-foreground font-medium">
 <ChevronsRight className="w-5 h-5 text-emerald-500 shrink-0" /> 
 <span className="mt-0.5">কোর্স কমপ্লিশন সার্টিফিকেট ও সাপোর্ট</span>
 </li>
 )}
 </>
 )}
 </ul>
 </div>

 <div className="mt-8 pt-8 border-t border-border/50 relative z-10">
 <h4 className="font-bold text-foreground text-lg mb-4">Course Info</h4>
 <div className="grid grid-cols-2 gap-4">
 <div className="bg-secondary/50 border border-border/50 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
 <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 mb-2">
 <BarChart className="w-5 h-5" />
 </div>
 <span className="text-[11px] text-muted-foreground uppercase tracking-widest font-bold mb-1">Level</span>
 <span className="text-sm font-bold text-foreground ">{course.skill_level || 'Beginner'}</span>
 </div>
 <div className="bg-secondary/50 border border-border/50 rounded-2xl p-4 flex flex-col items-center justify-center text-center">
 <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center text-purple-500 mb-2">
 <PlaySquare className="w-5 h-5" />
 </div>
 <span className="text-[11px] text-muted-foreground uppercase tracking-widest font-bold mb-1">Type</span>
 <span className="text-sm font-bold text-foreground ">{course.course_type || 'Pre-Recorded'}</span>
 </div>
 </div>
 </div>
 </div>

 {/* Limited Time Offer Timer */}
 <div className="bg-card border border-border/50 rounded-3xl p-6 text-center shadow-xl relative overflow-hidden">
 <div className="absolute inset-0 bg-gradient-to-b from-red-500/5 to-transparent pointer-events-none"></div>
 <div className="flex items-center justify-center gap-2 mb-3 relative z-10">
 <Clock className="w-5 h-5 text-red-500" />
 <h4 className="font-bold text-foreground text-lg">Limited Time Offer!</h4>
 </div>
 <p className="text-sm text-muted-foreground mb-5 relative z-10">অফার শেষ হতে আর...</p>
 
 <div className="flex items-center justify-center gap-3 sm:gap-4 relative z-10">
 {[
 { label: 'Day', value: timeLeft.days },
 { label: 'Hour', value: timeLeft.hours },
 { label: 'Min', value: timeLeft.minutes },
 { label: 'Sec', value: timeLeft.seconds }
 ].map((t, i) => (
 <div key={i} className="flex flex-col items-center">
 <div className="w-14 h-14 sm:w-16 sm:h-16 bg-secondary border border-border/50 rounded-2xl flex items-center justify-center text-xl sm:text-2xl font-bold text-foreground shadow-inner shadow-black/5 ">
 {t.value.toString().padStart(2, '0')}
 </div>
 <span className="text-[10px] sm:text-[11px] text-muted-foreground uppercase tracking-widest font-bold mt-2.5">{t.label}</span>
 </div>
 ))}
 </div>
 </div>



 </div>

 </div>
 </div>

 {orderOpen && (
 <OrderDialog
 open={orderOpen}
 onOpenChange={setOrderOpen}
 productName={course.title}
 price={course.price}
 originalPrice={course.original_price || course.price}
 courseId={course.id}
 />
 )}

 {videoOpen && course.promo_video_url && (
 <Dialog open={videoOpen} onOpenChange={setVideoOpen}>
 <DialogContent className="max-w-4xl p-0 overflow-hidden bg-black border-border/20 rounded-2xl">
 <div className="aspect-video w-full">
 {course.promo_video_url.includes('youtube.com') || course.promo_video_url.includes('youtu.be') ? (
 <iframe
 src={course.promo_video_url.includes('watch?v=') ? course.promo_video_url.replace('watch?v=', 'embed/').split('&')[0] : course.promo_video_url.includes('youtu.be/') ? course.promo_video_url.replace('youtu.be/', 'www.youtube.com/embed/') : course.promo_video_url}
 className="w-full h-full"
 allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
 allowFullScreen
 />
 ) : (
 <video 
 src={course.promo_video_url} 
 controls 
 autoPlay 
 className="w-full h-full object-contain bg-black"
 />
 )}
 </div>
 </DialogContent>
 </Dialog>
 )}

 {/* Mobile Sticky Bottom Enroll Bar */}
 <div className="fixed bottom-0 left-0 right-0 z-50 bg-card/90 backdrop-blur-xl border-t border-border/50 p-4 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] xl:hidden pb-safe animate-in slide-in-from-bottom-full duration-500">
 <div className="flex items-center justify-between gap-4 max-w-[1400px] mx-auto">
 <div className="flex-1 min-w-0">
 {isEnrolled ? (
 <div className="text-sm font-bold text-emerald-500 mb-0.5">Enrolled</div>
 ) : (
 <div className="text-sm text-muted-foreground font-medium mb-0.5">{course.is_free ? 'Free Course' : 'One-time payment'}</div>
 )}
 <div className="font-bold text-foreground text-lg truncate">
 {isEnrolled ? 'Continue Learning' : (course.is_free ? 'Free' : (
 <div className="flex items-center gap-2">
 <span>৳{course.discount_price || course.price}</span>
 {course.discount_price && course.price && (
 <span className="text-sm text-muted-foreground line-through font-normal">৳{course.price}</span>
 )}
 </div>
 ))}
 </div>
 </div>
 
 <Button 
 className="h-12 px-8 rounded-full shadow-lg shadow-primary/25 shrink-0 text-base font-bold"
 onClick={() => {
 if (isEnrolled) {
 navigate(`/course/${course.id}/learn`);
 } else {
 setOrderOpen(true);
 }
 }}
 >
 {isEnrolled ? 'Continue' : 'Enroll Now'}
 </Button>
 </div>
 </div>

 <RelatedCourses currentCourseId={course.id} categoryId={course.category_id} />

 </MainLayout>
 );
};

export default CourseDetail;
