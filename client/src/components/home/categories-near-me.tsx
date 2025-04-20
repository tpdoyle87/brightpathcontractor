import { useQuery } from "@tanstack/react-query";
import { Category } from "@shared/schema";
import { Link as WouterLink } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

const CategoriesNearMe = () => {
  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!categories || categories.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Find Contractors Near You</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Browse our specialized landing pages for each service category to find the perfect contractor for your project.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map(category => (
            <Card key={category.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <WouterLink href={`/${category.slug}-near-me`}>
                  <div className="block cursor-pointer">
                    <h3 className="text-xl font-semibold mb-2 text-primary hover:underline">
                      {category.name} Near Me
                    </h3>
                    <p className="text-gray-600">
                      Find the best {category.name.toLowerCase()} in your area with verified reviews and ratings.
                    </p>
                  </div>
                </WouterLink>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoriesNearMe;