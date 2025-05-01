import { useCallback } from "react";
import { Link, useLocation } from "wouter";
import { Category } from "@shared/schema";
import { ChevronRight } from "lucide-react";

// Custom concrete sidewalk/building icon SVG component
const ConcreteIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className="text-primary w-6 h-6"
  >
    {/* Construction/concrete mixer icon */}
    <path d="M20 8h-3V6c0-1.1-.9-2-2-2H9c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v9c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2v-9c0-1.1-.9-2-2-2zM9 6h6v2H9V6zm11 13H4v-9h16v9zm-4-7c0 1.1-.9 2-2 2s-2-.9-2-2h-2c0 1.1-.9 2-2 2s-2-.9-2-2H5v4h14v-4h-1c0 1.1-.9 2-2 2s-2-.9-2-2z" />
  </svg>
);

// Icons mapping for categories
const getCategoryIcon = (iconName: string) => {
  console.log('Getting icon for:', iconName);
  // Special case for concrete section which needs a custom icon
  if (iconName === 'concrete') {
    console.log('Rendering concrete icon');
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="text-primary w-8 h-8"
      >
        <path d="M12 2L2 8v2h20V8L12 2zm-7 4h14l3 2H2l3-2zM4 12h16v8H4v-8z" />
      </svg>
    );
  }
  
  const iconClass = `fas fa-${iconName}`;
  console.log('Using FontAwesome icon:', iconClass);
  return <i className={`${iconClass} text-2xl text-primary`} style={{ zIndex: 1 }}></i>;
};

interface CategoriesSectionProps {
  categories: Category[];
}

const CategoriesSection = ({ categories }: CategoriesSectionProps) => {
  const [location, setLocation] = useLocation();
  
  const handleCategoryClick = useCallback((e: React.MouseEvent, slug: string) => {
    e.preventDefault();
    setLocation(`/category/${slug}`);
  }, [setLocation]);
  
  return (
    <section id="categories" className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-heading font-bold text-3xl md:text-4xl mb-4">Popular Service Categories</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Browse our most in-demand contractor categories to find the right professional for your project
          </p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 auto-rows-fr">
          {categories.map((category) => (
            <div 
              key={category.id} 
              onClick={(e) => handleCategoryClick(e, category.slug)}
              className="group cursor-pointer"
            >
              <div className="bg-gray-50 border border-gray-200 rounded-lg px-6 py-8 text-center transition-all duration-300 group-hover:border-primary group-hover:shadow-md h-full flex flex-col justify-between">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  {getCategoryIcon(category.icon)}
                </div>
                <div className="flex-1 flex flex-col justify-center">
                  <h3 className="font-heading font-medium text-lg line-clamp-3 min-h-[4.5rem] flex items-center justify-center">{category.name}</h3>
                  <p className="text-sm text-gray-500 mt-2">
                    {category.count >= 1000 
                      ? `${Math.round(category.count / 1000)}k` 
                      : category.count} Professionals
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="text-center mt-12">
          <div 
            onClick={(e) => {
              e.preventDefault();
              setLocation('/all-categories');
            }}
            className="inline-flex items-center space-x-2 font-heading font-medium text-primary hover:text-primary/80 transition-colors cursor-pointer"
          >
            <span>View all categories</span>
            <ChevronRight className="h-5 w-5" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default CategoriesSection;
