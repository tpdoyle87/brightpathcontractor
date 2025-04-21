import { Link } from "wouter";
import { Contractor } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { Category } from "@shared/schema";
import { Star, MapPin, CheckCircle } from "lucide-react";

interface ContractorCardProps {
  contractor: Contractor;
}

const ContractorCard = ({ contractor }: ContractorCardProps) => {
  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  // Get category name from contractor.categoryId
  const categoryName = categories
    ? categories.find(c => c.id === contractor.categoryId)?.name || "General Contractor"
    : "General Contractor";

  // Format rating for display (e.g. 49 -> 4.9)
  const formattedRating = (contractor.rating / 10).toFixed(1);

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="relative">
        {contractor.imageUrl ? (
          <img 
            src={`${contractor.imageUrl}?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=300&q=80`} 
            alt={contractor.name} 
            className="w-full h-48 object-cover"
          />
        ) : (
          <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
            <span className="text-gray-400">No image available</span>
          </div>
        )}
        <div className="absolute top-4 right-4">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-yellow-500 text-white text-xs font-bold">
            <Star className="mr-1 h-3 w-3 fill-current" />
            {formattedRating}
          </span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-4 py-3">
          <h3 className="font-heading font-semibold text-lg text-white">{contractor.name}</h3>
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center mb-3">
          <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs font-medium">
            {categoryName}
          </span>
          <span className="ml-2 text-xs text-gray-500 flex items-center">
            <MapPin className="mr-1 h-3 w-3" />
            {contractor.location}
          </span>
        </div>
        <p className="text-gray-600 text-sm mb-4">{contractor.description}</p>
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <span className="text-xs text-gray-500">{contractor.reviewCount} reviews</span>
            <span className="mx-2 text-gray-300">•</span>
            {contractor.isVerified && (
              <span className="text-xs text-green-600 font-medium flex items-center">
                <CheckCircle className="mr-1 h-3 w-3" aria-hidden="true" />
                Verified
              </span>
            )}
          </div>
          <Link 
            href={`/contractor/${contractor.id}`}
            className="text-primary font-medium text-sm hover:text-primary/80 transition-colors"
            aria-label={`View details for ${contractor.name}`}
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ContractorCard;
