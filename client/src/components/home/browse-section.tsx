import { Link } from "wouter";
import { ChevronRight, MapPin, Users, Grid3X3, FileText, Map } from "lucide-react";
import { Category, Contractor } from "@shared/schema";
import { useState, useEffect } from "react";

interface BrowseSectionProps {
  categories: Category[];
  contractors: Contractor[];
}

const BrowseSection = ({ categories, contractors }: BrowseSectionProps) => {
  // Extract and organize top locations from contractors
  const [topLocations, setTopLocations] = useState<{ city: string; state: string; count: number }[]>([]);
  
  useEffect(() => {
    if (contractors && contractors.length > 0) {
      // Group contractors by location and count them
      const locationCounts: Record<string, { city: string; state: string; count: number }> = {};
      
      contractors.forEach(contractor => {
        if (contractor.city && contractor.state) {
          const key = `${contractor.city.toLowerCase()}-${contractor.state.toLowerCase()}`;
          if (!locationCounts[key]) {
            locationCounts[key] = { 
              city: contractor.city, 
              state: contractor.state, 
              count: 0 
            };
          }
          locationCounts[key].count++;
        }
      });
      
      // Convert to array and sort by count
      const sortedLocations = Object.values(locationCounts)
        .sort((a, b) => b.count - a.count)
        .slice(0, 15); // Get top 15 locations
      
      setTopLocations(sortedLocations);
    }
  }, [contractors]);

  // Create URL-friendly slugs
  const createSlug = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  };

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-heading font-bold mb-4">Browse Our Contractor Directory</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Explore our comprehensive directory of contractors by category, location, or specialty. 
            Find exactly what you need for your next project.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Browse by Category */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-5">
              <Grid3X3 className="h-6 w-6 text-primary mr-3" />
              <h3 className="text-xl font-heading font-semibold">Browse by Category</h3>
            </div>
            <ul className="space-y-3">
              {categories.slice(0, 8).map((category) => (
                <li key={category.id}>
                  <Link 
                    href={`/category/${category.slug || createSlug(category.name)}`}
                    className="flex items-center text-gray-700 hover:text-primary transition-colors group"
                  >
                    <ChevronRight className="h-4 w-4 mr-2 text-gray-400 group-hover:text-primary" />
                    <span>{category.name}</span>
                    <span className="ml-2 text-xs text-gray-500">
                      ({category.count || 0})
                    </span>
                  </Link>
                </li>
              ))}
              {categories.length > 8 && (
                <li className="pt-2">
                  <Link 
                    href="/directory"
                    className="flex items-center text-primary font-medium hover:underline"
                  >
                    <ChevronRight className="h-4 w-4 mr-1" />
                    View all {categories.length} categories
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Browse by Location */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-5">
              <MapPin className="h-6 w-6 text-primary mr-3" />
              <h3 className="text-xl font-heading font-semibold">Browse by Location</h3>
            </div>
            <ul className="space-y-3">
              {topLocations.slice(0, 8).map((location, index) => (
                <li key={index}>
                  <Link 
                    href={`/location/${createSlug(location.city)}-${createSlug(location.state)}`}
                    className="flex items-center text-gray-700 hover:text-primary transition-colors group"
                  >
                    <ChevronRight className="h-4 w-4 mr-2 text-gray-400 group-hover:text-primary" />
                    <span>{location.city}, {location.state}</span>
                    <span className="ml-2 text-xs text-gray-500">({location.count})</span>
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                <Link 
                  href="/all-cities"
                  className="flex items-center text-primary font-medium hover:underline"
                >
                  <ChevronRight className="h-4 w-4 mr-1" />
                  View all cities
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-5">
              <Map className="h-6 w-6 text-primary mr-3" />
              <h3 className="text-xl font-heading font-semibold">Site Navigation</h3>
            </div>
            <ul className="space-y-3">
              <li>
                <Link 
                  href="/all-contractors"
                  className="flex items-center text-gray-700 hover:text-primary transition-colors group"
                >
                  <ChevronRight className="h-4 w-4 mr-2 text-gray-400 group-hover:text-primary" />
                  <span>All Contractors</span>
                </Link>
              </li>
              <li>
                <Link 
                  href="/all-cities"
                  className="flex items-center text-gray-700 hover:text-primary transition-colors group"
                >
                  <ChevronRight className="h-4 w-4 mr-2 text-gray-400 group-hover:text-primary" />
                  <span>All Cities</span>
                </Link>
              </li>
              <li>
                <Link 
                  href="/directory"
                  className="flex items-center text-gray-700 hover:text-primary transition-colors group"
                >
                  <ChevronRight className="h-4 w-4 mr-2 text-gray-400 group-hover:text-primary" />
                  <span>Directory Search</span>
                </Link>
              </li>
              <li>
                <Link 
                  href="/blog"
                  className="flex items-center text-gray-700 hover:text-primary transition-colors group"
                >
                  <ChevronRight className="h-4 w-4 mr-2 text-gray-400 group-hover:text-primary" />
                  <span>Blog Articles</span>
                </Link>
              </li>
              <li>
                <Link 
                  href="/sitemap"
                  className="flex items-center text-gray-700 hover:text-primary transition-colors group"
                >
                  <ChevronRight className="h-4 w-4 mr-2 text-gray-400 group-hover:text-primary" />
                  <span>Complete Site Map</span>
                </Link>
              </li>
              <li>
                <Link 
                  href="/contact"
                  className="flex items-center text-gray-700 hover:text-primary transition-colors group"
                >
                  <ChevronRight className="h-4 w-4 mr-2 text-gray-400 group-hover:text-primary" />
                  <span>Contact Us</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Featured combinations - only use known valid combinations */}
        <div className="mt-12">
          <h3 className="text-xl font-heading font-semibold mb-5 text-center">Popular Search Options</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <Link 
              href="/category/electricians"
              className="flex items-center bg-white p-3 rounded border hover:border-primary hover:bg-gray-50 transition-colors"
            >
              <ChevronRight className="h-4 w-4 mr-2 text-primary" />
              <span className="text-sm">Find Electricians</span>
            </Link>
            <Link 
              href="/category/plumbers"
              className="flex items-center bg-white p-3 rounded border hover:border-primary hover:bg-gray-50 transition-colors"
            >
              <ChevronRight className="h-4 w-4 mr-2 text-primary" />
              <span className="text-sm">Find Plumbers</span>
            </Link>
            <Link 
              href="/category/general-contractors"
              className="flex items-center bg-white p-3 rounded border hover:border-primary hover:bg-gray-50 transition-colors"
            >
              <ChevronRight className="h-4 w-4 mr-2 text-primary" />
              <span className="text-sm">Find General Contractors</span>
            </Link>
            <Link 
              href="/location/florida"
              className="flex items-center bg-white p-3 rounded border hover:border-primary hover:bg-gray-50 transition-colors"
            >
              <ChevronRight className="h-4 w-4 mr-2 text-primary" />
              <span className="text-sm">Contractors in Florida</span>
            </Link>
            <Link 
              href="/location/california"
              className="flex items-center bg-white p-3 rounded border hover:border-primary hover:bg-gray-50 transition-colors"
            >
              <ChevronRight className="h-4 w-4 mr-2 text-primary" />
              <span className="text-sm">Contractors in California</span>
            </Link>
            <Link 
              href="/directory"
              className="flex items-center bg-white p-3 rounded border hover:border-primary hover:bg-gray-50 transition-colors"
            >
              <ChevronRight className="h-4 w-4 mr-2 text-primary" />
              <span className="text-sm">Advanced Search</span>
            </Link>
          </div>
        </div>

        {/* All-in-one link to sitemap */}
        <div className="mt-10 text-center">
          <Link
            href="/all-contractors"
            className="inline-flex items-center text-primary hover:underline font-medium"
          >
            View our complete contractor directory
            <ChevronRight className="h-4 w-4 ml-1" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default BrowseSection;