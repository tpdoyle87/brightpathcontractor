import React, { useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Category } from "@shared/schema";
import { Link } from "wouter";
import { MapPin, Phone, Star, ExternalLink, Calendar } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Loader2 } from "lucide-react";

export default function CategoryNearMePage() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/category/:categorySlug/:location");
  
  const categorySlug = params?.categorySlug;
  const locationName = params?.location;
  
  // Decode and format the location name for display
  const decodedLocation = locationName ? decodeURIComponent(locationName).replace(/-/g, ' ') : '';
  
  // Get category data
  const categoryQuery = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    enabled: !!categorySlug
  });
  
  // Find the category by slug
  const category = React.useMemo(() => {
    if (!categoryQuery.data || !categorySlug) return null;
    return categoryQuery.data.find((cat: Category) => 
      cat.slug === categorySlug || 
      cat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') === categorySlug
    );
  }, [categoryQuery.data, categorySlug]);
  
  // Get contractors for this category and location
  const contractorsQuery = useQuery<any[]>({
    queryKey: ["/api/search", { category: category?.id, location: decodedLocation }],
    enabled: !!category?.id && !!decodedLocation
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
  
  // Check if there's valid data to display
  const isValidPage = !!category && !!decodedLocation;
  
  // Redirect to home if the params are invalid
  useEffect(() => {
    if (!isValidPage && !categoryQuery.isLoading) {
      setLocation("/");
    }
  }, [isValidPage, categoryQuery.isLoading, setLocation]);
  
  if (!isValidPage && categoryQuery.isLoading) {
    return (
      <div className="container mx-auto py-10 flex justify-center items-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <div className="container mx-auto py-8 px-4 md:px-6">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={`https://brightpathcontractors.com/category/${categorySlug}/${locationName}`} />
        
        {/* Open Graph tags for social sharing */}
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`https://brightpathcontractors.com/category/${categorySlug}/${locationName}`} />
        <meta property="og:image" content="https://brightpathcontractors.com/og-image.jpg" />
        
        {/* Additional Schema.org structured data for better SEO */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "http://schema.org",
            "@type": "CollectionPage",
            "name": pageTitle,
            "description": pageDescription,
            "url": `https://brightpathcontractors.com/category/${categorySlug}/${locationName}`,
            "mainEntity": {
              "@type": "ItemList",
              "itemListElement": contractorsQuery.data?.slice(0, 10).map((contractor: any, index: number) => ({
                "@type": "ListItem",
                "position": index + 1,
                "item": {
                  "@type": "LocalBusiness",
                  "name": contractor.name,
                  "telephone": contractor.phoneNumber,
                  "address": {
                    "@type": "PostalAddress",
                    "addressLocality": contractor.city || "",
                    "addressRegion": contractor.state || ""
                  }
                }
              })) || []
            }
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
            <BreadcrumbLink href={`/directory?category=${category?.id}`}>
              {category?.name}
            </BreadcrumbLink>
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
        <p>
          All contractors listed on BrightPath Contractors have been verified for quality and reliability.
          Premium listings (highlighted below) have paid for featured placement to showcase their services.
        </p>
      </div>
      
      {contractorsQuery.isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : contractorsQuery.data?.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {contractorsQuery.data.map((contractor: any) => (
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
                
                {(contractor.rating > 0 || contractor.reviewCount > 0) && (
                  <div className="flex items-center mb-2">
                    <Star className="h-4 w-4 mr-2 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm">
                      {contractor.rating > 0 ? contractor.rating.toFixed(1) : "N/A"}
                      {contractor.reviewCount > 0 && ` (${contractor.reviewCount} reviews)`}
                    </span>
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
      
      {/* Related content section for better SEO and user experience */}
      <div className="mt-16">
        <h2 className="text-2xl font-bold mb-6">Related Services in {formatTitle(decodedLocation)}</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categoryQuery.data?.filter((cat: Category) => cat.id !== category?.id)
            .slice(0, 6)
            .map((cat: Category) => (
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
      
      {/* FAQ section for better SEO */}
      <div className="mt-16 mb-8">
        <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium mb-2">How do I find the best {category?.name.toLowerCase()} in {formatTitle(decodedLocation)}?</h3>
            <p className="text-muted-foreground">
              To find the best {category?.name.toLowerCase()} in {formatTitle(decodedLocation)}, look for professionals with high ratings, 
              positive reviews, and valid certifications. Premium listings on BrightPath Contractors are established businesses 
              that have invested in their online presence.
            </p>
          </div>
          
          <div>
            <h3 className="text-lg font-medium mb-2">What should I ask a {category?.name.toLowerCase()} before hiring?</h3>
            <p className="text-muted-foreground">
              Before hiring a {category?.name.toLowerCase()}, ask about their experience, licensing, insurance, 
              references, written estimates, timeline, and payment terms. Request a detailed quote and check if they offer warranties 
              on their work.
            </p>
          </div>
          
          <div>
            <h3 className="text-lg font-medium mb-2">How much does it cost to hire a {category?.name.toLowerCase()} in {formatTitle(decodedLocation)}?</h3>
            <p className="text-muted-foreground">
              The cost to hire a {category?.name.toLowerCase()} in {formatTitle(decodedLocation)} varies depending on the project scope, 
              materials needed, and local market rates. Contact several professionals to get competitive quotes for your specific project.
            </p>
          </div>
        </div>
      </div>
      
      {/* Call to action for business owners */}
      <div className="bg-primary/10 rounded-lg p-8 mt-8">
        <h2 className="text-2xl font-bold mb-4">Own a {category?.name} Business in {formatTitle(decodedLocation)}?</h2>
        <p className="mb-6">
          Get more visibility for your business by joining BrightPath Contractors. 
          Our premium listings help local customers find your services when they need them most.
        </p>
        <Button asChild size="lg">
          <Link to="/contact">List Your Business</Link>
        </Button>
      </div>
    </div>
  );
}