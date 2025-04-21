import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { useLocation, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Search, MapPin, Phone, ExternalLink, Star } from "lucide-react";
import { Category, Contractor } from "@shared/schema";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Pagination, PaginationContent, PaginationItem, PaginationLink } from "@/components/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Custom hook for debouncing values
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}

const CategoryNearMePage = () => {
  const params = useParams<{ category: string }>();
  const [location, setLocation] = useLocation();
  const [searchLocationInput, setSearchLocationInput] = useState("");
  const [isSearchExecuted, setIsSearchExecuted] = useState(false);
  const [isSearched, setIsSearched] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(25);
  
  // Debounce the search location to reduce frequent API calls (1/4 second delay)
  const searchLocation = useDebounce(searchLocationInput, 250);
  
  // Extract the category from the URL path parameter
  // URL format: /:category-near-me
  const path = location.substring(1); // Remove leading slash
  const categorySlug = path.replace(/-near-me$/, "");
  
  // Format the display title with proper capitalization
  const pageTitle = categorySlug
    .split("-")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
  
  // Get all categories to find the matching category ID
  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });
  
  const category = categories?.find(c => c.slug === categorySlug);
  
  // Initialize form values from URL parameters on component mount
  useEffect(() => {
    // Get URL parameters
    const params = new URLSearchParams(window.location.search);
    const locationParam = params.get("location");
    
    // If there's a location param, use it and trigger search
    if (locationParam) {
      setSearchLocationInput(locationParam);
      setIsSearchExecuted(true);
    }
  }, []);
  
  // Function to build the search URL
  const buildSearchUrl = () => {
    const url = new URL("/api/search", window.location.origin);
    if (searchLocation) url.searchParams.append("location", searchLocation);
    if (category?.id) url.searchParams.append("category", category.id.toString());
    return url.toString();
  };
  
  // Determine whether to use search results based on conditions
  const shouldShowSearchResults = isSearchExecuted && !!searchLocation && !!category?.id;
  
  // Search contractors by category and location
  const { data: contractors, isLoading: contractorsLoading } = useQuery<Contractor[]>({
    queryKey: ["/api/search", searchLocation, category?.id?.toString()],
    enabled: shouldShowSearchResults,
    queryFn: async () => {
      const response = await fetch(buildSearchUrl());
      if (!response.ok) throw new Error("Failed to search contractors");
      return response.json();
    }
  });
  
  const isLoading = categoriesLoading || contractorsLoading;
  
  // Handle search form submission
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearchExecuted(true);
    
    // Update the URL but don't navigate away
    const params = new URLSearchParams();
    if (searchLocation) params.set("location", searchLocation);
    
    window.history.replaceState(
      {},
      '',
      `${window.location.pathname}?${params.toString()}`
    );
  };
  
  return (
    <>
      <Helmet>
        <title>Find Local {pageTitle} | BrightPath Contractors</title>
        <meta 
          name="description" 
          content={`Find the best ${pageTitle.toLowerCase()} near you. Search local, qualified ${pageTitle.toLowerCase()} in your area with verified reviews and contact information.`} 
        />
      </Helmet>
      
      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />
        
        <main className="flex-grow">
          <section className="pt-10 pb-16 md:py-16 bg-gradient-to-b from-primary-50 to-white">
            <div className="container mx-auto px-4">
              <div className="max-w-3xl mx-auto text-center mb-8 md:mb-12">
                <h1 className="text-3xl md:text-5xl font-bold mb-4 text-gray-900">
                  Find Local {pageTitle}
                </h1>
                <p className="text-lg md:text-xl text-gray-700 mb-8">
                  Find reliable, professional {pageTitle.toLowerCase()} in your area.
                  Enter your location to get started.
                </p>
                
                <form onSubmit={handleSearch} className="max-w-lg mx-auto">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <Input
                        placeholder="Enter your city or town"
                        value={searchLocationInput}
                        onChange={(e) => setSearchLocationInput(e.target.value)}
                        className="pl-10 h-12 text-base"
                      />
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                    </div>
                    <Button type="submit" className="h-12 px-8">
                      <Search className="mr-2 h-4 w-4" />
                      Find {pageTitle}
                    </Button>
                  </div>
                </form>
              </div>
              
              <div className="mt-12">
                {isLoading ? (
                  <div className="flex justify-center py-16">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : isSearchExecuted ? (
                  <div>
                    <h2 className="text-2xl font-semibold mb-6">
                      {contractors && contractors.length > 0 
                        ? `${contractors.length} ${pageTitle} found in ${searchLocation}`
                        : `No ${pageTitle} found in ${searchLocation}`}
                    </h2>
                    
                    {contractors && contractors.length > 0 ? (
                      <div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {contractors.slice(
                            (currentPage - 1) * pageSize,
                            currentPage * pageSize
                          ).map((contractor) => {
                            // Generate SEO-friendly URL: category-municipality/business-name-with-hyphens
                            const contractorCategory = categories?.find(c => c.id === contractor.categoryId);
                            const categorySlug = contractorCategory?.slug || 'general';
                            const citySlug = contractor.city?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'unknown';
                            const nameSlug = contractor.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                            const contractorUrl = `/contractor/${categorySlug}-${citySlug}/${nameSlug}`;
                            
                            return (
                              <Card key={contractor.id} className="h-full flex flex-col">
                                <CardHeader className="pb-4">
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <CardTitle className="text-xl">
                                        <a 
                                          href={contractorUrl} 
                                          className="text-primary hover:underline"
                                        >
                                          {contractor.name}
                                        </a>
                                      </CardTitle>
                                      <CardDescription className="text-sm">{contractorCategory?.name || 'General'}</CardDescription>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                      <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                                      <span>{(contractor.rating / 10).toFixed(1)}</span>
                                      <span className="text-gray-500 text-xs">({contractor.reviewCount})</span>
                                    </div>
                                  </div>
                                </CardHeader>
                                
                                <CardContent className="flex-grow pb-4">
                                  <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                                    {contractor.description || "No description available"}
                                  </p>
                                  
                                  <div className="flex items-start space-x-2 text-sm text-gray-600 mb-2">
                                    <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
                                    <span>{contractor.city}{contractor.state ? `, ${contractor.state}` : ''}</span>
                                  </div>
                                </CardContent>
                                
                                <CardFooter className="pt-4 border-t flex justify-between items-center">
                                  {contractor.phoneNumber ? (
                                    <Button
                                      size="sm"
                                      className="flex-1 mr-2 bg-yellow-400 text-black hover:bg-yellow-500"
                                      asChild
                                    >
                                      <a href={`tel:${contractor.phoneNumber}`} className="flex items-center justify-center">
                                        <Phone className="h-4 w-4 mr-2" />
                                        <span>Call Now</span>
                                      </a>
                                    </Button>
                                  ) : (
                                    <Button size="sm" className="flex-1 mr-2" disabled>
                                      <Phone className="h-4 w-4 mr-2" />
                                      <span>No Phone</span>
                                    </Button>
                                  )}
                                  
                                  {contractor.website ? (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="flex-1"
                                      asChild
                                    >
                                      <a 
                                        href={contractor.website.startsWith('http') ? contractor.website : `https://${contractor.website}`} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-center"
                                      >
                                        <ExternalLink className="h-4 w-4 mr-2" />
                                        <span>Website</span>
                                      </a>
                                    </Button>
                                  ) : (
                                    <Button size="sm" variant="outline" className="flex-1" disabled>
                                      <ExternalLink className="h-4 w-4 mr-2" />
                                      <span>No Website</span>
                                    </Button>
                                  )}
                                </CardFooter>
                              </Card>
                            );
                          })}
                        </div>
                        
                        {/* Pagination Controls */}
                        <div className="mt-10">
                          <div className="flex justify-center items-center mb-4">
                            <div className="flex items-center space-x-2">
                              <span className="text-sm text-gray-500">Show:</span>
                              <Select 
                                value={pageSize.toString()} 
                                onValueChange={(value) => {
                                  setPageSize(parseInt(value));
                                  setCurrentPage(1); // Reset to first page when changing page size
                                }}
                              >
                                <SelectTrigger className="h-8 w-20">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="10">10</SelectItem>
                                  <SelectItem value="25">25</SelectItem>
                                  <SelectItem value="50">50</SelectItem>
                                  <SelectItem value="100">100</SelectItem>
                                </SelectContent>
                              </Select>
                              <span className="text-sm text-gray-500">per page</span>
                            </div>
                          </div>
                          
                          {Math.ceil((contractors?.length || 0) / pageSize) > 1 && (
                            <div className="flex justify-center">
                              <Pagination>
                                <PaginationContent>
                                  <PaginationItem>
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                      disabled={currentPage === 1}
                                      className={currentPage === 1 ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                                    >
                                      Previous
                                    </Button>
                                  </PaginationItem>
                                  
                                  {Array.from({ length: Math.ceil((contractors?.length || 0) / pageSize) }, (_, i) => i + 1).map(page => (
                                    <PaginationItem key={page}>
                                      <PaginationLink
                                        onClick={() => setCurrentPage(page)}
                                        isActive={page === currentPage}
                                        className="cursor-pointer"
                                      >
                                        {page}
                                      </PaginationLink>
                                    </PaginationItem>
                                  ))}
                                  
                                  <PaginationItem>
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      onClick={() => setCurrentPage(prev => Math.min(Math.ceil((contractors?.length || 0) / pageSize), prev + 1))}
                                      disabled={currentPage === Math.ceil((contractors?.length || 0) / pageSize)}
                                      className={currentPage === Math.ceil((contractors?.length || 0) / pageSize) ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                                    >
                                      Next
                                    </Button>
                                  </PaginationItem>
                                </PaginationContent>
                              </Pagination>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                        <p className="text-gray-600 mb-4">No {pageTitle} found in this location.</p>
                        <p className="text-gray-600">Try searching another location or browse all {pageTitle}.</p>
                        <Button 
                          variant="outline" 
                          className="mt-6"
                          onClick={() => {
                            setLocation(`/directory?category=${category?.id}`);
                          }}
                        >
                          Browse All {pageTitle}
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-white rounded-lg shadow-sm">
                    <p className="text-gray-600">
                      Enter your location above to find {pageTitle.toLowerCase()} near you.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
          
          <section className="py-16 bg-white">
            <div className="container mx-auto px-4">
              <div className="max-w-3xl mx-auto">
                <h2 className="text-2xl md:text-3xl font-bold mb-6 text-center">
                  Why Choose a Professional {pageTitle}?
                </h2>
                
                <div className="prose prose-lg max-w-none">
                  <p>
                    Working with a professional {pageTitle.toLowerCase()} ensures your project is completed safely, 
                    efficiently, and to the highest standards. BrightPath Contractors connects you with qualified 
                    {pageTitle.toLowerCase()} who have the skills, experience, and proper licensing to handle your needs.
                  </p>
                  
                  <h3>Benefits of Hiring a Professional {pageTitle}</h3>
                  <ul>
                    <li><strong>Expert Knowledge:</strong> Professional {pageTitle.toLowerCase()} have specialized training and expertise.</li>
                    <li><strong>Quality Workmanship:</strong> Get the job done right the first time with professional-grade results.</li>
                    <li><strong>Safety:</strong> Professionals follow safety standards and building codes.</li>
                    <li><strong>Proper Tools:</strong> Access to specialized equipment needed for the job.</li>
                    <li><strong>Time Savings:</strong> Professionals work efficiently to complete projects on schedule.</li>
                  </ul>
                  
                  <h3>How to Choose the Right {pageTitle}</h3>
                  <p>
                    When selecting a {pageTitle.toLowerCase()} for your project, consider these factors:
                  </p>
                  <ul>
                    <li>Verify proper licensing and insurance</li>
                    <li>Check ratings and reviews from previous customers</li>
                    <li>Ask for references and examples of past work</li>
                    <li>Get detailed quotes and compare services offered</li>
                    <li>Ensure they have experience with your specific type of project</li>
                  </ul>
                  
                  <p>
                    BrightPath Contractors helps you find verified {pageTitle.toLowerCase()} in your area, 
                    making it easy to connect with the right professional for your specific needs.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </main>
        
        <Footer />
      </div>
    </>
  );
};

export default CategoryNearMePage;