import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { Course } from '@/types/course';
import CourseCardDark from './CourseCardDark';
import { Button } from '@/components/ui/button';
import { ChevronRight } from 'lucide-react';

interface Props {
  title: string;
  courses: Course[];
  viewAllLink?: string;
  columns?: 3 | 4;
}

export default function DarkCourseGrid({ title, courses, viewAllLink, columns = 4 }: Props) {
  const { lang, formatPrice } = useLanguage();
  const gridClass = columns === 3 
    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
    : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6";

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-10 border-b border-border pb-4">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground relative tracking-tight">
            {title}
            <span className="absolute -bottom-4 left-0 w-1/3 h-1.5 gradient-bg rounded-full shadow-glow"></span>
          </h2>
          
          {viewAllLink && (
            <Link 
              to={viewAllLink}
              className="hidden sm:flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors font-medium group"
            >{lang === 'bn' ? 'সব দেখুন' : 'View All'} <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          )}
        </div>

        {courses.length === 0 ? (
          <div className="text-center py-20 bg-card border border-border rounded-2xl">
            <p className="text-muted-foreground">{lang === 'bn' ? 'কোন কোর্স পাওয়া যায়নি।' : 'No courses found.'}</p>
          </div>
        ) : (
          <div className={gridClass}>
            {courses.map(course => (
              <CourseCardDark key={course.id} course={course} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
