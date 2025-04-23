import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Helmet } from "react-helmet";
import { Contractor, Category } from "@shared/schema";
import { Loader2 } from "lucide-react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const LocationsPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [locations, setLocations] = useState<{ city: string; state: string; count: number }[]>([]);
  const [filteredLocations, setFilteredLocations] = useState<{ city: string; state: string; count: number }[]>([]);
  
  // Get all contractors and categories
  const { data: contractors, isLoading: contractorsLoading } = useQuery<Contractor[]>({
    queryKey: ["/api/contractors"],
  });
  
  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });
  
  useEffect(() => {
    if (contractors) {
      // Group contractors by city and state
      const locationMap = new Map<string, { city: string; state: string; count: number }>();
      
      contractors.forEach(contractor => {
        if (contractor.city && contractor.state) {
          const key = `${contractor.city.toLowerCase()}-${contractor.state.toLowerCase()}`;
          
          if (locationMap.has(key)) {
            // Update existing location count
            const existing = locationMap.get(key)!;
            existing.count += 1;
            locationMap.set(key, existing);
          } else {
            // Add new location
            locationMap.set(key, {
              city: contractor.city,
              state: contractor.state,
              count: 1
            });
          }
        }
      });
      
      // Convert map to array and sort by count (descending)
      const sortedLocations = Array.from(locationMap.values())
        .sort((a, b) => b.count - a.count);
      
      setLocations(sortedLocations);
      setFilteredLocations(sortedLocations);
    }
  }, [contractors]);
  
  // Filter locations based on search term
  useEffect(() => {
    if (searchTerm.trim() === "") {
      setFilteredLocations(locations);
    } else {
      const term = searchTerm.toLowerCase();
      const filtered = locations.filter(location => 
        location.city.toLowerCase().includes(term) || 
        location.state.toLowerCase().includes(term)
      );
      setFilteredLocations(filtered);
    }
  }, [searchTerm, locations]);
  
  const isLoading = contractorsLoading || categoriesLoading;
  
  // Group locations by state
  const locationsByState = filteredLocations.reduce((acc, location) => {
    if (!acc[location.state]) {
      acc[location.state] = [];
    }
    acc[location.state].push(location);
    return acc;
  }, {} as Record<string, typeof filteredLocations>);
  
  // Sort states alphabetically
  const sortedStates = Object.keys(locationsByState).sort();
  
  return (
    <>
      <Helmet>
        <title>Locations - Find Contractors Near You | BrightPath Contractor</title>
        <meta 
          name="description" 
          content="Browse local contractors by city and state. Find qualified service professionals in your area for your home improvement and repair projects." 
        />
      </Helmet>
      
      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />
        
        <main className="flex-grow py-16">
          <div className="container mx-auto px-4">
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">Find Contractors By Location</h1>
              <p className="text-gray-600 max-w-3xl">
                Browse our extensive directory of contractors organized by city and state. 
                Click on a location to see all available contractors in that area.
              </p>
            </div>
            
            <div className="mb-8">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="w-full md:w-1/2 lg:w-1/3">
                  <Input
                    placeholder="Search by city or state..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full"
                  />
                </div>
                {searchTerm && (
                  <Button 
                    variant="outline" 
                    onClick={() => setSearchTerm("")}
                    className="w-full md:w-auto"
                  >
                    Clear Search
                  </Button>
                )}
              </div>
            </div>
            
            {isLoading ? (
              <div className="flex justify-center items-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredLocations.length > 0 ? (
              <div className="space-y-10">
                {sortedStates.map(state => (
                  <div key={state} className="bg-white rounded-lg shadow-md p-6">
                    <h2 className="text-2xl font-bold mb-4">{state}</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {locationsByState[state].map(location => (
                        <div key={`${location.city}-${location.state}`} className="group">
                          <Link href={`/category-near-me/all-contractors/${location.city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${location.state.toLowerCase()}`}>
                            <a className="block p-3 rounded-md transition-colors hover:bg-gray-50 group-hover:text-primary">
                              <span className="font-medium">{location.city}</span>
                              <span className="ml-1 text-sm text-gray-500">({location.count})</span>
                            </a>
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-md p-8 text-center">
                <h3 className="text-xl font-bold mb-2">No locations found</h3>
                <p className="text-gray-600 mb-4">
                  No locations match your search criteria. Please try a different search term.
                </p>
                <Button onClick={() => setSearchTerm("")}>View All Locations</Button>
              </div>
            )}
            
            {/* Additional help section */}
            <div className="mt-12 bg-blue-50 rounded-lg p-6">
              <h2 className="text-xl font-bold mb-2">Find Contractors in Your Area</h2>
              <p className="mb-4">
                Looking for specific services in your location? Browse our city pages to find qualified professionals near you.
                Each city page contains local contractors organized by service category to help you find exactly what you need.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Link href="/directory">
                  <a className="text-primary hover:underline">
                    Browse All Contractors
                  </a>
                </Link>
                <span className="text-gray-400">•</span>
                {categories?.slice(0, 5).map((category, index) => (
                  <span key={category.id}>
                    <Link href={`/directory?category=${category.id}`}>
                      <a className="text-primary hover:underline">
                        {category.name}
                      </a>
                    </Link>
                    {index < 4 && <span className="text-gray-400 ml-2">•</span>}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </main>
        
        <Footer />
      </div>
    </>
  );
};

export default LocationsPage;