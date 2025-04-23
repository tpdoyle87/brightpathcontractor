import React, { useEffect } from "react";
import { useLocation, useRoute, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, ExternalLink } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Loader2 } from "lucide-react";
import type { Category, Contractor } from "@shared/schema";
import BannerAd from "@/components/ads/BannerAd";

export default function CategoryNearMePage() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/category/:categorySlug/:location");
  
  const categorySlug = params?.categorySlug;
  const locationName = params?.location;
  
  // Decode and format the location name for display and search
  const decodedLocation = locationName ? decodeURIComponent(locationName).replace(/-/g, ' ') : '';
  
  // Extract city and state if in the format "City-State" or "City-ST"
  const locationParts = decodedLocation.split(' ');
  const locationCity = locationParts.length > 1 ? locationParts.slice(0, -1).join(' ') : decodedLocation;
  const locationState = locationParts.length > 1 ? locationParts[locationParts.length - 1] : '';
  
  // Clean search location (prioritize city name for search)
  const searchLocation = locationCity;
  
  console.log("Location parts:", { locationName, decodedLocation, locationCity, locationState, searchLocation });
  
  // Get category data
  const categoryQuery = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    enabled: !!categorySlug
  });
  
  // Find the category by slug
  const category = React.useMemo(() => {
    if (!categoryQuery.data || !categorySlug) return null;
    
    // Special case for "all-contractors" - represents any contractor in the location
    if (categorySlug === 'all-contractors') {
      return {
        id: 0,
        name: 'All Contractors',
        slug: 'all-contractors',
        description: 'All contractors and service providers',
        count: 0,
        icon: 'building',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    }
    
    return categoryQuery.data.find((cat) => 
      cat.slug === categorySlug || 
      cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === categorySlug
    );
  }, [categoryQuery.data, categorySlug]);
  
  // Search for contractors by location and category
  const contractorsQuery = useQuery<Contractor[]>({
    queryKey: ["/api/search", category?.id, searchLocation],
    queryFn: async () => {
      // For "all-contractors", search by location only
      const searchUrl = category?.slug === 'all-contractors'
        ? `/api/search?location=${encodeURIComponent(searchLocation)}`
        : `/api/search?category=${category?.id}&location=${encodeURIComponent(searchLocation)}`;
      
      console.log("Searching with URL:", searchUrl);
      
      const res = await fetch(searchUrl);
      if (!res.ok) throw new Error('Failed to fetch contractors');
      return res.json();
    },
    enabled: !!category && !!searchLocation
  });
  
  // Capitalize first letter of each word for display
  const formatTitle = (text: string) => {
    return text
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };
  
  // Set meta title and description
  const pageTitle = `${category ? formatTitle(category.name) : 'Contractors'} in ${formatTitle(decodedLocation)} | BrightPath Contractors`;
  const pageDescription = `Find top-rated, reliable ${category ? category.name.toLowerCase() : 'contractors'} in ${formatTitle(decodedLocation)}. Browse reviews, get quotes, and hire the best professionals for your project.`;
  
  // Debug logging
  console.log("Debug CategoryNearMe:", {
    categorySlug, 
    locationName, 
    decodedLocation,
    searchLocation,
    category,
    isLoading: contractorsQuery.isLoading,
    isError: contractorsQuery.isError,
    data: contractorsQuery.data?.length
  });
  
  // Check if there's valid data to display
  const isValidPage = !!category && !!decodedLocation;
  
  // Redirect to home if the params are invalid
  useEffect(() => {
    if (!isValidPage && !categoryQuery.isLoading) {
      setLocation("/");
    }
  }, [isValidPage, categoryQuery.isLoading, setLocation]);
  
  if (categoryQuery.isLoading) {
    return (
      <div className="container mx-auto py-10 flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!isValidPage) {
    return (
      <div className="container mx-auto py-10 flex flex-col justify-center items-center min-h-[60vh]">
        <h2 className="text-2xl font-semibold mb-4">Category or location not found</h2>
        <Button asChild>
          <Link to="/">Return to Home</Link>
        </Button>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto py-8 px-4 md:px-6">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        
        {/* Add canonical URL pointing to the main directory page */}
        <link rel="canonical" href={`${window.location.origin}/directory`} />
        
        {/* 
          Add noindex directive to prevent duplicate content issues:
          - Only the main directory page should be indexed
          - These category+location pages are secondary views of the same data
        */}
        <meta 
          name="robots" 
          content="noindex, follow" 
        />

        {/* Schema.org Service markup */}
        {category && (
          <script type="application/ld+json">
            {JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Service",
              "@id": `https://brightpathcontractor.com/category/${categorySlug}/${locationName}`,
              "name": `${category.name} in ${formatTitle(decodedLocation)}`,
              "description": pageDescription,
              "provider": {
                "@type": "Organization",
                "name": "BrightPath Contractor",
                "url": "https://brightpathcontractor.com"
              },
              "serviceType": category.name,
              "areaServed": {
                "@type": "City",
                "name": formatTitle(locationCity),
                ...(locationState && { "containedInPlace": {
                  "@type": "State",
                  "name": locationState
                }})
              },
              "serviceOutput": {
                "@type": "Thing",
                "name": `Professional ${category.name} services`
              },
              "offers": {
                "@type": "Offer",
                "availability": "https://schema.org/InStock",
                "areaServed": {
                  "@type": "GeoCircle",
                  "geoMidpoint": {
                    "@type": "GeoCoordinates",
                    "name": formatTitle(decodedLocation)
                  },
                  "geoRadius": "30mi"
                }
              }
            })}
          </script>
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
                "name": "Directory",
                "item": "https://brightpathcontractor.com/directory"
              },
              {
                "@type": "ListItem",
                "position": 3,
                "name": category ? category.name : "All Contractors",
                "item": `https://brightpathcontractor.com/category/${categorySlug}/${locationName}`
              }
            ]
          })}
        </script>
      </Helmet>
      
      {/* Breadcrumbs for better navigation and SEO */}
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/directory">Directory</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink>{category?.name}</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink>{formatTitle(decodedLocation)}</BreadcrumbLink>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      
      <h1 className="text-3xl md:text-4xl font-bold mb-4">
        {category?.name} in {formatTitle(decodedLocation)}
      </h1>
      
      <div className="mb-8 text-muted-foreground">
        <p className="text-lg mb-4">
          Looking for reliable {category?.name.toLowerCase()} in {formatTitle(decodedLocation)}? 
          Browse our curated list of top-rated professionals ready to help with your project.
        </p>
        

      </div>
      
      {contractorsQuery.isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : contractorsQuery.data && contractorsQuery.data.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {contractorsQuery.data.map((contractor) => (
            <Card key={contractor.id} className={`overflow-hidden ${
              contractor.hasActiveSubscription ? 'border-primary shadow-md' : ''
            }`}>
              {contractor.hasActiveSubscription && (
                <div className="bg-primary text-primary-foreground text-center text-sm py-1">
                  Premium Listing
                </div>
              )}
              <CardContent className="p-4">
                <h2 className="text-xl font-semibold mb-2 truncate">{contractor.name}</h2>
                
                <div className="flex items-center mb-2 text-muted-foreground">
                  <MapPin className="h-4 w-4 mr-2" />
                  <span className="text-sm">
                    {[contractor.city, contractor.state].filter(Boolean).join(", ")}
                  </span>
                </div>
                
                {contractor.phoneNumber && (
                  <div className="flex items-center mb-2">
                    <Phone className="h-4 w-4 mr-2" />
                    <a href={`tel:${contractor.phoneNumber}`} className="text-sm hover:underline">
                      {contractor.phoneNumber}
                    </a>
                  </div>
                )}
                
                <Separator className="my-3" />
                
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {contractor.description || `Professional ${category?.name.toLowerCase()} services in ${formatTitle(decodedLocation)}.`}
                </p>
                
                <div className="flex justify-between mt-auto">
                  <Button asChild variant="outline" size="sm" className="flex-1 mr-2">
                    <Link to={`/contractor/${contractor.id}`}>
                      View Details
                    </Link>
                  </Button>
                  
                  {contractor.website && (
                    <Button asChild variant="ghost" size="sm" className="flex-grow-0">
                      <a href={contractor.website} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="bg-muted rounded-lg p-6 text-center">
          <h2 className="text-xl font-medium mb-2">No contractors found</h2>
          <p className="mb-4">We couldn't find any {category?.name.toLowerCase()} in {formatTitle(decodedLocation)} at this time.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild variant="outline">
              <Link to="/directory">Browse All Contractors</Link>
            </Button>
            <Button asChild>
              <Link to="/contact">List Your Business</Link>
            </Button>
          </div>
        </div>
      )}
      

      
      {/* Related categories */}
      <div className="mt-8">
        <h2 className="text-2xl font-bold mb-6">Related Services</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categoryQuery.data
            ?.filter(cat => cat.id !== category?.id)
            .slice(0, 6)
            .map(cat => (
              <Card key={cat.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <h3 className="font-medium">{cat.name} in {formatTitle(decodedLocation)}</h3>
                  <p className="text-sm text-muted-foreground my-2">
                    Find trusted {cat.name.toLowerCase()} professionals serving {formatTitle(decodedLocation)}.
                  </p>
                  <Button asChild variant="link" className="px-0">
                    <Link to={`/category/${cat.slug || cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}/${locationName}`}>
                      View {cat.name}
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
        </div>
      </div>
      
      {/* Bottom banner ad before footer */}
      <div className="mt-12">
        <BannerAd slot="1234567907" position="bottom" />
      </div>
    </div>
  );
}