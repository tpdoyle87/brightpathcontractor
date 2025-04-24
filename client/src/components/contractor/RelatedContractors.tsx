import { Link } from "wouter";
import { Contractor, Category } from "@shared/schema";
import { Star, Building } from "lucide-react";
import { Button } from "@/components/ui/button";

interface RelatedContractorsProps {
  currentContractorId: number;
  categoryId: number;
  city: string;
  state: string;
  allContractors: Contractor[];
  categories: Category[];
}

export const RelatedContractors = ({
  currentContractorId,
  categoryId,
  city,
  state,
  allContractors,
  categories,
}: RelatedContractorsProps) => {
  // Find category info
  const category = categories.find(c => c.id === categoryId);
  
  // Find related contractors by category and location
  const sameCategoryContractors = allContractors
    .filter(c => 
      c.id !== currentContractorId && // Exclude current contractor
      c.categoryId === categoryId // Same category
    )
    .slice(0, 10); // Limit to 10 results
  
  // Find related contractors by location (same city)
  const sameLocationContractors = allContractors
    .filter(c => 
      c.id !== currentContractorId && // Exclude current contractor
      c.city === city && // Same city
      c.state === state && // Same state
      c.categoryId !== categoryId // Different category (we already show same category above)
    )
    .slice(0, 10); // Limit to 10 results
  
  // Group related contractors by category
  const otherCategoriesInCity = Array.from(
    new Set(
      sameLocationContractors.map(c => c.categoryId)
    )
  ).map(catId => ({
    category: categories.find(c => c.id === catId),
    contractors: sameLocationContractors.filter(c => c.categoryId === catId).slice(0, 3)
  })).filter(group => group.category); // Only include groups with valid categories
  
  // Helper function to create SEO-friendly URL slugs
  const createContractorUrl = (contractor: Contractor) => {
    const contractorCategory = categories.find(c => c.id === contractor.categoryId);
    const categorySlug = contractorCategory?.slug || 'general-contractors';
    const citySlug = contractor.city?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'unknown';
    const nameSlug = contractor.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    return `/contractor/${categorySlug}-${citySlug}/${nameSlug}`;
  };
  
  return (
    <div className="space-y-8">
      {/* Same Category Contractors */}
      {sameCategoryContractors.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold mb-4">
            More {category?.name || 'Contractors'} in {city}, {state}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sameCategoryContractors.slice(0, 6).map(contractor => (
              <Link 
                key={contractor.id} 
                href={createContractorUrl(contractor)}
                className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="font-medium">{contractor.name}</div>
                {contractor.rating > 0 && (
                  <div className="flex items-center mt-1">
                    <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                    <span className="ml-1 text-sm">{(contractor.rating / 10).toFixed(1)}</span>
                  </div>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
      
      {/* Other Categories in Same City */}
      {otherCategoriesInCity.length > 0 && (
        <div className="mt-8">
          <h3 className="text-xl font-semibold mb-4">
            Other Services in {city}, {state}
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {otherCategoriesInCity.slice(0, 4).map(group => group.category && (
              <div key={group.category.id} className="bg-white p-4 rounded-lg shadow-sm">
                <h4 className="font-medium text-lg mb-2 flex items-center">
                  <Building className="h-5 w-5 mr-2 text-gray-500" />
                  {group.category.name} in {city}
                </h4>
                <ul className="space-y-2 mt-3">
                  {group.contractors.slice(0, 3).map(contractor => (
                    <li key={contractor.id}>
                      <Link 
                        href={createContractorUrl(contractor)}
                        className="text-primary hover:underline flex items-center"
                      >
                        {contractor.name}
                        {contractor.rating > 0 && (
                          <span className="inline-flex items-center ml-2">
                            <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                            <span className="ml-0.5 text-xs">{(contractor.rating / 10).toFixed(1)}</span>
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 text-right">
                  <Link 
                    href={`/category/${group.category.slug || group.category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}/${city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${state.toLowerCase()}`}
                    className="text-sm text-primary hover:underline"
                  >
                    View all {group.category.name} in {city}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Browse More Link */}
      <div className="text-center mt-6">
        <Button asChild variant="outline">
          <Link href="/locations">Browse All Locations</Link>
        </Button>
      </div>
    </div>
  );
};