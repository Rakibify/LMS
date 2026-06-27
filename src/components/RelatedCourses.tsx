import { Link } from 'react-router-dom';
import { useCourses } from '@/hooks/useCourses';
import { Star, ArrowRight } from 'lucide-react';

interface RelatedCoursesProps {
  currentCourseId: string;
  categoryId?: string | null;
}

const RelatedCourses = ({ currentCourseId, categoryId }: RelatedCoursesProps) => {
  const { data: allCourses, isLoading } = useCourses();

  if (isLoading || !allCourses) return null;

  // Filter out current course and try to match category if available, otherwise just show latest
  let related = allCourses.filter(c => c.id !== currentCourseId);
  
  if (categoryId) {
    const categoryMatches = related.filter(c => c.category_id === categoryId);
    if (categoryMatches.length >= 2) {
      related = categoryMatches;
    }
  }

  // Get max 4 courses
  related = related.slice(0, 4);

  if (related.length === 0) return null;

  return (
    <div className="mt-16 pt-12 border-t border-border/30">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-3">
          <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-blue-500 rounded-full"></div>
          Related Courses
        </h2>
        <Link to="/courses" className="hidden sm:flex items-center gap-2 text-primary font-semibold hover:text-primary/80 transition-colors">
          View All <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Horizontal Scroll on Mobile, Grid on Desktop */}
      <div className="flex overflow-x-auto sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-6 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 snap-x hide-scrollbar">
        {related.map((course) => (
          <Link 
            key={course.id} 
            to={`/course/${course.slug}`}
            className="flex-shrink-0 w-[280px] sm:w-auto bg-card rounded-3xl border border-border/50 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group snap-center"
          >
            <div className="relative aspect-[4/3] overflow-hidden">
              <img 
                src={course.thumbnail_url || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=600&auto=format&fit=crop'} 
                alt={course.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-3 right-3 bg-background/80 backdrop-blur-md px-2.5 py-1 rounded-lg flex items-center gap-1.5 text-xs font-bold border border-white/20 text-foreground">
                <Star className="w-3.5 h-3.5 text-yellow-500 fill-yellow-500" />
                {course.rating.toFixed(1)}
              </div>
            </div>
            
            <div className="p-5 space-y-3">
              <div className="text-xs font-bold text-primary bg-primary/10 w-fit px-2.5 py-1 rounded-full uppercase tracking-wider">
                {course.skill_level || 'Beginner'}
              </div>
              <h3 className="font-bold text-foreground line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                {course.title}
              </h3>
              
              <div className="flex items-center justify-between pt-3 border-t border-border/50">
                <div className="flex items-end gap-1.5">
                  <span className="font-bold text-lg text-foreground">৳{course.price}</span>
                  {course.original_price && course.price < course.original_price && (
                    <span className="text-xs text-muted-foreground line-through mb-0.5">৳{course.original_price}</span>
                  )}
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
      
      <div className="mt-6 flex justify-center sm:hidden">
        <Link to="/courses" className="flex items-center gap-2 text-primary font-semibold hover:text-primary/80 transition-colors px-6 py-2.5 rounded-full border border-primary/20 bg-primary/5">
          View All Courses <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default RelatedCourses;
