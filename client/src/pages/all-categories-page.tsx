import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Helmet } from "react-helmet";
import { Category } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Loader2 } from "lucide-react";

// Icons mapping for categories (consistent with our other components)
const getCategoryIcon = (iconName: string) => {
  // Special case for concrete section which needs a custom icon
  if (iconName === 'concrete') {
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
  return <i className={`${iconClass} text-2xl text-primary`} style={{ zIndex: 1 }}></i>;
};

const AllCategoriesPage = () => {
  // Get all categories
  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  return (
    <>
      <Helmet>
        <title>{`All Service Categories | BrightPath Contractor`}</title>
        <meta 
          name="description" 
          content="Browse our complete list of contractor categories. Find specialized professionals for every home improvement and construction project."
        />
        <link rel="canonical" href="https://brightpathcontractor.com/all-categories" />
        
        {/* Schema.org BreadcrumbList for better navigation in search results */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              {
                "@type": "ListItem",
                "position": 1,
                "name": "Home",
                "item": "https://brightpathcontractor.com"
              },
              {
                "@type": "ListItem",
                "position": 2,
                "name": "All Categories",
                "item": "https://brightpathcontractor.com/all-categories"
              }
            ]
          })}
        </script>
      </Helmet>
      
      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />
        <main className="flex-grow py-8 md:py-16">
          <div className="container mx-auto px-4">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">All Service Categories</h1>
            <p className="text-gray-600 mb-8">
              Browse our complete directory of {categories?.length || 0} service categories. 
              Find professional contractors for any project.
            </p>
            
            {isLoading ? (
              <div className="flex justify-center items-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {categories?.map((category) => (
                  <Card key={category.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <Link href={`/category/${category.slug}`} className="group">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                            {getCategoryIcon(category.icon)}
                          </div>
                          <div>
                            <h2 className="text-lg font-semibold group-hover:text-primary transition-colors">
                              {category.name}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                              {category.count} Professionals
                            </p>
                            <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                              {`Find the best ${category.name.toLowerCase()} for your project.`}
                            </p>
                          </div>
                        </div>
                      </Link>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default AllCategoriesPage;