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
        <title>Site Map - BrightPath Contractor Directory</title>
        <meta
          name="description"
          content="Browse our complete site map to find contractors, service categories, and locations across the country. Navigate through our extensive directory of professional contractors."
        />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />

        <main className="flex-grow py-16">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold mb-8 text-center">Site Map</h1>
            <p className="text-lg text-gray-700 mb-12 text-center max-w-3xl mx-auto">
              Navigate through our comprehensive directory of contractors and services. 
              This page provides links to all categories, locations, and important sections of our website.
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

            {/* Paginated Directories Section */}
            <div className="mt-16">
              <h2 className="text-2xl font-bold mb-6 border-b pb-2">Paginated Directories</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xl font-semibold mb-4">All Contractors</h3>
                  <p className="text-gray-600 mb-4">
                    Browse our comprehensive contractor directory with paginated navigation
                  </p>
                  <ul className="space-y-2">
                    <li>
                      <Link href="/all-contractors">
                        <a className="flex items-center text-primary hover:underline">
                          <ChevronRight className="h-4 w-4 mr-1" />
                          All Contractors - Page 1
                        </a>
                      </Link>
                    </li>
                    <li>
                      <Link href="/all-contractors?page=2">
                        <a className="flex items-center text-primary hover:underline">
                          <ChevronRight className="h-4 w-4 mr-1" />
                          All Contractors - Page 2
                        </a>
                      </Link>
                    </li>
                    <li>
                      <Link href="/all-contractors?page=3">
                        <a className="flex items-center text-primary hover:underline">
                          <ChevronRight className="h-4 w-4 mr-1" />
                          All Contractors - Page 3
                        </a>
                      </Link>
                    </li>
                    <li>
                      <span className="text-gray-500 flex items-center">
                        <ChevronRight className="h-4 w-4 mr-1" />
                        ... and more pages
                      </span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-4">All Cities</h3>
                  <p className="text-gray-600 mb-4">
                    Explore our directory of cities with paginated navigation
                  </p>
                  <ul className="space-y-2">
                    <li>
                      <Link href="/all-cities">
                        <a className="flex items-center text-primary hover:underline">
                          <ChevronRight className="h-4 w-4 mr-1" />
                          All Cities - Page 1
                        </a>
                      </Link>
                    </li>
                    <li>
                      <Link href="/all-cities?page=2">
                        <a className="flex items-center text-primary hover:underline">
                          <ChevronRight className="h-4 w-4 mr-1" />
                          All Cities - Page 2
                        </a>
                      </Link>
                    </li>
                    <li>
                      <Link href="/all-cities?page=3">
                        <a className="flex items-center text-primary hover:underline">
                          <ChevronRight className="h-4 w-4 mr-1" />
                          All Cities - Page 3
                        </a>
                      </Link>
                    </li>
                    <li>
                      <span className="text-gray-500 flex items-center">
                        <ChevronRight className="h-4 w-4 mr-1" />
                        ... and more pages
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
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