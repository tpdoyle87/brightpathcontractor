import { Link } from "wouter";
import { Category } from "@shared/schema";
import { ChevronRight } from "lucide-react";

// Custom concrete icon SVG component for consistent styling
const ConcreteIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 512 512"
    className="h-8 w-8 text-primary"
    fill="currentColor"
  >
    {/* Concrete foundation/structure icon */}
    <path d="M32 448h448v32H32v-32zm32-352h32v288H64V96zm64-32h32v320h-32V64zm64-32h32v352h-32V32zm64-32h32v384h-32V0zm64 32h32v352h-32V32zm64 32h32v320h-32V64zm64 32h32v288h-32V96z" />
  </svg>
);

// Icons mapping for categories
const getCategoryIcon = (iconName: string) => {
  // Special case for concrete section which needs a custom icon
  if (iconName === 'concrete') {
    return <ConcreteIcon />;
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
