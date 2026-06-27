import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useCart } from '@/contexts/CartContext';
import { useAuth } from '@/contexts/AuthContext';
import { useCourseEnrollment } from '@/hooks/useCourses';
import { ShoppingCart, Eye, PlayCircle } from 'lucide-react';
import { Course } from '@/types/course';
import { stripHtml } from '@/lib/utils';
import { toast } from 'sonner';

interface Props {
  course: Course;
}

export default function CourseCardDark({ course }: Props) {
  const { lang, formatPrice } = useLanguage();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: isEnrolled } = useCourseEnrollment(user?.id, course.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      id: course.id,
      name: course.title,
      price: course.price,
      originalPrice: course.original_price || course.price,
      image: course.thumbnail_url || ''
    });
    toast.success(lang === 'bn' ? 'কার্টে যুক্ত করা হয়েছে!' : 'Added to cart!');
  };
  return (
    <div className="glass bg-card/40 dark:bg-card/20 border border-border/50 rounded-3xl p-4 flex flex-col h-full hover:shadow-glow hover:-translate-y-1 hover:border-primary/50 transition-all duration-300 group overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
      {/* Image Container */}
      <div className="relative aspect-video rounded-2xl overflow-hidden mb-5 bg-muted/50 border border-border/30">
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
        {course.thumbnail_url ? (
          <img 
            src={course.thumbnail_url} 
            alt={course.title} 
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground font-medium">
            No Image
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1">
        {/* Title */}
        <h3 className="font-bold text-foreground text-[18px] leading-tight mb-2 line-clamp-2 group-hover:text-primary transition-colors">
          {course.title}
        </h3>

        {/* Subtitle / Description */}
        <p className="text-muted-foreground text-sm line-clamp-2 mb-4 font-medium">
          {stripHtml(course.short_description) || stripHtml(course.description) || 'ক্যারিয়ার গড়তে এবং নিজেকে আরও দক্ষ করতে এখনই এনরোল করুন।'}
        </p>

        {/* Pricing */}
        <div className="flex items-center gap-2 mb-5 mt-auto">
          <span className="text-2xl font-black text-primary drop-shadow-sm">{formatPrice(course.price)}</span>
          {course.original_price && course.original_price > course.price && (
            <span className="text-sm font-semibold text-muted-foreground/60 line-through decoration-muted-foreground/40">{formatPrice(course.original_price)}</span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-stretch gap-3 mt-auto pt-4 border-t border-border/40 relative z-20">
          {isEnrolled ? (
            <Link 
              to={`/learn/${course.slug}`} 
              className="flex-1 flex items-center justify-center gap-1.5 gradient-bg hover:opacity-90 text-primary-foreground py-2.5 px-2 rounded-xl text-xs font-bold transition-all shadow-md hover:shadow-glow whitespace-nowrap"
            >
              {lang === 'bn' ? 'কোর্স শুরু করুন' : 'Start Course'} <PlayCircle className="w-3.5 h-3.5 shrink-0" />
            </Link>
          ) : (
            <>
              <button onClick={handleAddToCart} className="flex-1 flex items-center justify-center gap-1.5 glass hover:bg-secondary/80 text-foreground py-2.5 px-2 rounded-xl text-xs font-bold transition-all shadow-sm hover:shadow-md whitespace-nowrap">
                {lang === 'bn' ? 'কার্টে যোগ করুন' : 'Add to Cart'} <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
              </button>
              <Link 
                to={`/course/${course.slug}`} 
                className="flex-1 flex items-center justify-center gap-1.5 gradient-bg hover:opacity-90 text-primary-foreground py-2.5 px-2 rounded-xl text-xs font-bold transition-all shadow-md hover:shadow-glow whitespace-nowrap"
              >
                {lang === 'bn' ? 'বিস্তারিত দেখুন' : 'View Details'} <Eye className="w-3.5 h-3.5 shrink-0" />
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
