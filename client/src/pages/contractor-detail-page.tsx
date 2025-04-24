import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { Contractor, Category } from "@shared/schema";
import { Loader2, MapPin, Phone, ExternalLink, Star, Clock, Award, Check, Facebook, Twitter, Instagram, Youtube, Building } from "lucide-react";
import { FaTiktok } from "react-icons/fa";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import BannerAd from "@/components/ads/BannerAd";
import SidebarAd from "@/components/ads/SidebarAd";

// RelatedContractors component to show similar contractors and create internal links
interface RelatedContractorsProps {
  currentContractorId: number;
  categoryId: number;
  city: string;
  state: string;
  allContractors: Contractor[];
  categories: Category[];
}

const RelatedContractors = ({
  currentContractorId,
  categoryId,
  city,
  state,
  allContractors,
  categories,
}: RelatedContractorsProps) => {
  // Find category info
  const category = categories.find(c => c.id === categoryId);
  
  // Find related contractors by category and location
  const sameCategoryContractors = allContractors
    .filter(c => 
      c.id !== currentContractorId && // Exclude current contractor
      c.categoryId === categoryId // Same category
    )
    .slice(0, 10); // Limit to 10 results
  
  // Find related contractors by location (same city)
  const sameLocationContractors = allContractors
    .filter(c => 
      c.id !== currentContractorId && // Exclude current contractor
      c.city === city && // Same city
      c.state === state && // Same state
      c.categoryId !== categoryId // Different category (we already show same category above)
    )
    .slice(0, 10); // Limit to 10 results
  
  // Group related contractors by category
  const otherCategoriesInCity = Array.from(
    new Set(
      sameLocationContractors.map(c => c.categoryId)
    )
  ).map(catId => ({
    category: categories.find(c => c.id === catId),
    contractors: sameLocationContractors.filter(c => c.categoryId === catId).slice(0, 3)
  })).filter(group => group.category); // Only include groups with valid categories
  
  // Helper function to create SEO-friendly URL slugs
  const createContractorUrl = (contractor: Contractor) => {
    const contractorCategory = categories.find(c => c.id === contractor.categoryId);
    const categorySlug = contractorCategory?.slug || 'general-contractors';
    const citySlug = contractor.city?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'unknown';
    const nameSlug = contractor.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    
    return `/contractor/${categorySlug}-${citySlug}/${nameSlug}`;
  };
  
  return (
    <div className="space-y-8">
      {/* Same Category Contractors */}
      {sameCategoryContractors.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold mb-4">
            More {category?.name || 'Contractors'} in {city}, {state}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sameCategoryContractors.slice(0, 6).map(contractor => (
              <Link 
                key={contractor.id} 
                href={createContractorUrl(contractor)}
                className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="font-medium">{contractor.name}</div>
                {contractor.rating > 0 && (
                  <div className="flex items-center mt-1">
                    <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                    <span className="ml-1 text-sm">{(contractor.rating / 10).toFixed(1)}</span>
                  </div>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
      
      {/* Other Categories in Same City */}
      {otherCategoriesInCity.length > 0 && (
        <div className="mt-8">
          <h3 className="text-xl font-semibold mb-4">
            Other Services in {city}, {state}
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {otherCategoriesInCity.slice(0, 4).map(group => group.category && (
              <div key={group.category.id} className="bg-white p-4 rounded-lg shadow-sm">
                <h4 className="font-medium text-lg mb-2 flex items-center">
                  <Building className="h-5 w-5 mr-2 text-gray-500" />
                  {group.category.name} in {city}
                </h4>
                <ul className="space-y-2 mt-3">
                  {group.contractors.slice(0, 3).map(contractor => (
                    <li key={contractor.id}>
                      <Link 
                        href={createContractorUrl(contractor)}
                        className="text-primary hover:underline flex items-center"
                      >
                        {contractor.name}
                        {contractor.rating > 0 && (
                          <span className="inline-flex items-center ml-2">
                            <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                            <span className="ml-0.5 text-xs">{(contractor.rating / 10).toFixed(1)}</span>
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 text-right">
                  <Link 
                    href={`/category/${group.category.slug || group.category.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}/${city.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${state.toLowerCase()}`}
                    className="text-sm text-primary hover:underline"
                  >
                    View all {group.category.name} in {city}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {/* Browse More Link */}
      <div className="text-center mt-6">
        <Button asChild variant="outline">
          <Link href="/locations">Browse All Locations</Link>
        </Button>
      </div>
    </div>
  );
};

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
  
  // Find the contractor that matches the URL pattern
  useEffect(() => {
    if (allContractors && params) {
      const slug = params.slug;
      const name = params.name;
      
      // Minimize logging for cleaner output
      console.log("Looking for contractor with slug", slug, "and name", name);
      
      // First try directly getting the contractor by name slug
      const normalizedNameParam = name.toLowerCase();
      let foundContractor = allContractors.find(contractor => {
        const nameSlug = contractor.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        return nameSlug === normalizedNameParam;
      });
      
      // If not found, try the old method with the category-city pattern
      if (!foundContractor) {
        foundContractor = allContractors.find(contractor => {
          const category = categories?.find(c => c.id === contractor.categoryId);
          const categorySlug = category?.slug || 'general-contractors';
          const citySlug = contractor.city?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'unknown';
          const nameSlug = contractor.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
          
          // Check if the URL pattern matches
          const urlPattern = `${categorySlug}-${citySlug}`;
          return urlPattern === slug && nameSlug === name;
        });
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
  
  const isLoading = contractorsLoading || categoriesLoading || contractorLoading;
  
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
        <title>{contractor?.name || "Contractor"} - BrightPath Contractor</title>
        <meta 
          name="description" 
          content={`${contractor?.description?.substring(0, 150) || "View details about this contractor"} - Find qualified professionals on BrightPath Contractor.`} 
        />
        {/* SEO canonical URL */}
        {params && (
          <link rel="canonical" href={`https://brightpathcontractor.com/contractor/${params.slug}/${params.name}`} />
        )}
      </Helmet>
      
      {/* Schema.org markup removed for now to fix the page errors */}
      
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
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2">
                    
                    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                      <div className="flex flex-col md:flex-row md:items-start justify-between mb-6">
                        <div>
                          <h1 className="text-3xl font-bold mb-2">{contractor.name}</h1>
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
                          
                          <div className="flex items-center mb-2">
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
                          <div className="flex items-start mb-2">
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
                                    className="text-black hover:text-gray-800 transition-colors"
                                    aria-label={`Visit ${contractor.name}'s TikTok profile`}
                                  >
                                    <FaTiktok className="h-5 w-5" />
                                  </a>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                        
                        <div className="mt-4 md:mt-0 flex flex-col gap-2">
                          {/* Always display Call Now button if phone exists */}
                          {contractor.phoneNumber && (
                            <Button className="w-full bg-green-600 hover:bg-green-700" asChild>
                              <a href={`tel:${contractor.phoneNumber}`} aria-label={`Call ${contractor.name} at ${contractor.phoneNumber}`}>
                                <Phone className="h-4 w-4 mr-2" aria-hidden="true" />
                                Call Now: {contractor.phoneNumber}
                              </a>
                            </Button>
                          )}
                          
                          {/* Website button */}
                          {contractor.website && (
                            <Button variant="outline" className="w-full" asChild>
                              <a 
                                href={contractor.website.startsWith('http') ? contractor.website : `https://${contractor.website}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Visit ${contractor.name}'s website`}
                              >
                                <ExternalLink className="h-4 w-4 mr-2" aria-hidden="true" />
                                Visit Website
                              </a>
                            </Button>
                          )}
                          
                          {/* Google Maps button */}
                          {contractor.googleMapsUrl && (
                            <Button variant="outline" className="w-full" asChild>
                              <a 
                                href={contractor.googleMapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`View ${contractor.name} on Google Maps`}
                              >
                                <MapPin className="h-4 w-4 mr-2" aria-hidden="true" />
                                View on Google Maps
                              </a>
                            </Button>
                          )}
                        </div>
                      </div>
                      
                      {/* Description section */}
                      <div className="mb-6">
                        <h2 className="text-xl font-semibold mb-3">About {contractor.name}</h2>
                        <p className="text-gray-700 whitespace-pre-line">
                          {contractor.description || "No description provided."}
                        </p>
                      </div>
                      
                      {/* Middle banner ad */}
                      <div className="my-6">
                        <BannerAd slot="1234567909" position="middle" />
                      </div>
                      
                      {/* Amenities section */}
                      {contractor.amenities && (
                        <div className="mb-6">
                          <h2 className="text-xl font-semibold mb-3">Services & Features</h2>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {contractor.amenities.split(',').map((amenity, index) => (
                              <div key={index} className="flex items-center">
                                <Award className="h-4 w-4 text-primary mr-2" aria-hidden="true" />
                                <span className="text-gray-700">{amenity.trim()}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <Card className="mb-6">
                      <CardHeader>
                        <CardTitle>Location & Contact</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-start mb-4">
                          <MapPin className="h-5 w-5 text-gray-400 mr-2 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="font-medium">
                              {contractor.location || 
                               (contractor.city && contractor.state 
                                 ? `${contractor.city}, ${contractor.state}${contractor.zipcode ? ` ${contractor.zipcode}` : ''}` 
                                 : contractor.city || "Location not available")}
                            </p>
                            {(contractor.latitude && contractor.longitude) && (
                              <div className="mt-1">
                                <a
                                  href={`https://www.google.com/maps/search/?api=1&query=${contractor.latitude},${contractor.longitude}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center text-sm text-primary hover:underline"
                                  aria-label={`Get directions to ${contractor.name} at ${contractor.location || contractor.city}`}
                                >
                                  <MapPin className="h-3 w-3 mr-1" aria-hidden="true" />
                                  Get Directions
                                </a>
                              </div>
                            )}
                          </div>
                        </div>

                        {contractor.phoneNumber && (
                          <div className="flex items-start mb-4">
                            <Phone className="h-5 w-5 text-gray-400 mr-2 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="font-medium">Phone</p>
                              <div className="mt-2">
                                <Button
                                  className="bg-yellow-400 text-black hover:bg-yellow-500"
                                  asChild
                                >
                                  <a href={`tel:${contractor.phoneNumber}`} className="flex items-center" aria-label={`Call ${contractor.name} at ${contractor.phoneNumber}`}>
                                    <Phone className="h-4 w-4 mr-2" aria-hidden="true" />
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