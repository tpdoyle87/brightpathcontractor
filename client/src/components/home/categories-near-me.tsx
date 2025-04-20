import { useQuery } from "@tanstack/react-query";
import { Category } from "@shared/schema";
import { ExternalLink } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

const CategoriesNearMe = () => {
  const [location, setLocation] = useLocation();
  
  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });
  
  if (isLoading || !categories || categories.length === 0) {
    return null;
  }
  
  // Sort categories by most popular (highest count)
  const sortedCategories = [...categories].sort((a, b) => b.count - a.count);
  
  // Take top 6 categories for display
  const topCategories = sortedCategories.slice(0, 6);
  
  return (
    <div className="mt-10">
      <h2 className="text-2xl md:text-3xl font-bold mb-6 text-center">
        Find Contractors Near You
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        {topCategories.map(category => {
          const displayName = category.name;
          const nearMeUrl = `/${category.slug}-near-me`;
          
          return (
            <Card key={category.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="text-xl">{displayName} Near Me</CardTitle>
                <CardDescription>
                  Top {displayName.toLowerCase()} in your area
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-500 mb-4">
                  Find reliable {displayName.toLowerCase()} services close to you. Local experts ready to help.
                </p>
                <Button 
                  variant="outline" 
                  className="w-full" 
                  onClick={() => setLocation(nearMeUrl)}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Find {displayName}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default CategoriesNearMe;