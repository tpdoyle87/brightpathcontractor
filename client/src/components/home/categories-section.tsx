import { Link } from "wouter";
import { Category } from "@shared/schema";
import { ChevronRight } from "lucide-react";

// Icons mapping for categories
const getCategoryIcon = (iconName: string) => {
  // Special case for concrete section which needs a custom icon
  if (iconName === 'concrete') {
    return (
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className="text-2xl text-primary w-6 h-6"
      >
        <path d="M2 22h20" />
        <path d="M3 10v7" />
        <path d="M6 7v10" />
        <path d="M9 4v13" />
        <path d="M12 2v15" />
        <path d="M15 4v13" />
        <path d="M18 7v10" />
        <path d="M21 10v7" />
      </svg>
    );
  }
  
  const iconClass = `fas fa-${iconName}`;
  return <i className={`${iconClass} text-2xl text-primary`}></i>;
};

interface CategoriesSectionProps {
  categories: Category[];
}

const CategoriesSection = ({ categories }: CategoriesSectionProps) => {
  return (
    <section id="categories" className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-heading font-bold text-3xl md:text-4xl mb-4">Popular Service Categories</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Browse our most in-demand contractor categories to find the right professional for your project
          </p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {categories.map((category) => (
            <Link key={category.id} href={`/${category.slug}-near-me`}>
              <div className="group cursor-pointer">
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center transition-all duration-300 group-hover:border-primary group-hover:shadow-md">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    {getCategoryIcon(category.icon)}
                  </div>
                  <h3 className="font-heading font-medium text-lg">{category.name}</h3>
                  <p className="text-sm text-gray-500 mt-2">{category.count} Professionals</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
        
        <div className="text-center mt-12">
          <Link href="/directory">
            <div className="inline-flex items-center space-x-2 font-heading font-medium text-primary hover:text-primary/80 transition-colors cursor-pointer">
              <span>View all categories</span>
              <ChevronRight className="h-5 w-5" />
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CategoriesSection;
