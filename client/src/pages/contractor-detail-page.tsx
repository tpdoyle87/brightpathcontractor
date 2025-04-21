import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Contractor, Category } from "@shared/schema";
import { Loader2, MapPin, Phone, ExternalLink, Star, Clock, Award, Check } from "lucide-react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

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
      
      console.log("Looking for contractor with slug", slug, "and name", name);
      console.log("All contractors:", allContractors.map(c => ({ 
        id: c.id, 
        name: c.name, 
        phoneNumber: c.phoneNumber,
        website: c.website,
        city: c.city
      })));
      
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
          const isMatch = urlPattern === slug && nameSlug === name;
          
          if (isMatch) {
            console.log("Found matching contractor by URL pattern:", contractor);
          }
          
          return isMatch;
        });
      } else {
        console.log("Found contractor by name match:", foundContractor);
      }
      
      if (foundContractor) {
        console.log("Setting contractor ID to:", foundContractor.id);
        setContractorId(foundContractor.id);
      } else {
        console.log("No matching contractor found");
      }
    }
  }, [allContractors, categories, params]);
  
  // Fetch the specific contractor once we have the ID
  const { data: contractor, isLoading: contractorLoading } = useQuery<Contractor, Error, Contractor>({
    queryKey: ["/api/contractors", contractorId],
    enabled: !!contractorId,
    // Use individual found contractor from the all contractors list instead of fetching again
    initialData: contractorId && allContractors ? 
      allContractors.find(c => c.id === contractorId) || undefined : 
      undefined,
    onSuccess: (data) => {
      console.log("Successfully loaded contractor data:", data);
    },
    onError: (error) => {
      console.error("Error loading contractor data:", error);
    }
  });
  
  const isLoading = contractorsLoading || categoriesLoading || contractorLoading;
  
  // Format hours for display
  const formatHours = (hoursString: string | null) => {
    if (!hoursString) return [];
    
    try {
      // Parse JSON-like string: "Sunday: [Closed], Monday: [8 AM-5 PM], ..."
      return hoursString
        .split(', ')
        .map(dayHours => {
          const [day, hours] = dayHours.split(': ');
          return { 
            day, 
            hours: hours.replace(/[\[\]]/g, '') 
          };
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
            <a href="/">Go Home</a>
          </Button>
        </div>
      </div>
    );
  }
  
  return (
    <>
      <Helmet>
        <title>{contractor?.name || "Contractor"} - BrightPath Contractors</title>
        <meta 
          name="description" 
          content={`${contractor?.description?.substring(0, 150) || "View details about this contractor"} - Find qualified professionals on BrightPath Contractors.`} 
        />
      </Helmet>
      
      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />
        
        <main className="flex-grow py-16">
          <div className="container mx-auto px-4">
            {isLoading ? (
              <div className="flex justify-center items-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : contractor ? (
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
                            >
                              View on Google Maps
                            </a>
                          )}
                        </div>
                        
                        {/* Display address information */}
                        {contractor.location && (
                          <div className="flex items-start mb-2">
                            <MapPin className="h-5 w-5 text-gray-500 mr-2 mt-0.5" />
                            <span className="text-gray-700">{contractor.location}</span>
                          </div>
                        )}
                        
                        {/* Display phone */}
                        {contractor.phoneNumber && (
                          <div className="flex items-center mb-2">
                            <Phone className="h-5 w-5 text-gray-500 mr-2" />
                            <a href={`tel:${contractor.phoneNumber}`} className="text-primary hover:underline">
                              {contractor.phoneNumber}
                            </a>
                          </div>
                        )}
                        
                        {/* Display website */}
                        {contractor.website && (
                          <div className="flex items-center mb-2">
                            <ExternalLink className="h-5 w-5 text-gray-500 mr-2" />
                            <a 
                              href={contractor.website.startsWith('http') ? contractor.website : `https://${contractor.website}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline"
                            >
                              {contractor.website.replace(/^https?:\/\//i, '')}
                            </a>
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-4 md:mt-0 flex flex-col gap-2">
                        {/* Always display Call Now button if phone exists */}
                        {contractor.phoneNumber && (
                          <Button className="w-full bg-green-600 hover:bg-green-700" asChild>
                            <a href={`tel:${contractor.phoneNumber}`}>
                              <Phone className="h-4 w-4 mr-2" />
                              Call Now: {contractor.phoneNumber}
                            </a>
                          </Button>
                        )}
                        
                        {/* Website button */}
                        {contractor.website && (
                          <Button className="w-full" asChild>
                            <a 
                              href={contractor.website.startsWith('http') ? contractor.website : `https://${contractor.website}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <ExternalLink className="h-4 w-4 mr-2" />
                              Visit Website
                            </a>
                          </Button>
                        )}
                        
                        {/* Directions button */}
                        {(contractor.latitude && contractor.longitude) && (
                          <Button variant="outline" className="w-full" asChild>
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${contractor.latitude},${contractor.longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <MapPin className="h-4 w-4 mr-2" />
                              Get Directions
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                    
                    <Separator className="mb-6" />
                    
                    <div>
                      <h2 className="text-xl font-semibold mb-3">About</h2>
                      <p className="text-gray-700 whitespace-pre-line">
                        {contractor.description || "No description available for this contractor."}
                      </p>
                    </div>
                    
                    {contractor.amenities && (
                      <div className="mt-6">
                        <h2 className="text-xl font-semibold mb-3">Services & Amenities</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {contractor.amenities.split(',').map((amenity, index) => (
                            <div key={index} className="flex items-center">
                              <Check className="h-4 w-4 text-green-500 mr-2" />
                              <span>{amenity.trim()}</span>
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
                               ? `${contractor.city}, ${contractor.state}` 
                               : contractor.city || "Location not available")}
                          </p>
                          {(contractor.latitude && contractor.longitude) && (
                            <div className="mt-1">
                              <a
                                href={`https://www.google.com/maps/search/?api=1&query=${contractor.latitude},${contractor.longitude}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center text-sm text-primary hover:underline"
                              >
                                <MapPin className="h-3 w-3 mr-1" />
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
                                <a href={`tel:${contractor.phoneNumber}`} className="flex items-center">
                                  <Phone className="h-4 w-4 mr-2" />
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
                                >
                                  <ExternalLink className="h-4 w-4 mr-2" />
                                  <span>Visit Website</span>
                                </a>
                              </Button>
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
                            {formatHours(contractor.openingHours).map((item, index) => (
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
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Listing Details</CardTitle>
                      <CardDescription>Information about this listing</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Listed Under</span>
                          <span className="font-medium">{category?.name || 'General Contractors'}</span>
                        </div>
                        
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Verified Business</span>
                          <span className="font-medium">{contractor.isVerified ? 'Yes' : 'No'}</span>
                        </div>
                        
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Featured Listing</span>
                          <span className="font-medium">{contractor.hasActiveSubscription ? 'Yes' : 'No'}</span>
                        </div>
                        
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Rating</span>
                          <span className="font-medium flex items-center">
                            <Star className="h-3 w-3 text-yellow-400 fill-yellow-400 mr-1" />
                            {Number(contractor.rating) ? (Number(contractor.rating) / 10).toFixed(1) : "0.0"} 
                            <span className="text-gray-600 ml-1">({contractor.reviewCount || 0})</span>
                          </span>
                        </div>
                        
                        {contractor.phoneNumber && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Phone</span>
                            <span className="font-medium">
                              <a 
                                href={`tel:${contractor.phoneNumber}`} 
                                className="text-primary hover:underline flex items-center"
                              >
                                <Phone className="h-3 w-3 mr-1" />
                                {contractor.phoneNumber}
                              </a>
                            </span>
                          </div>
                        )}
                        
                        {contractor.website && (
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Website</span>
                            <span className="font-medium">
                              <a 
                                href={contractor.website.startsWith('http') ? contractor.website : `https://${contractor.website}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline flex items-center"
                              >
                                <ExternalLink className="h-3 w-3 mr-1" />
                                {new URL(contractor.website.startsWith('http') ? contractor.website : `https://${contractor.website}`).hostname.replace('www.', '')}
                              </a>
                            </span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            ) : (
              <div className="text-center py-16">
                <h1 className="text-2xl font-bold">Contractor not found</h1>
                <p className="mt-2 text-gray-600">The contractor you're looking for doesn't exist.</p>
                <Button className="mt-4" asChild>
                  <a href="/directory">Browse Directory</a>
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