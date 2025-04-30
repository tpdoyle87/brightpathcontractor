import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Helmet } from "react-helmet";
import { Contractor } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Loader2, MapPin, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Building } from "lucide-react";

const PAGE_SIZE = 50;

const AllCitiesPage = () => {
  const [, setLocation] = useLocation();
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [cities, setCities] = useState<{ city: string; state: string; count: number }[]>([]);
  
  // Get query params from URL
  const searchParams = new URLSearchParams(window.location.search);
  const pageParam = searchParams.get('page');
  
  // Update page from URL
  useEffect(() => {
    if (pageParam) {
      setPage(parseInt(pageParam) || 1);
    }
  }, [pageParam]);

  // Get all contractors
  const { data: contractors, isLoading } = useQuery<Contractor[]>({
    queryKey: ["/api/contractors"],
  });
  
  // Extract and process city data
  useEffect(() => {
    if (contractors) {
      // Count contractors by city and state
      const cityMap = new Map<string, { city: string; state: string; count: number }>();
      
      contractors.forEach(contractor => {
        if (contractor.city && contractor.state) {
          const key = `${contractor.city.toLowerCase()}-${contractor.state.toLowerCase()}`;
          
          if (cityMap.has(key)) {
            const existing = cityMap.get(key)!;
            existing.count += 1;
            cityMap.set(key, existing);
          } else {
            cityMap.set(key, {
              city: contractor.city,
              state: contractor.state,
              count: 1
            });
          }
        }
      });
      
      // Convert to array and sort alphabetically
      const sortedCities = Array.from(cityMap.values())
        .sort((a, b) => a.city.localeCompare(b.city) || a.state.localeCompare(b.state));
      
      setCities(sortedCities);
      setTotalPages(Math.ceil(sortedCities.length / PAGE_SIZE));
    }
  }, [contractors]);

  // Handle page change
  const handlePageChange = (newPage: number) => {
    // Set maximum page limit to prevent timeouts on extremely high page numbers
    const safePageNumber = Math.min(newPage, 100);
    setPage(safePageNumber);
    setLocation(`/all-cities?page=${safePageNumber}`);
    window.scrollTo(0, 0);
  };

  // Get current page of cities - with safety limits
  const currentPageCities = (() => {
    // Limit to reasonable numbers to avoid excessive processing
    const maxPages = Math.min(totalPages, 100);
    const safePage = Math.min(page, maxPages);
    const startIndex = (safePage - 1) * PAGE_SIZE;
    
    // Check if we're requesting a valid page range
    if (startIndex >= cities.length) {
      // If beyond the array bounds, return the last available page
      const lastValidPage = Math.floor(cities.length / PAGE_SIZE);
      return cities.slice(lastValidPage * PAGE_SIZE, (lastValidPage + 1) * PAGE_SIZE);
    }
    
    return cities.slice(startIndex, startIndex + PAGE_SIZE);
  })();

  return (
    <>
      <Helmet>
        <title>{`All Cities Directory | Page ${page} of ${totalPages} | BrightPath Contractor`}</title>
        <meta 
          name="description" 
          content={`Browse our complete directory of cities with trusted contractors - Page ${page} of ${totalPages}. Find professional contractors in your area on BrightPath Contractor.`}
        />
        <link rel="canonical" href={`https://brightpathcontractor.com/all-cities?page=${page}`} />
        
        {/* Pagination links for SEO - help crawlers discover all pages */}
        {page > 1 && (
          <link rel="prev" href={`https://brightpathcontractor.com/all-cities?page=${page-1}`} />
        )}
        {page < totalPages && (
          <link rel="next" href={`https://brightpathcontractor.com/all-cities?page=${page+1}`} />
        )}
        
        {/* Schema.org BreadcrumbList */}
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
                "name": "All Cities",
                "item": "https://brightpathcontractor.com/all-cities"
              },
              {
                "@type": "ListItem",
                "position": 3,
                "name": `Page ${page}`,
                "item": `https://brightpathcontractor.com/all-cities?page=${page}`
              }
            ]
          })}
        </script>
      </Helmet>
      
      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />
        <main className="flex-grow py-8 md:py-16">
          <div className="container mx-auto px-4">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">All Cities</h1>
            <p className="text-gray-600 mb-8">
              Browse our complete directory of {cities.length} cities with contractors. 
              Find professional contractors in your area.
            </p>
            
            {isLoading ? (
              <div className="flex justify-center items-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {currentPageCities.map((cityData, index) => (
                    <Card key={`${cityData.city}-${cityData.state}-${index}`} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <Building className="h-5 w-5 text-primary mt-1" />
                          <div>
                            <h2 className="text-lg font-semibold">
                              <Link href={`/category/all-contractors/${cityData.city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${cityData.state.toLowerCase()}`} className="hover:text-primary transition-colors">
                                {cityData.city}, {cityData.state}
                              </Link>
                            </h2>
                            <div className="flex items-center text-sm text-gray-500 mt-1">
                              <MapPin className="h-4 w-4 mr-1 text-gray-400" />
                              <span>{cityData.count} contractors available</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                {/* Pagination - Navigation buttons */}
                {totalPages > 1 && (
                  <div className="flex justify-center gap-2 mt-8">
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => handlePageChange(1)}
                      disabled={page === 1}
                      aria-label="Go to first page"
                      asChild
                    >
                      <Link href="/all-cities?page=1" className="flex items-center justify-center w-full h-full">
                        <ChevronsLeft className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => handlePageChange(page - 1)}
                      disabled={page === 1}
                      className="flex items-center gap-1"
                      aria-label="Go to previous page"
                      asChild
                    >
                      {page > 1 ? (
                        <Link href={`/all-cities?page=${page - 1}`} className="flex items-center gap-1">
                          <ChevronLeft className="h-4 w-4" /><span>Prev</span>
                        </Link>
                      ) : (
                        <span className="flex items-center gap-1"><ChevronLeft className="h-4 w-4" /><span>Prev</span></span>
                      )}
                    </Button>
                    <div className="flex items-center px-4 text-sm">
                      Page {page} of {totalPages}
                    </div>
                    <Button 
                      variant="outline" 
                      onClick={() => handlePageChange(page + 1)}
                      disabled={page === totalPages}
                      className="flex items-center gap-1"
                      aria-label="Go to next page"
                      asChild
                    >
                      {page < totalPages ? (
                        <Link href={`/all-cities?page=${page + 1}`} className="flex items-center gap-1">
                          <span>Next</span><ChevronRight className="h-4 w-4" />
                        </Link>
                      ) : (
                        <span className="flex items-center gap-1"><span>Next</span><ChevronRight className="h-4 w-4" /></span>
                      )}
                    </Button>
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => handlePageChange(totalPages)}
                      disabled={page === totalPages}
                      aria-label="Go to last page"
                      asChild
                    >
                      {page < totalPages ? (
                        <Link href={`/all-cities?page=${totalPages}`} className="flex items-center justify-center w-full h-full">
                          <ChevronsRight className="h-4 w-4" />
                        </Link>
                      ) : (
                        <span className="flex items-center justify-center w-full h-full">
                          <ChevronsRight className="h-4 w-4" />
                        </span>
                      )}
                    </Button>
                  </div>
                )}
                
                {/* Static Page Links - Crawler-friendly pagination */}
                {totalPages > 1 && (
                  <div className="mt-8">
                    <h2 className="text-lg font-semibold mb-3">All Pages</h2>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {Array.from({ length: Math.min(totalPages, 20) }, (_, i) => i + 1).map((pageNum) => (
                        <Link 
                          key={pageNum} 
                          href={`/all-cities?page=${pageNum}`}
                          className={`px-3 py-1 border rounded text-sm ${pageNum === page ? 'bg-primary text-white' : 'hover:bg-gray-100'}`}
                        >
                          {pageNum}
                        </Link>
                      ))}
                      
                      {totalPages > 20 && (
                        <span className="text-gray-500 px-2 py-1">...</span>
                      )}
                      
                      {totalPages > 20 && (
                        <Link 
                          href={`/all-cities?page=${totalPages}`}
                          className="px-3 py-1 border rounded text-sm hover:bg-gray-100"
                        >
                          {totalPages}
                        </Link>
                      )}
                    </div>
                  </div>
                )}
                
                <div className="mt-8 text-center">
                  <Button asChild variant="outline">
                    <Link href="/" className="w-full h-full flex items-center justify-center">
                      Back to Home
                    </Link>
                  </Button>
                </div>
              </>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default AllCitiesPage;