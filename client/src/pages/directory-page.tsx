import { useState, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { useQuery } from "@tanstack/react-query";
import { Contractor, Category } from "@shared/schema";
import { 
  Loader2, 
  Search, 
  MapPin, 
  Phone, 
  Star, 
  ExternalLink, 
  ListFilter,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft as ChevronFirst,
  ChevronsRight as ChevronLast
} from "lucide-react";
import BannerAd from "@/components/ads/BannerAd";
import { useLocation } from "wouter";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import CategoryFAQs, { categoryFaqs } from "@/components/category/category-faqs";

// Custom hook for debouncing values
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Set a timeout to update the debounced value after the specified delay
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Clean up the timeout if the value changes before the delay expires
    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const DirectoryPage = () => {
  const [location, setLocation] = useLocation();
  
  const [currentPage, setCurrentPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<string>("rating");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLocationInput, setSearchLocationInput] = useState("");
  const [searchCategoryId, setSearchCategoryId] = useState<string>("");
  const [pageSize, setPageSize] = useState<number>(25);
  const [isSearchExecuted, setIsSearchExecuted] = useState(false);
  
  // Debounce the search location to reduce frequent API calls (1/4 second delay)
  const searchLocation = useDebounce(searchLocationInput, 250);
  
  // Initialize form values from URL parameters on component mount
  useEffect(() => {
    // Get URL parameters
    const params = new URLSearchParams(window.location.search);
    const locationParam = params.get("location");
    const categoryParam = params.get("category");
    
    if (locationParam) {
      setSearchLocationInput(locationParam);
    }
    
    if (categoryParam) {
      setSearchCategoryId(categoryParam);
      setCategoryFilter(parseInt(categoryParam));
    }
    
    // If we have search parameters, mark search as ready to execute
    if (locationParam || categoryParam) {
      setIsSearchExecuted(true);
    }
  }, []);
  
  // Handle search form submission
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Update the URL with search parameters
    const params = new URLSearchParams();
    if (searchLocation) params.set("location", searchLocation);
    if (searchCategoryId && searchCategoryId !== "all") params.set("category", searchCategoryId);
    
    // Mark search as ready to execute
    setIsSearchExecuted(true);
    
    // Update the URL but don't navigate away (this would cause a refresh)
    window.history.replaceState(
      {},
      '',
      `${window.location.pathname}?${params.toString()}`
    );
  };

  // Function to build the search URL
  const buildSearchUrl = () => {
    const url = new URL("/api/search", window.location.origin);
    if (searchLocation) url.searchParams.append("location", searchLocation);
    if (searchCategoryId && searchCategoryId !== "all") url.searchParams.append("category", searchCategoryId);
    return url.toString();
  };
  
  // Determine whether to use search results or show all contractors
  const shouldShowSearchResults = isSearchExecuted && (!!searchLocation || (!!searchCategoryId && searchCategoryId !== "all"));

  const { data: contractors, isLoading: contractorsLoading } = useQuery<Contractor[]>({
    queryKey: ["/api/search", searchLocation, searchCategoryId],
    enabled: shouldShowSearchResults,
    queryFn: async () => {
      const response = await fetch(buildSearchUrl());
      if (!response.ok) throw new Error("Failed to search contractors");
      return response.json();
    }
  });

  const { data: allContractors, isLoading: allContractorsLoading } = useQuery<Contractor[]>({
    queryKey: ["/api/contractors"],
    enabled: !shouldShowSearchResults,
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const isLoading = contractorsLoading || allContractorsLoading || categoriesLoading;
  
  // Filter and sort the contractors
  const filteredContractors = (() => {
    const items = searchLocation || (searchCategoryId && searchCategoryId !== "all") ? contractors : allContractors;
    if (!items) return [];
    
    let filtered = [...items];
    
    // Only show contractors matching the selected category
    const selectedCategoryId = categoryFilter || (searchCategoryId && searchCategoryId !== "all" ? parseInt(searchCategoryId) : null);
    if (selectedCategoryId) {
      filtered = filtered.filter(c => c.categoryId === selectedCategoryId);
    } else if (!searchLocation) {
      // If no category is selected and no location search, don't show any contractors
      return [];
    }
    
    // Apply sorting
    switch (sortBy) {
      case "rating":
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case "reviews":
        filtered.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      case "name":
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }
    
    return filtered;
  })();
  
  // Pagination
  const totalPages = Math.ceil(filteredContractors.length / pageSize);
  const paginatedContractors = filteredContractors.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <>
      <Helmet>
        {/* Generate dynamic page title and description for better SEO */}
        <title>
          {searchLocation && categoryFilter 
            ? `${categories?.find((c: Category) => c.id === categoryFilter)?.name || 'Contractors'} in ${searchLocation} - Directory` 
            : searchLocation 
              ? `Contractors in ${searchLocation} - Directory`
              : categoryFilter
                ? `${categories?.find((c: Category) => c.id === categoryFilter)?.name || 'Contractors'} - Directory`
                : 'Contractor Directory - BrightPath Contractors'
          }
        </title>
        <meta name="description" content={
          searchLocation && categoryFilter 
            ? `Find reliable ${categories?.find((c: Category) => c.id === categoryFilter)?.name?.toLowerCase() || 'contractors'} in ${searchLocation}. Compare ratings, reviews, and contact information.` 
            : searchLocation 
              ? `Browse trusted contractors serving ${searchLocation}. Get detailed information, contact details, and service areas.`
              : categoryFilter
                ? `Find top-rated ${categories?.find((c: Category) => c.id === categoryFilter)?.name?.toLowerCase() || 'contractors'} for your project. Compare qualifications and specialties.`
                : "Browse our comprehensive directory of qualified contractors in your area. Find contractors by category, location, and ratings."
        } />
        
        {/* Add canonical URL - always points to the main directory page without parameters */}
        <link rel="canonical" href={`${window.location.origin}/directory`} />
        
        {/* Add noindex for search results to prevent duplication */}
        {(searchLocation || categoryFilter) && (
          <meta name="robots" content="noindex, follow" />
        )}
        
        {/* Schema.org markup for breadcrumbs */}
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
                "name": "Directory",
                "item": "https://brightpathcontractor.com/directory"
              },
              ...(categoryFilter ? [{
                "@type": "ListItem",
                "position": 3,
                "name": categories?.find((c: Category) => c.id === categoryFilter)?.name || 'Category',
                "item": `https://brightpathcontractor.com/directory?category=${categoryFilter}`
              }] : []),
              ...(searchLocation ? [{
                "@type": "ListItem",
                "position": categoryFilter ? 4 : 3,
                "name": searchLocation,
                "item": `https://brightpathcontractor.com/directory?location=${encodeURIComponent(searchLocation)}`
              }] : [])
            ]
          })}
        </script>
        
        {/* Schema.org markup for FAQs */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": (categoryFilter && categories 
              ? categoryFaqs[categories.find(c => c.id === categoryFilter)?.slug.toLowerCase() || 'default'] || categoryFaqs.default
              : categoryFaqs.default
            ).map(faq => ({
              "@type": "Question",
              "name": faq.question,
              "acceptedAnswer": {
                "@type": "Answer",
                "text": faq.answer
              }
            }))
          })}
        </script>
        
        {/* Schema.org markup for CollectionPage */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": categoryFilter 
              ? `${categories?.find(c => c.id === categoryFilter)?.name || 'Contractor'} Directory` 
              : "Contractor Directory",
            "description": categoryFilter
              ? `Browse our collection of trusted ${categories?.find(c => c.id === categoryFilter)?.name?.toLowerCase() || 'contractors'} for your project needs.`
              : "Find qualified contractors in your area. Browse by category, location, and ratings.",
            "url": "https://brightpathcontractor.com/directory",
            "isPartOf": {
              "@type": "WebSite",
              "name": "BrightPath Contractor",
              "url": "https://brightpathcontractor.com"
            },
            "provider": {
              "@type": "Organization",
              "name": "BrightPath Contractor",
              "url": "https://brightpathcontractor.com"
            },
            "audience": {
              "@type": "Audience",
              "audienceType": "Homeowners and property managers"
            },
            "about": {
              "@type": "Thing",
              "name": categoryFilter
                ? `${categories?.find(c => c.id === categoryFilter)?.name || 'Contractor'} Services`
                : "Professional Contractor Services"
            },
            "offers": {
              "@type": "Offer",
              "itemOffered": {
                "@type": "Service",
                "serviceType": categoryFilter
                  ? categories?.find(c => c.id === categoryFilter)?.name || 'Contractor Services'
                  : "Contractor Services"
              }
            }
          })}
        </script>
      </Helmet>
      
      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />
        
        <main className="flex-grow py-16">
          <section id="directory" className="container mx-auto px-4">
            <div className="mb-12">
              <div className="mb-6">
                <h1 className="font-heading font-bold text-3xl md:text-4xl mb-2">
                  {searchLocation || (searchCategoryId && searchCategoryId !== "all") ? "Search Results" : "Contractor Directory"}
                </h1>
                <p className="text-gray-600">
                  {searchLocation || (searchCategoryId && searchCategoryId !== "all")
                    ? `Results ${searchCategoryId && searchCategoryId !== "all" ? `in ${categories?.find(c => c.id === parseInt(searchCategoryId))?.name || "Selected Category"}` : ""} ${searchLocation ? `in ${searchLocation}` : ""}` 
                    : "Browse our comprehensive listing of qualified professionals"}
                </p>
              </div>
              
              {/* Search Form */}
              <form onSubmit={handleSearch} className="w-full bg-white rounded-lg shadow-md p-6 mb-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="category" className="text-sm font-medium">Service Category</label>
                    <Select 
                      value={searchCategoryId} 
                      onValueChange={setSearchCategoryId}
                    >
                      <SelectTrigger id="category">
                        <div className="flex items-center">
                          <ListFilter className="mr-2 h-4 w-4 text-gray-400" />
                          <SelectValue placeholder="Select Category" />
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        {categories?.map((category) => (
                          <SelectItem key={category.id} value={category.id.toString()}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <label htmlFor="location" className="text-sm font-medium">Location</label>
                    <div className="relative">
                      <Input 
                        id="location"
                        placeholder="City or town name" 
                        value={searchLocationInput}
                        onChange={(e) => setSearchLocationInput(e.target.value)}
                        className="pl-10"
                      />
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                    </div>
                  </div>
                </div>
                
                <div className="mt-4 flex justify-end">
                  <Button type="submit" className="bg-primary">
                    <Search className="mr-2 h-4 w-4" />
                    Search
                  </Button>
                </div>
              </form>
              

              
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <div>
                  <p className="text-gray-600 font-medium">
                    {filteredContractors.length} contractors found
                  </p>
                </div>
                
                <div>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="flex items-center">
                        <ListFilter className="mr-2 h-4 w-4" />
                        Filter & Sort
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Filter & Sort Contractors</DialogTitle>
                        <DialogDescription>
                          Refine your search results
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="filter-category">Category</Label>
                          <Select 
                            value={categoryFilter?.toString() || ""}
                            onValueChange={(value) => setCategoryFilter(value ? parseInt(value) : null)}
                          >
                            <SelectTrigger id="filter-category">
                              <SelectValue placeholder="Select Category" />
                            </SelectTrigger>
                            <SelectContent>
                              {categories?.map((category) => (
                                <SelectItem key={category.id} value={category.id.toString()}>
                                  {category.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="sort-by">Sort By</Label>
                          <Select 
                            value={sortBy}
                            onValueChange={setSortBy}
                          >
                            <SelectTrigger id="sort-by">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="rating">Rating (High to Low)</SelectItem>
                              <SelectItem value="reviews">Reviews (High to Low)</SelectItem>
                              <SelectItem value="name">Name (A-Z)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button onClick={() => {
                          const closeButton = document.querySelector('[role="dialog"]')?.querySelector('button[aria-label="Close"]') as HTMLButtonElement;
                          if (closeButton) closeButton.click();
                        }}>Apply Filters</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </div>
            
            {isLoading ? (
              <div className="flex justify-center items-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : paginatedContractors.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {paginatedContractors.map((contractor) => {
                    // Generate SEO-friendly URL: category-municipality/business-name-with-hyphens
                    const category = categories?.find(c => c.id === contractor.categoryId);
                    const categorySlug = category?.slug || 'general';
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
                              <CardDescription className="text-sm">{category?.name || 'General'}</CardDescription>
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
                
                {/* Middle banner ad before pagination */}
                <div className="mt-8 mb-8">
                  <BannerAd slot="1234567902" position="middle" />
                </div>
                
                <div className="mt-6">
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
                  
                  {totalPages > 1 && (
                    <div className="flex justify-center">
                      <Pagination>
                        <PaginationContent>
                          {/* First Page Button */}
                          <PaginationItem>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setCurrentPage(1)}
                              disabled={currentPage === 1}
                              className={currentPage === 1 ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                            >
                              <ChevronFirst className="h-4 w-4" />
                            </Button>
                          </PaginationItem>
                          
                          {/* Previous Button */}
                          <PaginationItem>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                              disabled={currentPage === 1}
                              className={currentPage === 1 ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </Button>
                          </PaginationItem>
                          
                          {/* Page Numbers - Show only 5 pages at a time */}
                          {(() => {
                            // Calculate the range of pages to show
                            let startPage = Math.max(1, currentPage - 2);
                            let endPage = Math.min(totalPages, startPage + 4);
                            
                            // Adjust startPage if endPage is at the limit
                            if (endPage === totalPages) {
                              startPage = Math.max(1, endPage - 4);
                            }
                            
                            // Create array of page numbers to display
                            const pages = [];
                            for (let i = startPage; i <= endPage; i++) {
                              pages.push(i);
                            }
                            
                            return pages.map(page => (
                              <PaginationItem key={page}>
                                <PaginationLink
                                  onClick={() => setCurrentPage(page)}
                                  isActive={page === currentPage}
                                  className="cursor-pointer"
                                >
                                  {page}
                                </PaginationLink>
                              </PaginationItem>
                            ));
                          })()}
                          
                          {/* Next Button */}
                          <PaginationItem>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                              disabled={currentPage === totalPages}
                              className={currentPage === totalPages ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                            >
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          </PaginationItem>
                          
                          {/* Last Page Button */}
                          <PaginationItem>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setCurrentPage(totalPages)}
                              disabled={currentPage === totalPages}
                              className={currentPage === totalPages ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                            >
                              <ChevronLast className="h-4 w-4" />
                            </Button>
                          </PaginationItem>
                        </PaginationContent>
                      </Pagination>
                    </div>
                  )}
                </div>
                
                {/* Banner ad for directory before pagination */}
                <div className="my-8">
                  <BannerAd slot="1234567903" position="bottom" />
                </div>
                
                {/* Display FAQs for the selected category */}
                {categoryFilter && categories ? (
                  <CategoryFAQs category={categories.find(c => c.id === categoryFilter) || null} />
                ) : (
                  <CategoryFAQs category={null} />
                )}

              </>
            ) : (
              <div className="text-center py-16">
                <h3 className="text-2xl font-heading font-semibold mb-4">No contractors found</h3>
                <p className="text-gray-600 mb-6">
                  {searchLocation 
                    ? "Please try a different location" 
                    : !searchCategoryId || searchCategoryId === "all"
                      ? "Please select a service category to view contractors"
                      : "There are no contractors in this category"}
                </p>
                
                {/* Banner ad for no results view */}
                <div className="mt-8">
                  <BannerAd slot="1234567904" position="middle" />
                </div>
              </div>
            )}
          </section>
        </main>
        
        <Footer />
      </div>
    </>
  );
};

export default DirectoryPage;
