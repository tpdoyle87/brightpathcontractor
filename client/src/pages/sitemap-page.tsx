import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Category, Contractor } from "@shared/schema";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { ChevronRight } from "lucide-react";

const SitemapPage = () => {
  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: contractors, isLoading: contractorsLoading } = useQuery<Contractor[]>({
    queryKey: ["/api/contractors"],
  });

  // Extract unique states and cities
  const [locations, setLocations] = useState<{
    states: string[];
    citiesByState: Record<string, string[]>;
  }>({
    states: [],
    citiesByState: {},
  });

  useEffect(() => {
    if (contractors) {
      // Extract unique states
      const uniqueStates = Array.from(
        new Set(contractors.map((c) => c.state).filter(Boolean))
      ).sort();

      // Group cities by state
      const citiesByState: Record<string, string[]> = {};
      uniqueStates.forEach((state) => {
        if (state) {
          const citiesInState = Array.from(
            new Set(
              contractors
                .filter((c) => c.state === state && c.city)
                .map((c) => c.city)
                .filter(Boolean) as string[]
            )
          ).sort();
          citiesByState[state] = citiesInState;
        }
      });

      setLocations({
        states: uniqueStates as string[],
        citiesByState,
      });
    }
  }, [contractors]);

  // Create URL-friendly slugs
  const createSlug = (text: string) => {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  };

  const isLoading = categoriesLoading || contractorsLoading;

  return (
    <>
      <Helmet>
        <title>HTML Site Map - BrightPath Contractor Directory</title>
        <meta
          name="description"
          content="Browse our complete HTML site map to find contractors by category or location. This page provides a comprehensive navigation structure to access all contractor pages across our website."
        />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://brightpathcontractor.com/sitemap" />
        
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
                "name": "HTML Sitemap",
                "item": "https://brightpathcontractor.com/sitemap"
              }
            ]
          })}
        </script>
      </Helmet>

      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />

        <main className="flex-grow py-16">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold mb-6 text-center">HTML Site Map</h1>
            <h2 className="text-xl text-gray-800 mb-4 text-center">Complete Directory Access</h2>
            <p className="text-lg text-gray-700 mb-4 text-center max-w-3xl mx-auto">
              This HTML sitemap provides crawlable links to all contractor listings and sections of our website.
              Use this page to navigate through our comprehensive directory of contractors by category, location, or page.
            </p>
            <p className="text-gray-600 mb-12 text-center max-w-3xl mx-auto">
              <strong>Total Pages:</strong> 10,500+ | <strong>Categories:</strong> {categories?.length || 0} | 
              <strong> States:</strong> {locations.states.length} | <strong>Cities:</strong> {Object.values(locations.citiesByState).reduce((sum, cities) => sum + cities.length, 0)}
            </p>

            {isLoading ? (
              <div className="animate-pulse space-y-8">
                <div className="h-12 bg-gray-200 rounded-md w-1/3 mb-4"></div>
                <div className="h-6 bg-gray-200 rounded-md w-full mb-2"></div>
                <div className="h-6 bg-gray-200 rounded-md w-full mb-2"></div>
                <div className="h-6 bg-gray-200 rounded-md w-3/4"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                {/* Main Navigation Links */}
                <div>
                  <h2 className="text-2xl font-bold mb-6 border-b pb-2">Main Pages</h2>
                  <ul className="space-y-3">
                    <li>
                      <Link href="/">
                        <a className="flex items-center text-primary hover:underline">
                          <ChevronRight className="h-4 w-4 mr-2" />
                          Home Page
                        </a>
                      </Link>
                    </li>
                    <li>
                      <Link href="/directory">
                        <a className="flex items-center text-primary hover:underline">
                          <ChevronRight className="h-4 w-4 mr-2" />
                          Directory
                        </a>
                      </Link>
                    </li>
                    <li>
                      <Link href="/all-cities">
                        <a className="flex items-center text-primary hover:underline">
                          <ChevronRight className="h-4 w-4 mr-2" />
                          All Cities
                        </a>
                      </Link>
                    </li>
                    <li>
                      <Link href="/all-contractors">
                        <a className="flex items-center text-primary hover:underline">
                          <ChevronRight className="h-4 w-4 mr-2" />
                          All Contractors
                        </a>
                      </Link>
                    </li>
                    <li>
                      <Link href="/blog">
                        <a className="flex items-center text-primary hover:underline">
                          <ChevronRight className="h-4 w-4 mr-2" />
                          Blog
                        </a>
                      </Link>
                    </li>
                    <li>
                      <Link href="/contact">
                        <a className="flex items-center text-primary hover:underline">
                          <ChevronRight className="h-4 w-4 mr-2" />
                          Contact Us
                        </a>
                      </Link>
                    </li>
                    <li>
                      <Link href="/locations">
                        <a className="flex items-center text-primary hover:underline">
                          <ChevronRight className="h-4 w-4 mr-2" />
                          Locations
                        </a>
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Categories */}
                <div>
                  <h2 className="text-2xl font-bold mb-6 border-b pb-2">Contractor Categories</h2>
                  {categories && categories.length > 0 ? (
                    <ul className="space-y-3">
                      {categories.map((category) => (
                        <li key={category.id}>
                          <Link href={`/category/${category.slug || createSlug(category.name)}`}>
                            <a className="flex items-center text-primary hover:underline">
                              <ChevronRight className="h-4 w-4 mr-2" />
                              {category.name}
                            </a>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>No categories found.</p>
                  )}
                </div>

                {/* Top States */}
                <div>
                  <h2 className="text-2xl font-bold mb-6 border-b pb-2">Popular States</h2>
                  {locations.states && locations.states.length > 0 ? (
                    <ul className="space-y-3">
                      {locations.states.slice(0, 20).map((state) => (
                        <li key={state}>
                          <Link href={`/location/${createSlug(state)}`}>
                            <a className="flex items-center text-primary hover:underline">
                              <ChevronRight className="h-4 w-4 mr-2" />
                              {state}
                              <span className="text-gray-500 text-sm ml-2">
                                ({locations.citiesByState[state]?.length || 0} cities)
                              </span>
                            </a>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p>No locations found.</p>
                  )}
                </div>
              </div>
            )}

            {/* Top Cities Section */}
            {!isLoading && locations.states.length > 0 && (
              <div className="mt-16">
                <h2 className="text-2xl font-bold mb-6 border-b pb-2">Popular Cities by State</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {locations.states.slice(0, 9).map((state) => {
                    const cities = locations.citiesByState[state];
                    if (!cities || cities.length === 0) return null;

                    return (
                      <div key={state} className="mb-8">
                        <h3 className="text-xl font-semibold mb-4">{state}</h3>
                        <ul className="space-y-2">
                          {cities.slice(0, 7).map((city) => (
                            <li key={`${state}-${city}`}>
                              <Link
                                href={`/location/${createSlug(city)}-${createSlug(state)}`}
                              >
                                <a className="flex items-center text-primary hover:underline">
                                  <ChevronRight className="h-4 w-4 mr-1" />
                                  {city}
                                </a>
                              </Link>
                            </li>
                          ))}
                          {cities.length > 7 && (
                            <li>
                              <Link href={`/location/${createSlug(state)}`}>
                                <a className="text-sm text-gray-600 hover:underline flex items-center">
                                  <ChevronRight className="h-3 w-3 mr-1" />
                                  View all {cities.length} cities in {state}
                                </a>
                              </Link>
                            </li>
                          )}
                        </ul>
                      </div>
                    );
                  })}
                </div>
                {locations.states.length > 9 && (
                  <div className="mt-4 text-center">
                    <Link href="/all-cities">
                      <a className="text-primary font-medium hover:underline">
                        View all {locations.states.length} states and their cities →
                      </a>
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Contractor Directories by Category and Location */}
            {!isLoading && categories && categories.length > 0 && locations.states.length > 0 && (
              <div className="mt-16">
                <h2 className="text-2xl font-bold mb-6 border-b pb-2">
                  Contractor Directories by Category and Location
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {categories.slice(0, 4).map((category) => (
                    <div key={category.id} className="mb-6">
                      <h3 className="text-xl font-semibold mb-4">{category.name}</h3>
                      <ul className="space-y-2">
                        {locations.states.slice(0, 5).map((state) => (
                          <li key={`${category.id}-${state}`}>
                            <Link
                              href={`/category/${
                                category.slug || createSlug(category.name)
                              }/${createSlug(state)}`}
                            >
                              <a className="flex items-center text-primary hover:underline">
                                <ChevronRight className="h-4 w-4 mr-1" />
                                {category.name} in {state}
                              </a>
                            </Link>
                          </li>
                        ))}
                        <li>
                          <Link href={`/category/${category.slug || createSlug(category.name)}`}>
                            <a className="text-sm text-gray-600 hover:underline flex items-center">
                              <ChevronRight className="h-3 w-3 mr-1" />
                              View all {category.name} across all states
                            </a>
                          </Link>
                        </li>
                      </ul>
                    </div>
                  ))}
                </div>
                {categories.length > 4 && (
                  <div className="mt-4 text-center">
                    <Link href="/directory">
                      <a className="text-primary font-medium hover:underline">
                        Explore all categories and locations →
                      </a>
                    </Link>
                  </div>
                )}
              </div>
            )}

            {/* Paginated Directories Section - Enhanced for better crawler discovery */}
            <div className="mt-16">
              <h2 className="text-2xl font-bold mb-6 border-b pb-2">Paginated Directories</h2>
              <p className="text-gray-600 mb-6">
                These paginated listings create direct crawl paths to all contractor pages on our site.
                Each page contains unique links to contractor profiles.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {/* All Contractors Section */}
                <div>
                  <h3 className="text-xl font-semibold mb-4">All Contractors Directory</h3>
                  <p className="text-gray-600 mb-4">
                    Browse our comprehensive contractor directory with paginated navigation
                  </p>
                  
                  {/* First set of pages */}
                  <div className="mb-6">
                    <h4 className="font-medium mb-2">First Pages:</h4>
                    <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(pageNum => (
                        <li key={`contractors-page-${pageNum}`}>
                          <Link href={`/all-contractors?page=${pageNum}`}>
                            <a className="flex items-center text-primary hover:underline text-sm">
                              <ChevronRight className="h-3 w-3 mr-1 flex-shrink-0" />
                              <span className="truncate">Page {pageNum}</span>
                            </a>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  {/* Middle pages */}
                  {contractors && contractors.length > 0 && (
                    <div className="mb-6">
                      <h4 className="font-medium mb-2">Middle Pages:</h4>
                      <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {[20, 30, 40, 50, 75, 100].map(pageNum => {
                          const totalPages = Math.ceil(contractors.length / 24);
                          if (pageNum > totalPages) return null;
                          
                          return (
                            <li key={`contractors-page-${pageNum}`}>
                              <Link href={`/all-contractors?page=${pageNum}`}>
                                <a className="flex items-center text-primary hover:underline text-sm">
                                  <ChevronRight className="h-3 w-3 mr-1 flex-shrink-0" />
                                  <span className="truncate">Page {pageNum}</span>
                                </a>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                  
                  {/* Last pages */}
                  {contractors && contractors.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">Last Pages:</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {(() => {
                          const totalPages = Math.ceil(contractors.length / 24);
                          if (totalPages <= 10) return null;
                          
                          const lastPages = [];
                          const startPage = Math.max(totalPages - 4, 1);
                          
                          for (let i = startPage; i <= totalPages; i++) {
                            lastPages.push(
                              <Link key={`last-page-${i}`} href={`/all-contractors?page=${i}`}>
                                <a className="flex items-center text-primary hover:underline text-sm">
                                  <ChevronRight className="h-3 w-3 mr-1 flex-shrink-0" />
                                  <span className="truncate">Page {i}</span>
                                </a>
                              </Link>
                            );
                          }
                          
                          return lastPages;
                        })()}
                      </div>
                    </div>
                  )}
                </div>
                
                {/* All Cities Section */}
                <div>
                  <h3 className="text-xl font-semibold mb-4">All Cities Directory</h3>
                  <p className="text-gray-600 mb-4">
                    Explore our directory of cities with paginated navigation
                  </p>
                  
                  {/* Cities Pages */}
                  <div className="mb-6">
                    <h4 className="font-medium mb-2">City Directory Pages:</h4>
                    <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(pageNum => (
                        <li key={`cities-page-${pageNum}`}>
                          <Link href={`/all-cities?page=${pageNum}`}>
                            <a className="flex items-center text-primary hover:underline text-sm">
                              <ChevronRight className="h-3 w-3 mr-1 flex-shrink-0" />
                              <span className="truncate">Cities Page {pageNum}</span>
                            </a>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              
              {/* Category-State Combinations Section - Only show verified combinations */}
              {categories && categories.length > 0 && locations.states.length > 0 && (
                <div className="mt-10">
                  <h3 className="text-xl font-semibold mb-4">Popular Category-State Combinations</h3>
                  <p className="text-gray-600 mb-4">
                    Direct links to contractors by category and state
                  </p>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {/* Only use the most common category-state combinations to avoid 404s */}
                    <Link href="/category/electricians/florida">
                      <a className="flex items-center text-primary hover:underline text-sm">
                        <ChevronRight className="h-3 w-3 mr-1 flex-shrink-0" />
                        <span className="truncate">Electricians in Florida</span>
                      </a>
                    </Link>
                    <Link href="/category/plumbers/florida">
                      <a className="flex items-center text-primary hover:underline text-sm">
                        <ChevronRight className="h-3 w-3 mr-1 flex-shrink-0" />
                        <span className="truncate">Plumbers in Florida</span>
                      </a>
                    </Link>
                    <Link href="/category/general-contractors/florida">
                      <a className="flex items-center text-primary hover:underline text-sm">
                        <ChevronRight className="h-3 w-3 mr-1 flex-shrink-0" />
                        <span className="truncate">General Contractors in Florida</span>
                      </a>
                    </Link>
                    <Link href="/category/painters/florida">
                      <a className="flex items-center text-primary hover:underline text-sm">
                        <ChevronRight className="h-3 w-3 mr-1 flex-shrink-0" />
                        <span className="truncate">Painters in Florida</span>
                      </a>
                    </Link>
                    <Link href="/category/landscapers/florida">
                      <a className="flex items-center text-primary hover:underline text-sm">
                        <ChevronRight className="h-3 w-3 mr-1 flex-shrink-0" />
                        <span className="truncate">Landscapers in Florida</span>
                      </a>
                    </Link>
                    <Link href="/category/hvac/florida">
                      <a className="flex items-center text-primary hover:underline text-sm">
                        <ChevronRight className="h-3 w-3 mr-1 flex-shrink-0" />
                        <span className="truncate">HVAC in Florida</span>
                      </a>
                    </Link>
                    <Link href="/category/concrete/florida">
                      <a className="flex items-center text-primary hover:underline text-sm">
                        <ChevronRight className="h-3 w-3 mr-1 flex-shrink-0" />
                        <span className="truncate">Concrete in Florida</span>
                      </a>
                    </Link>
                    <Link href="/category/electricians/california">
                      <a className="flex items-center text-primary hover:underline text-sm">
                        <ChevronRight className="h-3 w-3 mr-1 flex-shrink-0" />
                        <span className="truncate">Electricians in California</span>
                      </a>
                    </Link>
                    <Link href="/category/plumbers/california">
                      <a className="flex items-center text-primary hover:underline text-sm">
                        <ChevronRight className="h-3 w-3 mr-1 flex-shrink-0" />
                        <span className="truncate">Plumbers in California</span>
                      </a>
                    </Link>
                    <Link href="/category/general-contractors/texas">
                      <a className="flex items-center text-primary hover:underline text-sm">
                        <ChevronRight className="h-3 w-3 mr-1 flex-shrink-0" />
                        <span className="truncate">General Contractors in Texas</span>
                      </a>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Legal and Policy Pages */}
            <div className="mt-16">
              <h2 className="text-2xl font-bold mb-6 border-b pb-2">Legal and Policy Pages</h2>
              <ul className="space-y-3">
                <li>
                  <Link href="/privacy-policy">
                    <a className="flex items-center text-primary hover:underline">
                      <ChevronRight className="h-4 w-4 mr-2" />
                      Privacy Policy
                    </a>
                  </Link>
                </li>
                <li>
                  <Link href="/terms-of-service">
                    <a className="flex items-center text-primary hover:underline">
                      <ChevronRight className="h-4 w-4 mr-2" />
                      Terms of Service
                    </a>
                  </Link>
                </li>
                <li>
                  <Link href="/cookie-policy">
                    <a className="flex items-center text-primary hover:underline">
                      <ChevronRight className="h-4 w-4 mr-2" />
                      Cookie Policy
                    </a>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default SitemapPage;