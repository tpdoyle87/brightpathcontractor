import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Helmet } from "react-helmet";
import { Contractor, Category } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Loader2, MapPin, Phone, Star, Award, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

const PAGE_SIZE = 24;

const AllContractorsPage = () => {
  const [, setLocation] = useLocation();
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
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
  const { data: contractors, isLoading: contractorsLoading } = useQuery<Contractor[]>({
    queryKey: ["/api/contractors"],
  });
  
  // Get categories for display
  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  // Calculate total pages
  useEffect(() => {
    if (contractors && contractors.length > 0) {
      setTotalPages(Math.ceil(contractors.length / PAGE_SIZE));
    }
  }, [contractors]);

  // Handle page change
  const handlePageChange = (newPage: number) => {
    // Set maximum page limit to prevent timeouts on extremely high page numbers
    const safePageNumber = Math.min(newPage, 500);
    setPage(safePageNumber);
    setLocation(`/all-contractors?page=${safePageNumber}`);
    window.scrollTo(0, 0);
  };

  // Get current page of contractors - with safety limits
  const currentPageContractors = contractors 
    ? (() => {
        // Limit to reasonable numbers to avoid excessive processing
        const maxPages = Math.min(totalPages, 500);
        const safePage = Math.min(page, maxPages);
        const startIndex = (safePage - 1) * PAGE_SIZE;
        
        // Check if we're requesting a valid page range
        if (startIndex >= contractors.length) {
          // If beyond the array bounds, return the last available page
          const lastValidPage = Math.floor(contractors.length / PAGE_SIZE);
          return contractors.slice(lastValidPage * PAGE_SIZE, (lastValidPage + 1) * PAGE_SIZE);
        }
        
        return contractors.slice(startIndex, startIndex + PAGE_SIZE);
      })()
    : [];
  
  const isLoading = contractorsLoading || categoriesLoading;

  return (
    <>
      <Helmet>
        <title>All Contractors Directory | Page {page} of {totalPages} | BrightPath Contractor</title>
        <meta 
          name="description" 
          content={`Browse our complete directory of contractors - Page ${page} of ${totalPages}. Find trusted professionals for your home improvement and construction needs on BrightPath Contractor.`}
        />
        <link rel="canonical" href={`https://brightpathcontractor.com/all-contractors?page=${page}`} />
        
        {/* Pagination links for SEO - help crawlers discover all pages */}
        {page > 1 && (
          <link rel="prev" href={`https://brightpathcontractor.com/all-contractors?page=${page-1}`} />
        )}
        {page < totalPages && (
          <link rel="next" href={`https://brightpathcontractor.com/all-contractors?page=${page+1}`} />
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
                "name": "All Contractors",
                "item": "https://brightpathcontractor.com/all-contractors"
              },
              {
                "@type": "ListItem",
                "position": 3,
                "name": `Page ${page}`,
                "item": `https://brightpathcontractor.com/all-contractors?page=${page}`
              }
            ]
          })}
        </script>
      </Helmet>
      
      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />
        <main className="flex-grow py-8 md:py-16">
          <div className="container mx-auto px-4">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">All Contractors</h1>
            <p className="text-gray-600 mb-8">
              Browse our complete directory of {contractors?.length || 0} contractors. 
              Find the right professional for your project needs.
            </p>
            
            {isLoading ? (
              <div className="flex justify-center items-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {currentPageContractors.map((contractor) => {
                    const category = categories?.find(c => c.id === contractor.categoryId);
                    const slug = category ? `${category.slug}-${contractor.city?.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` : '';
                    const nameSlug = contractor.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
                    
                    return (
                      <Card 
                        key={contractor.id} 
                        id={`contractor-${contractor.id}`}
                        className="h-full flex flex-col hover:shadow-lg transition-shadow scroll-mt-16"
                      >
                        <CardContent className="p-4 flex-grow flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start mb-2">
                              <h2 className="text-lg font-semibold line-clamp-2">
                                <Link href={`/contractor/${slug}/${nameSlug}`}>
                                  <a className="hover:text-primary transition-colors">{contractor.name}</a>
                                </Link>
                              </h2>
                              {contractor.hasActiveSubscription && (
                                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 flex items-center">
                                  <Award className="h-3 w-3 mr-1" /> Featured
                                </Badge>
                              )}
                            </div>
                            
                            {category && (
                              <Badge variant="outline" className="mb-2">
                                {category.name}
                              </Badge>
                            )}
                            
                            <div className="flex items-center mb-2">
                              <Star className="h-4 w-4 text-yellow-400 fill-yellow-400 mr-1" />
                              <span className="font-medium text-sm mr-1">
                                {Number(contractor.rating) ? (Number(contractor.rating) / 10).toFixed(1) : "New"}
                              </span>
                              {contractor.reviewCount > 0 && (
                                <span className="text-sm text-gray-500">
                                  ({contractor.reviewCount} reviews)
                                </span>
                              )}
                            </div>
                            
                            {(contractor.city || contractor.state) && (
                              <div className="flex items-center text-sm text-gray-500 mb-2">
                                <MapPin className="h-4 w-4 mr-1 text-gray-400" />
                                <span>
                                  {contractor.city}
                                  {contractor.city && contractor.state && ", "}
                                  {contractor.state}
                                </span>
                              </div>
                            )}
                            
                            {contractor.phoneNumber && (
                              <div className="flex items-center text-sm">
                                <Phone className="h-4 w-4 mr-1 text-gray-400" />
                                <a href={`tel:${contractor.phoneNumber}`} className="text-primary hover:underline">
                                  {contractor.phoneNumber}
                                </a>
                              </div>
                            )}
                          </div>
                          
                          <Button asChild className="mt-4" variant="outline" size="sm">
                            <Link href={`/contractor/${slug}/${nameSlug}`}>
                              <a>View Profile</a>
                            </Link>
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  })}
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
                      <Link href="/all-contractors?page=1">
                        <a><ChevronsLeft className="h-4 w-4" /></a>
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
                        <Link href={`/all-contractors?page=${page - 1}`}>
                          <a><ChevronLeft className="h-4 w-4" /><span>Prev</span></a>
                        </Link>
                      ) : (
                        <span><ChevronLeft className="h-4 w-4" /><span>Prev</span></span>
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
                        <Link href={`/all-contractors?page=${page + 1}`}>
                          <a><span>Next</span><ChevronRight className="h-4 w-4" /></a>
                        </Link>
                      ) : (
                        <span><span>Next</span><ChevronRight className="h-4 w-4" /></span>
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
                        <Link href={`/all-contractors?page=${totalPages}`}>
                          <a><ChevronsRight className="h-4 w-4" /></a>
                        </Link>
                      ) : (
                        <span><ChevronsRight className="h-4 w-4" /></span>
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
                          href={`/all-contractors?page=${pageNum}`}
                        >
                          <a className={`px-3 py-1 border rounded text-sm ${pageNum === page ? 'bg-primary text-white' : 'hover:bg-gray-100'}`}>
                            {pageNum}
                          </a>
                        </Link>
                      ))}
                      
                      {totalPages > 20 && (
                        <span className="text-gray-500 px-2 py-1">...</span>
                      )}
                      
                      {totalPages > 20 && (
                        <Link href={`/all-contractors?page=${totalPages}`}>
                          <a className="px-3 py-1 border rounded text-sm hover:bg-gray-100">
                            {totalPages}
                          </a>
                        </Link>
                      )}
                    </div>
                  </div>
                )}
                
                <div className="mt-8 text-center">
                  <Button asChild variant="outline">
                    <Link href="/directory">
                      <a>Back to Directory</a>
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

export default AllContractorsPage;