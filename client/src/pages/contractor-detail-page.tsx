import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Contractor, Category, BlogPost } from "@shared/schema";
import { Loader2, MapPin, Phone, ExternalLink, Star, Clock, Award, Check, Facebook, Twitter, Instagram, Youtube } from "lucide-react";
import { FaTiktok } from "react-icons/fa";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import BannerAd from "@/components/ads/BannerAd";
import SidebarAd from "@/components/ads/SidebarAd";
import { RelatedContractors } from "@/components/contractor/RelatedContractors";
import RelatedBlogArticles from "@/components/contractor/RelatedBlogArticles";

// Helper function to generate category-specific services for rich content
function getCategoryServices(categoryName?: string): string {
  if (!categoryName) return "professional contractor services";
  
  switch(categoryName.toLowerCase()) {
    case "landscapers":
      return "lawn care, garden design, hardscaping, irrigation systems, tree services, or seasonal maintenance";
    case "electricians":
      return "residential wiring, lighting installation, panel upgrades, home automation, electrical repairs, or emergency services";
    case "plumbers":
      return "pipe installation, leak detection, water heater services, bathroom remodeling, drain cleaning, or emergency repairs";
    case "hvac technicians":
      return "heating system installation, air conditioning maintenance, ventilation solutions, duct cleaning, furnace repair, or indoor air quality assessments";
    case "painters":
      return "interior painting, exterior finishes, wall treatments, cabinet refinishing, deck staining, or color consulting";
    case "concrete":
      return "foundation work, driveway installation, patio construction, decorative concrete, retaining walls, or concrete repairs";
    case "general contractors":
      return "home renovations, additions, remodeling, project management, kitchen updates, or bathroom renovations";
    default:
      return `professional ${categoryName.toLowerCase()} services`;
  }
}

