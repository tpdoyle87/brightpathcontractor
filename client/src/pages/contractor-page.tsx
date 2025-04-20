import { useEffect } from "react";
import { Helmet } from "react-helmet";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Contractor, Category } from "@shared/schema";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { 
  MapPin, Phone, Mail, Globe, Star, CheckCircle,
  ArrowLeft, Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { 
  Card, 
  CardContent
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const ContractorPage = () => {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const contractorId = parseInt(params.id);
  
  const { data: contractor, isLoading: contractorLoading, error } = useQuery<Contractor>({
    queryKey: [`/api/contractors/${contractorId}`],
    enabled: !isNaN(contractorId),
  });
  
  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });
  
  const isLoading = contractorLoading || categoriesLoading;
  
  // Get category name from contractor.categoryId
  const categoryName = contractor && categories
    ? categories.find(c => c.id === contractor.categoryId)?.name || "General Contractor"
    : "";
  
  // Format rating for display (e.g. 49 -> 4.9)
  const formattedRating = contractor?.rating 
    ? (contractor.rating / 10).toFixed(1)
    : "0.0";
  
  useEffect(() => {
    if (error) {
      navigate("/directory");
    }
  }, [error, navigate]);

  return (
    <>
      <Helmet>
        <title>{contractor ? `${contractor.name} - BrightPath Contractors` : "Contractor Details"}</title>
        <meta 
          name="description" 
          content={contractor?.description || "View detailed information about this contractor including services, ratings, and contact information."} 
        />
      </Helmet>
      
      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />
        
        <main className="flex-grow py-8 md:py-12">
          <div className="container mx-auto px-4">
            <Button 
              variant="ghost" 
              className="mb-6 flex items-center gap-2" 
              onClick={() => navigate("/directory")}
            >
              <ArrowLeft size={16} />
              <span>Back to Directory</span>
            </Button>
            
            {isLoading ? (
              <div className="flex justify-center items-center py-16">
                <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
              </div>
            ) : contractor ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <div className="relative h-64 md:h-80">
                      {contractor.imageUrl ? (
                        <img 
                          src={`${contractor.imageUrl}?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=600&q=80`} 
                          alt={contractor.name} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                          <span className="text-gray-400 text-lg font-medium">No image available</span>
                        </div>
                      )}
                      <div className="absolute top-4 right-4">
                        <Badge variant="secondary" className="flex items-center gap-1 px-2.5 py-1.5">
                          <Star size={14} className="fill-current" />
                          <span className="font-bold">{formattedRating}</span>
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <div className="flex flex-wrap items-center gap-3 mb-4">
                        <Badge variant="outline" className="bg-primary/10 text-primary border-none">
                          {categoryName}
                        </Badge>
                        
                        <div className="text-sm text-gray-500 flex items-center">
                          <MapPin size={14} className="mr-1" />
                          <span>{contractor.location}</span>
                        </div>
                        
                        {contractor.isVerified && (
                          <div className="text-sm text-green-600 flex items-center">
                            <CheckCircle size={14} className="mr-1" />
                            <span>Verified</span>
                          </div>
                        )}
                      </div>
                      
                      <h1 className="font-heading font-semibold text-2xl md:text-3xl mb-4">{contractor.name}</h1>
                      
                      <p className="text-gray-600 mb-6">{contractor.description}</p>
                      
                      <Separator className="my-6" />
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h2 className="font-heading font-medium text-lg mb-4">Contact Information</h2>
                          <ul className="space-y-3">
                            <li className="flex items-center">
                              <MapPin size={18} className="text-primary mr-3" />
                              <span>{contractor.location}</span>
                            </li>
                            {contractor.phoneNumber && (
                              <li className="flex items-center">
                                <Phone size={18} className="text-primary mr-3" />
                                <span>{contractor.phoneNumber}</span>
                              </li>
                            )}
                            {contractor.email && (
                              <li className="flex items-center">
                                <Mail size={18} className="text-primary mr-3" />
                                <a href={`mailto:${contractor.email}`} className="text-primary hover:underline">
                                  {contractor.email}
                                </a>
                              </li>
                            )}
                            {contractor.website && (
                              <li className="flex items-center">
                                <Globe size={18} className="text-primary mr-3" />
                                <a href={contractor.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                                  Visit Website
                                </a>
                              </li>
                            )}
                          </ul>
                        </div>
                        
                        <div>
                          <h2 className="font-heading font-medium text-lg mb-4">Ratings & Reviews</h2>
                          <div className="flex items-center gap-2 mb-2">
                            <div className="flex">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  size={18}
                                  className={`${
                                    star <= Math.round(contractor.rating / 10)
                                      ? "text-yellow-500 fill-yellow-500"
                                      : "text-gray-300"
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="font-medium">{formattedRating}</span>
                            <span className="text-gray-500">({contractor.reviewCount} reviews)</span>
                          </div>
                          
                          <p className="text-sm text-gray-500 flex items-center mt-4">
                            <Clock size={14} className="mr-1" />
                            <span>Response time: Within 24 hours</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <Card>
                    <CardContent className="pt-6">
                      <h2 className="font-heading font-medium text-lg mb-4">Request a Quote</h2>
                      <p className="text-sm text-gray-600 mb-4">
                        Interested in hiring {contractor.name}? Contact them directly to discuss your project.
                      </p>
                      
                      <div className="space-y-4">
                        {contractor.phoneNumber && (
                          <Button className="w-full" variant="outline">
                            <Phone size={16} className="mr-2" />
                            Call {contractor.phoneNumber}
                          </Button>
                        )}
                        
                        {contractor.email && (
                          <Button className="w-full">
                            <Mail size={16} className="mr-2" />
                            Email for Quote
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="mt-6">
                    <CardContent className="pt-6">
                      <h2 className="font-heading font-medium text-lg mb-4">Business Hours</h2>
                      <ul className="space-y-2 text-sm">
                        <li className="flex justify-between">
                          <span className="text-gray-600">Monday - Friday</span>
                          <span>8:00 AM - 6:00 PM</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-gray-600">Saturday</span>
                          <span>9:00 AM - 4:00 PM</span>
                        </li>
                        <li className="flex justify-between">
                          <span className="text-gray-600">Sunday</span>
                          <span>Closed</span>
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </div>
            ) : (
              <div className="text-center py-16">
                <h2 className="text-2xl font-heading font-semibold mb-4">Contractor not found</h2>
                <p className="text-gray-600 mb-6">The contractor you're looking for doesn't exist or has been removed.</p>
                <Button onClick={() => navigate("/directory")}>
                  Return to Directory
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

export default ContractorPage;
