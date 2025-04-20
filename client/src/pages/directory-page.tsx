import { useState } from "react";
import { Helmet } from "react-helmet";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import ContractorCard from "@/components/directory/contractor-card";
import ContractorFilter from "@/components/directory/contractor-filter";
import { useQuery } from "@tanstack/react-query";
import { Contractor, Category } from "@shared/schema";
import { Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";

const DirectoryPage = () => {
  const [location] = useLocation();
  const [searchParams] = useState(() => new URLSearchParams(location.split("?")[1] || ""));
  
  const [currentPage, setCurrentPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<string>("rating");
  const pageSize = 6;

  const searchQuery = searchParams.get("q") || "";
  const searchLocation = searchParams.get("location") || "";

  const { data: contractors, isLoading: contractorsLoading } = useQuery<Contractor[]>({
    queryKey: ["/api/search", searchQuery, searchLocation],
    enabled: !!searchQuery || !!searchLocation,
  });

  const { data: allContractors, isLoading: allContractorsLoading } = useQuery<Contractor[]>({
    queryKey: ["/api/contractors"],
    enabled: !searchQuery && !searchLocation,
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const isLoading = contractorsLoading || allContractorsLoading || categoriesLoading;
  
  // Filter and sort the contractors
  const filteredContractors = (() => {
    const items = searchQuery || searchLocation ? contractors : allContractors;
    if (!items) return [];
    
    let filtered = [...items];
    
    // Apply category filter
    if (categoryFilter) {
      filtered = filtered.filter(c => c.categoryId === categoryFilter);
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
        <title>Contractor Directory - BrightPath Contractors</title>
        <meta name="description" content="Browse our comprehensive directory of qualified contractors in your area. Find contractors by category, location, and ratings." />
      </Helmet>
      
      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />
        
        <main className="flex-grow py-16">
          <section id="directory" className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div>
                <h1 className="font-heading font-bold text-3xl md:text-4xl mb-2">
                  {searchQuery || searchLocation ? "Search Results" : "Contractor Directory"}
                </h1>
                <p className="text-gray-600">
                  {searchQuery || searchLocation 
                    ? `Results for ${searchQuery ? `"${searchQuery}"` : ""} ${searchLocation ? `in ${searchLocation}` : ""}` 
                    : "Browse our comprehensive listing of qualified professionals"}
                </p>
              </div>
              
              <ContractorFilter
                categories={categories || []}
                selectedCategory={categoryFilter}
                sortBy={sortBy}
                onCategoryChange={setCategoryFilter}
                onSortChange={setSortBy}
              />
            </div>
            
            {isLoading ? (
              <div className="flex justify-center items-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : paginatedContractors.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {paginatedContractors.map((contractor) => (
                    <ContractorCard key={contractor.id} contractor={contractor} />
                  ))}
                </div>
                
                {totalPages > 1 && (
                  <div className="mt-10 flex justify-center">
                    <Pagination>
                      <PaginationContent>
                        <PaginationItem>
                          <PaginationPrevious 
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                            className={currentPage === 1 ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                          />
                        </PaginationItem>
                        
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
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
                          <PaginationNext 
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                            className={currentPage === totalPages ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
                          />
                        </PaginationItem>
                      </PaginationContent>
                    </Pagination>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16">
                <h3 className="text-2xl font-heading font-semibold mb-4">No contractors found</h3>
                <p className="text-gray-600 mb-6">
                  {searchQuery || searchLocation 
                    ? "Please try a different search term or location"
                    : "There are no contractors matching your filter criteria"}
                </p>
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
