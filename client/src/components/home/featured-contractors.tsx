import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { Contractor } from "@shared/schema";
import { 
  ChevronLeft, 
  ChevronRight, 
  Star, 
  MapPin 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { Category } from "@shared/schema";

interface FeaturedContractorsProps {
  contractors: Contractor[];
}

const FeaturedContractors = ({ contractors }: FeaturedContractorsProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(4);
  const trackRef = useRef<HTMLDivElement>(null);

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  // Get category name from contractor.categoryId
  const getCategoryName = (categoryId: number) => {
    if (!categories) return "";
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : "General Contractor";
  };

  // Format rating for display (e.g. 49 -> 4.9)
  const formatRating = (rating: number) => {
    return (rating / 10).toFixed(1);
  };

  // Update items per view based on screen width
  useEffect(() => {
    const updateItemsPerView = () => {
      if (window.innerWidth >= 1280) { // xl
        setItemsPerView(4);
      } else if (window.innerWidth >= 1024) { // lg
        setItemsPerView(3);
      } else if (window.innerWidth >= 768) { // md
        setItemsPerView(2);
      } else {
        setItemsPerView(1);
      }
    };

    updateItemsPerView();
    window.addEventListener('resize', updateItemsPerView);
    
    return () => {
      window.removeEventListener('resize', updateItemsPerView);
    };
  }, []);

  const prevSlide = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const nextSlide = () => {
    const maxIndex = Math.max(0, contractors.length - itemsPerView);
    setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
  };

  // Update track position when currentIndex or itemsPerView changes
  useEffect(() => {
    if (trackRef.current) {
      const itemWidth = 100 / itemsPerView;
      trackRef.current.style.transform = `translateX(-${currentIndex * itemWidth}%)`;
    }
  }, [currentIndex, itemsPerView]);

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-12">
          <div>
            <h2 className="font-heading font-bold text-3xl md:text-4xl mb-2">Featured Contractors</h2>
            <p className="text-gray-600">Highly-rated professionals ready to help with your project</p>
          </div>
          <div className="mt-4 md:mt-0 flex space-x-3">
            <Button 
              variant="outline" 
              size="icon" 
              onClick={prevSlide}
              disabled={currentIndex === 0}
              className={currentIndex === 0 ? "opacity-50" : ""}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button 
              variant="outline" 
              size="icon" 
              onClick={nextSlide}
              disabled={currentIndex >= contractors.length - itemsPerView}
              className={currentIndex >= contractors.length - itemsPerView ? "opacity-50" : ""}
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </div>
        
        {contractors.length > 0 ? (
          <div className="overflow-hidden">
            <div 
              ref={trackRef} 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(0%)` }}
            >
              {contractors.map((contractor) => (
                <div 
                  key={contractor.id} 
                  className="min-w-full md:min-w-[50%] lg:min-w-[33.333%] xl:min-w-[25%] p-3"
                  style={{ minWidth: `${100 / itemsPerView}%` }}
                >
                  <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow h-full flex flex-col">
                    <div className="relative">
                      {contractor.imageUrl ? (
                        <img 
                          src={`${contractor.imageUrl}?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80`} 
                          alt={contractor.name} 
                          className="w-full h-48 object-cover"
                        />
                      ) : (
                        <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-400">No image</span>
                        </div>
                      )}
                      <div className="absolute top-4 right-4">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-yellow-500 text-white text-xs font-bold">
                          <Star className="mr-1 h-3 w-3 fill-current" />
                          {formatRating(contractor.rating)}
                        </span>
                      </div>
                    </div>
                    <div className="p-5 flex-grow flex flex-col">
                      <div className="flex items-center mb-3">
                        <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs font-medium">
                          {getCategoryName(contractor.categoryId)}
                        </span>
                        <span className="ml-2 text-xs text-gray-500 flex items-center">
                          <MapPin className="mr-1 h-3 w-3" />
                          {contractor.location}
                        </span>
                      </div>
                      <h3 className="font-heading font-semibold text-xl mb-2">{contractor.name}</h3>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-grow">{contractor.description}</p>
                      <div className="pt-4 border-t border-gray-200 flex justify-between items-center">
                        <div className="flex -space-x-2">
                          <div className="w-8 h-8 rounded-full bg-gray-300 border-2 border-white flex items-center justify-center text-xs font-medium text-gray-800">
                            {contractor.name.split(' ').map(n => n[0]).join('')}
                          </div>
                        </div>
                        <Link 
                          href={`/contractor/${contractor.id}`} 
                          className="text-primary font-medium text-sm hover:text-primary/80 transition-colors"
                          aria-label={`View ${contractor.name}'s profile`}
                        >
                          View Profile
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500">No featured contractors available.</p>
          </div>
        )}
        
        <div className="text-center mt-12">
          <Link href="/directory" className="inline-block">
            <Button>
              Browse All Contractors
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedContractors;
