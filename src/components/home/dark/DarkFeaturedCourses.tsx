import { Link } from 'react-router-dom';
import { PlayCircle } from 'lucide-react';

export default function DarkFeaturedCourses() {
  const featured = [
    {
      id: 1,
      title: 'হালাল কী আর হারাম ব্যবসা?',
      subtitle: 'ব্যবসা ও ক্যারিয়ারের সঠিক গাইডলাইন',
      image: 'https://images.unsplash.com/photo-1556761175-5973dc0f32d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      price: '৳৩৫০০',
      slug: 'halal-business'
    },
    {
      id: 2,
      title: 'সোশ্যাল মিডিয়া মার্কেটিং এ টু জেড',
      subtitle: 'জিরো থেকে হিরো হওয়ার প্র্যাকটিক্যাল গাইড',
      image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      price: '৳২৫০০',
      slug: 'social-media-marketing'
    }
  ];

  return (
    <section className="bg-[#050B14] py-12 border-b border-[#1e2a44]">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center justify-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-white relative inline-block">
            শীর্ষ জনপ্রিয় কোর্স
            <div className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-transparent"></div>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10">
          {featured.map((item) => (
            <div key={item.id} className="group relative rounded-2xl overflow-hidden border border-[#1e2a44] bg-[#0b1426] flex items-center p-4 hover:shadow-[0_0_20px_rgba(37,99,235,0.2)] transition-all">
              {/* Left Image */}
              <div className="relative w-1/3 aspect-[4/3] rounded-xl overflow-hidden shrink-0">
                <img 
                  src={item.image} 
                  alt={item.title} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <PlayCircle className="w-8 h-8 text-white/80 group-hover:text-white transition-colors" />
                </div>
              </div>
              
              {/* Right Content */}
              <div className="pl-4 flex flex-col justify-center">
                <span className="text-blue-400 text-xs font-semibold mb-1 uppercase tracking-wider">Top Selling</span>
                <h3 className="text-white font-bold text-lg leading-tight mb-2 group-hover:text-blue-400 transition-colors">
                  <Link to={`/course/${item.slug}`}>
                    {item.title}
                  </Link>
                </h3>
                <p className="text-gray-400 text-xs line-clamp-2 mb-3">
                  {item.subtitle}
                </p>
                <div className="flex items-center gap-4">
                  <span className="text-orange-400 font-bold">{item.price}</span>
                  <Link to={`/course/${item.slug}`} className="text-white text-xs bg-[#1e2a44] hover:bg-blue-500 px-3 py-1.5 rounded-full transition-colors">
                    এনরোল করুন
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