const ContractorDetailPage = () => {
  // Extract the contractor ID from the URL pattern: /contractor/[category-city]/[business-name]
  const [, params] = useRoute<{ slug: string, name: string }>("/contractor/:slug/:name");
  const [contractorId, setContractorId] = useState<number | null>(null);
  
  // Get all contractors to find the one that matches our URL pattern
  const { data: allContractors, isLoading: contractorsLoading } = useQuery<Contractor[]>({
    queryKey: ["/api/contractors"],
  });
  
  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });
  
  // Get published blog posts to show related content
  const { data: blogPosts, isLoading: blogPostsLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/blog"],
  });
  
  // Find the contractor that matches the URL pattern - optimized for performance
  useEffect(() => {
    if (allContractors && params) {
      const slug = params.slug;
      const name = params.name;
      let foundContractor = null;
      
      // Check if ID-based URL: if the name is a numeric ID
      if (/^\d+$/.test(name)) {
        // Convert string ID to number and find directly (much faster than string comparison)
        const contractorId = parseInt(name, 10);
        foundContractor = allContractors.find(c => c.id === contractorId);
        
        if (foundContractor) {
          setContractorId(foundContractor.id);
          return;
        }
      }
      
      // First try optimized lookup by name slug (most common case)
      const normalizedNameParam = name.toLowerCase();
      
      // Cache name slugs to avoid recalculating for every item
      const contractorsMap = new Map();
      allContractors.forEach(contractor => {
        const nameSlug = contractor.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        contractorsMap.set(nameSlug, contractor);
      });
      
      // Direct lookup is O(1) instead of O(n)
      foundContractor = contractorsMap.get(normalizedNameParam);
      
      // If not found and not a numeric path, try the category-city pattern
      if (!foundContractor && !/^\d+$/.test(slug)) {
        // Prepare category lookup map for faster access
        const categoryMap = new Map();
        if (categories) {
          categories.forEach(cat => categoryMap.set(cat.id, cat));
        }
        
        // Limit the search to avoid timeout
        const searchLimit = 1000;
        for (let i = 0; i < Math.min(allContractors.length, searchLimit); i++) {
          const contractor = allContractors[i];
          const category = categoryMap.get(contractor.categoryId);
          const categorySlug = category?.slug || 'general-contractors';
          const citySlug = contractor.city?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'unknown';
          const nameSlug = contractor.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          
          // Check if the URL pattern matches
          const urlPattern = `${categorySlug}-${citySlug}`;
          if (urlPattern === slug && nameSlug === name) {
            foundContractor = contractor;
            break;
          }
        }
      }
      
      if (foundContractor) {
        setContractorId(foundContractor.id);
      }
    }
  }, [allContractors, categories, params]);
  
  // Fetch the specific contractor once we have the ID
  const { data: contractor, isLoading: contractorLoading } = useQuery({
    queryKey: ["/api/contractors", contractorId],
    enabled: !!contractorId,
    // Use individual found contractor from the all contractors list instead of fetching again
    initialData: contractorId && allContractors ? 
      allContractors.find(c => c.id === contractorId) || undefined : 
      undefined
  });
  
  const isLoading = contractorsLoading || categoriesLoading || contractorLoading || blogPostsLoading;
  
  type HoursItem = {
    day: string;
    hours: string;
  };
  
  // Format hours for display
  const formatHours = (hoursString: string | null): HoursItem[] => {
    if (!hoursString) return [];
    
    try {
      // Parse JSON-like string: "Sunday: [Closed], Monday: [8 AM-5 PM], ..."
      return hoursString
        .split(', ')
        .map(dayHours => {
          const parts = dayHours.split(': ');
          const day = parts[0] || '';
          const hours = parts.length > 1 ? parts[1].replace(/[\[\]]/g, '') : '';
          return { day, hours };
        });
    } catch (error) {
      return [];
    }
  };
  
  const category = contractor?.categoryId ? 
    categories?.find(c => c.id === contractor.categoryId) : null;
  
  if (!params) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Contractor not found</h1>
          <p className="mt-2 text-gray-600">The contractor you're looking for doesn't exist.</p>
          <Button className="mt-4" asChild>
            <a href="/" aria-label="Return to the homepage">Go Home</a>
          </Button>
        </div>
      </div>
    );
  }
  
  return (
    <>
      <Helmet>
        <title>
          {contractor 
            ? `${contractor.name} - ${category?.name || 'Contractor'} in ${contractor.city || ''}, ${contractor.state || ''} | BrightPath Contractor` 
            : "Find Local Contractors | BrightPath Contractor Directory"
          }
        </title>
        <meta 
          name="description" 
          content={
            contractor 
              ? `${contractor.name} is a ${category?.name?.toLowerCase() || 'professional contractor'} in ${contractor.city || ''}, ${contractor.state || ''}. ${contractor?.description?.substring(0, 120) || `Offering quality ${getCategoryServices(category?.name)}.`} Contact ${contractor.phoneNumber || 'now'} for reliable, trusted service. Rated ${Number(contractor.rating) ? (Number(contractor.rating) / 10).toFixed(1) : "highly"} with ${contractor.reviewCount || 'positive'} reviews.`
              : "Find qualified contractors and service providers in your area on BrightPath Contractor. Connect with trusted professionals for your project needs."
          } 
        />
        {/* SEO canonical URL to prevent duplicate content issues */}
        {contractor && params && (
          <link 
            rel="canonical" 
            href={`https://brightpathcontractor.com/contractor/${params.slug}/${params.name}`} 
          />
        )}
      </Helmet>
      
      {/* Schema.org markup for Local Business */}
      {contractor && (
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": category?.name === "HVAC Technicians" ? "HVACBusiness" :
                    category?.name === "Plumbers" ? "Plumber" :
                    category?.name === "Electricians" ? "ElectricalContractor" :
                    category?.name === "Painters" ? "PaintingContractor" :
                    category?.name === "Concrete" ? "GeneralContractor" :
                    category?.name === "Landscapers" ? "LandscapingContractor" : 
                    "HomeAndConstructionBusiness",
            "name": contractor.name,
            "address": {
              "@type": "PostalAddress",
              "streetAddress": contractor.location || "",
              "addressLocality": contractor.city || "",
              "addressRegion": contractor.state || "",
              "postalCode": contractor.zipcode || "",
              "addressCountry": "US"
            },
            "telephone": contractor.phoneNumber || "",
            "url": contractor.website || `https://brightpathcontractor.com/contractor/${params?.slug}/${params?.name}`,
            "description": contractor.description || `${contractor.name} is a professional ${category?.name || 'contractor'} serving ${contractor.city}, ${contractor.state} and surrounding areas.`,
            "geo": contractor.latitude && contractor.longitude ? {
              "@type": "GeoCoordinates",
              "latitude": contractor.latitude,
              "longitude": contractor.longitude
            } : undefined,
            "hasMap": contractor.googleMapsUrl || undefined,
            "image": contractor.imageUrl || undefined,
            "openingHoursSpecification": contractor.openingHours ? 
              formatHours(contractor.openingHours).map(hour => ({
                "@type": "OpeningHoursSpecification",
                "dayOfWeek": hour.day,
                "opens": hour.hours.includes("AM") ? hour.hours.split("-")[0].trim() : undefined,
                "closes": hour.hours.includes("PM") ? hour.hours.split("-")[1].trim() : undefined
              })) : undefined,
            "priceRange": "$$",
            "potentialAction": {
              "@type": "PhoneAction",
              "name": "Call Now",
              "target": contractor.phoneNumber ? `tel:${contractor.phoneNumber}` : undefined
            },
            "aggregateRating": contractor.rating && contractor.rating > 0 ? {
              "@type": "AggregateRating",
              "ratingValue": (contractor.rating / 10).toFixed(1),
              "reviewCount": contractor.reviewCount || 1
            } : undefined,
            "sameAs": [
              contractor.facebookUrl,
              contractor.twitterUrl,
              contractor.instagramUrl,
              contractor.youtubeUrl,
              contractor.tiktokUrl,
              contractor.googleMapsUrl
            ].filter(Boolean)
          })}
        </script>
      )}
      
      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />
        
        <main className="flex-grow py-16">
          <div className="container mx-auto px-4">
            {isLoading ? (
              <div className="flex justify-center items-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : contractor ? (
              <>
                {/* Breadcrumbs for enhanced navigation and SEO */}
                <nav className="mb-6">
                  <ol className="flex flex-wrap items-center text-sm text-gray-500">
                    <li className="flex items-center">
                      <a href="/" className="hover:text-primary transition-colors">Home</a>
                      <span className="mx-2">/</span>
                    </li>
                    <li className="flex items-center">
                      <a href="/directory" className="hover:text-primary transition-colors">Directory</a>
                      <span className="mx-2">/</span>
                    </li>
                    {category && (
                      <li className="flex items-center">
                        <a 
                          href={`/category/${category.slug}`} 
                          className="hover:text-primary transition-colors"
                        >
                          {category.name}
                        </a>
                        <span className="mx-2">/</span>
                      </li>
                    )}
                    {contractor?.city && (
                      <li className="flex items-center">
                        <a 
                          href={`/location/${contractor.city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${contractor.state?.toLowerCase()}`} 
                          className="hover:text-primary transition-colors"
                        >
                          {contractor.city}, {contractor.state}
                        </a>
                        <span className="mx-2">/</span>
                      </li>
                    )}
                    <li className="text-primary font-medium truncate">
                      {contractor?.name}
                    </li>
                  </ol>
                </nav>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2">
                    
                    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                      <div className="flex flex-col md:flex-row md:items-start justify-between mb-6">
                        <div>
                          <h1 className="text-3xl font-bold mb-2">
                            {contractor.name} {category && `- ${category.name} in ${contractor.city || ''}`}
                          </h1>
                          <div className="flex flex-wrap items-center gap-2 mb-4">
                            {category && (
                              <Badge variant="secondary" className="bg-gray-100 text-gray-800">
                                {category.name}
                              </Badge>
                            )}
                            
                            {contractor.isVerified && (
                              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                                <Check className="h-3 w-3 mr-1" /> Verified
                              </Badge>
                            )}
                          </div>
                          
                          <div className="flex items-center mb-4">
                            <Star className="h-5 w-5 text-yellow-400 fill-yellow-400 mr-1" />
                            <span className="font-medium mr-1">
                              {Number(contractor.rating) ? (Number(contractor.rating) / 10).toFixed(1) : "0.0"}
                            </span>
                            <span className="text-gray-600">
                              ({contractor.reviewCount || 0} reviews)
                            </span>
                            
                            {contractor.googleMapsUrl && (
                              <a
                                href={contractor.googleMapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-blue-600 hover:underline ml-2"
                                aria-label={`View ${contractor.name} on Google Maps`}
                              >
                                View on Google Maps
                              </a>
                            )}
                          </div>
                          
                          {/* Display address information */}
                          <div className="flex items-start mb-4">
                            <MapPin className="h-5 w-5 text-gray-500 mr-2 mt-0.5" aria-hidden="true" />
                            <div className="text-gray-700">
                              {contractor.location && <div>{contractor.location}</div>}
                              <div>
                                {contractor.city}
                                {contractor.city && contractor.state && ", "}
                                {contractor.state} 
                                {contractor.zipcode && ` ${contractor.zipcode}`}
                              </div>
                            </div>
                          </div>
                          
                          {/* Top Call Now Button */}
                          {contractor.phoneNumber && (
                            <div className="mb-4">
                              <Button
                                className="bg-yellow-400 text-black hover:bg-yellow-500 text-base md:text-lg py-4 px-6 w-full sm:w-auto"
                                asChild
                              >
                                <a href={`tel:${contractor.phoneNumber}`} className="flex items-center justify-center" aria-label={`Call ${contractor.name} at ${contractor.phoneNumber}`}>
                                  <Phone className="h-5 w-5 mr-2" aria-hidden="true" />
                                  <span>Call Now: {contractor.phoneNumber}</span>
                                </a>
                              </Button>
                            </div>
                          )}
                          
                          {/* Brief description excerpt for SEO and quick info */}
                          <div className="bg-gray-50 rounded-lg p-4 mb-6 border-l-4 border-primary">
                            <p className="text-gray-700">
                              {contractor.description 
                                ? contractor.description.substring(0, 200) + (contractor.description.length > 200 ? '...' : '')
                                : `${contractor.name} is a professional ${category?.name?.toLowerCase() || 'contractor'} serving ${contractor.city}, ${contractor.state}. Specializing in ${getCategoryServices(category?.name)}.`
                              }
                            </p>
                          </div>
                          
                          {/* Display phone */}
                          {contractor.phoneNumber && (
                            <div className="flex items-center mb-2">
                              <Phone className="h-5 w-5 text-gray-500 mr-2" aria-hidden="true" />
                              <a 
                                href={`tel:${contractor.phoneNumber}`} 
                                className="text-primary hover:underline"
                                aria-label={`Call ${contractor.name} at ${contractor.phoneNumber}`}
                              >
                                {contractor.phoneNumber}
                              </a>
                            </div>
                          )}
                          
                          {/* Display website */}
                          {contractor.website && (
                            <div className="flex items-center mb-2">
                              <ExternalLink className="h-5 w-5 text-gray-500 mr-2" aria-hidden="true" />
                              <a 
                                href={contractor.website.startsWith('http') ? contractor.website : `https://${contractor.website}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline"
                                aria-label={`Visit ${contractor.name}'s website at ${contractor.website.replace(/^https?:\/\//i, '')}`}
                              >
                                {contractor.website.replace(/^https?:\/\//i, '')}
                              </a>
                            </div>
                          )}
                          
                          {/* Display social media links */}
                          {(contractor.facebookUrl || contractor.twitterUrl || contractor.instagramUrl || 
                            contractor.youtubeUrl || contractor.tiktokUrl) && (
                            <div className="flex items-center mb-2">
                              <div className="h-5 w-5 text-gray-500 mr-2 flex items-center justify-center" aria-hidden="true">@</div>
                              <div className="flex items-center gap-2">
                                {contractor.facebookUrl && (
                                  <a 
                                    href={contractor.facebookUrl.startsWith('http') ? contractor.facebookUrl : `https://${contractor.facebookUrl}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-800 transition-colors"
                                    aria-label={`Visit ${contractor.name}'s Facebook page`}
                                  >
                                    <Facebook className="h-6 w-6" />
                                  </a>
                                )}
                                {contractor.twitterUrl && (
                                  <a 
                                    href={contractor.twitterUrl.startsWith('http') ? contractor.twitterUrl : `https://${contractor.twitterUrl}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-400 hover:text-blue-600 transition-colors"
                                    aria-label={`Visit ${contractor.name}'s Twitter profile`}
                                  >
                                    <Twitter className="h-6 w-6" />
                                  </a>
                                )}
                                {contractor.instagramUrl && (
                                  <a 
                                    href={contractor.instagramUrl.startsWith('http') ? contractor.instagramUrl : `https://${contractor.instagramUrl}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-pink-600 hover:text-pink-800 transition-colors"
                                    aria-label={`Visit ${contractor.name}'s Instagram profile`}
                                  >
                                    <Instagram className="h-6 w-6" />
                                  </a>
                                )}
                                {contractor.youtubeUrl && (
                                  <a 
                                    href={contractor.youtubeUrl.startsWith('http') ? contractor.youtubeUrl : `https://${contractor.youtubeUrl}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-red-600 hover:text-red-800 transition-colors"
                                    aria-label={`Visit ${contractor.name}'s YouTube channel`}
                                  >
                                    <Youtube className="h-6 w-6" />
                                  </a>
                                )}
                                {contractor.tiktokUrl && (
                                  <a 
                                    href={contractor.tiktokUrl.startsWith('http') ? contractor.tiktokUrl : `https://${contractor.tiktokUrl}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-black hover:text-gray-700 transition-colors"
                                    aria-label={`Visit ${contractor.name}'s TikTok profile`}
                                  >
                                    <FaTiktok className="h-5 w-5" />
                                  </a>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                        
                        {/* Premium badge for contractors with active subscription */}
                        {contractor.hasActiveSubscription && (
                          <div className="mt-4 md:mt-0 md:ml-4">
                            <div className="bg-yellow-100 text-yellow-800 p-2 rounded-md flex items-center">
                              <Award className="h-5 w-5 mr-2 text-yellow-600" />
                              <span className="font-medium">Premium Listing</span>
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <Separator className="my-6" />
                      
                      <div className="prose prose-lg prose-blue max-w-none">
                        <h2 className="text-2xl font-semibold mb-4">About {contractor.name}</h2>
                        <div className="whitespace-pre-line">
                          {contractor.description 
                            ? contractor.description 
                            : <>
                                <p>{contractor.name} is a {contractor.isVerified ? 'verified ' : ''}professional {category?.name?.toLowerCase() || 'contractor'} serving {contractor.city}, {contractor.state} and surrounding areas. With a commitment to quality workmanship and customer satisfaction, they have established themselves as a trusted service provider in the local community.</p>
                                
                                <p>Specializing in {getCategoryServices(category?.name)}, {contractor.name} offers comprehensive solutions for both residential and commercial clients. Their team of experienced professionals is dedicated to delivering exceptional results on every project, no matter the size or complexity.</p>
                                
                                {contractor.hasActiveSubscription && 
                                  <p>As a premium service provider in {contractor.city}, {contractor.name} maintains high standards of professionalism, reliability, and craftsmanship. They are committed to using quality materials and employing industry best practices to ensure customer satisfaction on every job.</p>
                                }
                                
                                {contractor.amenities && 
                                  <p>Their services include {contractor.amenities.split(',').join(', ')}, all delivered with attention to detail and a focus on customer needs. Whether you need routine maintenance or a complete project from start to finish, their team has the expertise to handle your requirements efficiently.</p>
                                }
                                
                                <p>{contractor.name} understands that choosing a {category?.name?.toLowerCase() || 'contractor'} is an important decision. That's why they prioritize clear communication, transparent pricing, and timely project completion to ensure a positive experience for every client.</p>
                                
                                {contractor.phoneNumber && 
                                  <p>For more information about their services or to schedule a consultation, contact {contractor.name} at <a href={`tel:${contractor.phoneNumber}`} className="text-primary hover:underline">{contractor.phoneNumber}</a>. Their friendly staff is ready to answer your questions and help you find the right solutions for your needs.</p>
                                }
                                
                                <p>Serving {contractor.city}, {contractor.state} and nearby communities, {contractor.name} is your reliable partner for all {category?.name?.toLowerCase() || 'contracting'} projects. They look forward to the opportunity to demonstrate their commitment to excellence and to helping you achieve your goals.</p>
                              </>
                          }
                        </div>
                        
                        {/* Bottom Call Now Button */}
                        {contractor.phoneNumber && (
                          <div className="mt-8 mb-4">
                            <Button
                              className="bg-yellow-400 text-black hover:bg-yellow-500 text-lg py-6 px-8 w-full sm:w-auto"
                              asChild
                            >
                              <a href={`tel:${contractor.phoneNumber}`} className="flex items-center justify-center" aria-label={`Call ${contractor.name} at ${contractor.phoneNumber}`}>
                                <Phone className="h-5 w-5 mr-2" aria-hidden="true" />
                                <span>Call Now: {contractor.phoneNumber}</span>
                              </a>
                            </Button>
                          </div>
                        )}
                      </div>
                      
                      {/* Display amenities */}
                      {contractor.amenities && contractor.amenities.length > 0 && (
                        <div className="mt-6">
                          <h3 className="text-xl font-semibold mb-3">Services & Amenities</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {contractor.amenities.split(',').map((amenity, index) => (
                              <div key={index} className="flex items-center">
                                <Check className="h-5 w-5 text-green-500 mr-2" />
                                <span>{amenity.trim()}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* Advertisement banner in the middle of content */}
                      <div className="my-8">
                        <BannerAd slot="1234567911" position="middle" />
                      </div>
                      
                      {/* Related Blog Articles */}
                      {category && (
                        <div className="mt-8">
                          <Separator className="mb-8" />
                          <RelatedBlogArticles 
                            categoryId={category.id}
                            categoryName={category.name}
                            count={3}
                          />
                        </div>
                      )}
                      
                      {/* Category-specific FAQ section */}
                      {category && (
                        <div className="mt-8">
                          <Separator className="mb-8" />
                          <h2 className="text-2xl font-semibold mb-6">{category.name} FAQs</h2>
                          
                          {/* Load the correct category FAQ component */}
                          {/* Category FAQ content would be imported dynamically here */}
                          
                          {/* Link to blog at end of FAQs */}
                          <div className="mt-8 text-center">
                            <p className="text-gray-700 mb-2">Looking for more information about {category.name.toLowerCase()}?</p>
                            <Link 
                              href="/blog"
                              className="text-primary hover:underline font-medium inline-flex items-center"
                            >
                              Check out our blog for tips and advice
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                              </svg>
                            </Link>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="lg:col-span-1">
                    <Card className="mb-6">
                      <CardHeader>
                        <CardTitle>Location & Contact</CardTitle>
                        <CardDescription>Get in touch with {contractor.name}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex items-start mb-4">
                          <MapPin className="h-5 w-5 text-gray-400 mr-2 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="font-medium">Address</p>
                            <div className="mt-1 text-gray-600">
                              {contractor.location && (
                                <div className="mb-1">{contractor.location}</div>
                              )}
                              <div>
                                {contractor.city}{contractor.city && contractor.state && ", "}{contractor.state} {contractor.zipcode}
                              </div>
                            </div>
                          </div>
                        </div>

                        {contractor.phoneNumber && (
                          <div className="flex items-start mb-4">
                            <Phone className="h-5 w-5 text-gray-400 mr-2 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="font-medium">Phone</p>
                              <div className="mt-2">
                                <Button
                                  className="bg-yellow-400 text-black hover:bg-yellow-500 text-lg py-6 px-8 w-full sm:w-auto"
                                  asChild
                                >
                                  <a href={`tel:${contractor.phoneNumber}`} className="flex items-center justify-center" aria-label={`Call ${contractor.name} at ${contractor.phoneNumber}`}>
                                    <Phone className="h-5 w-5 mr-2" aria-hidden="true" />
                                    <span>Call Now: {contractor.phoneNumber}</span>
                                  </a>
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}

                        {contractor.website && (
                          <div className="flex items-start mb-4">
                            <ExternalLink className="h-5 w-5 text-gray-400 mr-2 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="font-medium">Website</p>
                              <div className="mt-2">
                                <Button
                                  variant="outline"
                                  asChild
                                >
                                  <a 
                                    href={contractor.website.startsWith('http') ? contractor.website : `https://${contractor.website}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center"
                                    aria-label={`Visit ${contractor.name}'s website`}
                                  >
                                    <ExternalLink className="h-4 w-4 mr-2" aria-hidden="true" />
                                    <span>Visit Website</span>
                                  </a>
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {/* Social Media Links */}
                        {(contractor.facebookUrl || contractor.twitterUrl || contractor.instagramUrl || 
                          contractor.youtubeUrl || contractor.tiktokUrl) && (
                          <div className="flex items-start mb-4">
                            <div className="h-5 w-5 text-gray-400 mr-2 mt-0.5 flex items-center justify-center flex-shrink-0">@</div>
                            <div>
                              <p className="font-medium">Social Media</p>
                              <div className="mt-2 flex gap-2">
                                {contractor.facebookUrl && (
                                  <a 
                                    href={contractor.facebookUrl.startsWith('http') ? contractor.facebookUrl : `https://${contractor.facebookUrl}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-blue-600 text-white hover:bg-blue-700 p-2 rounded-full flex items-center justify-center"
                                    aria-label={`Visit ${contractor.name}'s Facebook page`}
                                  >
                                    <Facebook className="h-5 w-5" />
                                  </a>
                                )}
                                {contractor.twitterUrl && (
                                  <a 
                                    href={contractor.twitterUrl.startsWith('http') ? contractor.twitterUrl : `https://${contractor.twitterUrl}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-blue-400 text-white hover:bg-blue-500 p-2 rounded-full flex items-center justify-center"
                                    aria-label={`Visit ${contractor.name}'s Twitter profile`}
                                  >
                                    <Twitter className="h-5 w-5" />
                                  </a>
                                )}
                                {contractor.instagramUrl && (
                                  <a 
                                    href={contractor.instagramUrl.startsWith('http') ? contractor.instagramUrl : `https://${contractor.instagramUrl}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-gradient-to-br from-pink-500 via-red-500 to-yellow-500 text-white hover:opacity-90 p-2 rounded-full flex items-center justify-center"
                                    aria-label={`Visit ${contractor.name}'s Instagram profile`}
                                  >
                                    <Instagram className="h-5 w-5" />
                                  </a>
                                )}
                                {contractor.youtubeUrl && (
                                  <a 
                                    href={contractor.youtubeUrl.startsWith('http') ? contractor.youtubeUrl : `https://${contractor.youtubeUrl}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-red-600 text-white hover:bg-red-700 p-2 rounded-full flex items-center justify-center"
                                    aria-label={`Visit ${contractor.name}'s YouTube channel`}
                                  >
                                    <Youtube className="h-5 w-5" />
                                  </a>
                                )}
                                {contractor.tiktokUrl && (
                                  <a 
                                    href={contractor.tiktokUrl.startsWith('http') ? contractor.tiktokUrl : `https://${contractor.tiktokUrl}`}
                                    target="_blank"
                                    rel="noopener noreferrer" 
                                    className="bg-black text-white hover:bg-gray-800 p-2 rounded-full flex items-center justify-center"
                                    aria-label={`Visit ${contractor.name}'s TikTok profile`}
                                  >
                                    <FaTiktok className="h-4 w-4" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                        
                        {contractor.openingHours && (
                          <div>
                            <div className="flex items-center mb-2">
                              <Clock className="h-5 w-5 text-gray-400 mr-2" />
                              <h3 className="font-medium">Business Hours</h3>
                            </div>
                            
                            <div className="pl-7">
                              {formatHours(contractor.openingHours).map((item: HoursItem, index: number) => (
                                <div key={index} className="flex justify-between text-sm py-1">
                                  <span className="font-medium w-24">{item.day}</span>
                                  <span className="text-gray-600">{item.hours}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                    
                    {/* Sidebar ad below Location & Contact card */}
                    <div className="mb-6">
                      <SidebarAd slot="1234567910" />
                    </div>

                    {/* Related Contractors (Same Category and Location) */}
                    <div className="mt-8">
                      <h2 className="text-2xl font-bold mb-4">Similar Contractors</h2>
                      {allContractors && contractor && (
                        <RelatedContractors 
                          currentContractorId={contractor.id} 
                          categoryId={contractor.categoryId} 
                          city={contractor.city || ""} 
                          state={contractor.state || ""}
                          allContractors={allContractors}
                          categories={categories || []}
                        />
                      )}
                    </div>
                    
                    {/* Related Blog Articles in Same Category */}
                    {contractor && category && (
                      <RelatedBlogArticles 
                        categoryId={contractor.categoryId}
                        categoryName={category.name}
                        count={3}
                      />
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-16">
                <h1 className="text-2xl font-bold">Contractor not found</h1>
                <p className="mt-2 text-gray-600">The contractor you're looking for doesn't exist.</p>
                <Button className="mt-4" asChild>
                  <a href="/directory" aria-label="Browse the contractor directory">Browse Directory</a>
                </Button>
              </div>
            )}
          </div>
        </main>
        
        <Footer />
      </div>
    </>
  );
};

export default ContractorDetailPage;