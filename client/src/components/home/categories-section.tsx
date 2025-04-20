import { Link } from "wouter";
import { Category } from "@shared/schema";
import { ChevronRight } from "lucide-react";

// Icons mapping for categories
const getCategoryIcon = (iconName: string) => {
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
            <Link key={category.id} href={`/directory?categoryId=${category.id}`}>
              <a className="group">
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center transition-all duration-300 group-hover:border-primary group-hover:shadow-md">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    {getCategoryIcon(category.icon)}
                  </div>
                  <h3 className="font-heading font-medium text-lg">{category.name}</h3>
                  <p className="text-sm text-gray-500 mt-2">{category.count} Professionals</p>
                </div>
              </a>
            </Link>
          ))}
        </div>
        
        <div className="text-center mt-12">
          <Link href="/directory">
            <a className="inline-flex items-center space-x-2 font-heading font-medium text-primary hover:text-primary/80 transition-colors">
              <span>View all categories</span>
              <ChevronRight className="h-5 w-5" />
            </a>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CategoriesSection;
