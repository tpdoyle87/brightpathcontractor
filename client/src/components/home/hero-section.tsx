import { useState } from "react";
import { useLocation } from "wouter";
import { Search, MapPin, ListFilter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { Category } from "@shared/schema";

const HeroSection = () => {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [searchCategoryId, setSearchCategoryId] = useState<string>("all");

  // Fetch categories from the database
  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Build query string
    const params = new URLSearchParams();
    if (searchQuery) params.append("q", searchQuery);
    if (searchLocation) params.append("location", searchLocation);
    if (searchCategoryId && searchCategoryId !== "all") params.append("category", searchCategoryId);
    
    // Navigate to directory with search parameters
    navigate(`/directory?${params.toString()}`);
  };

  return (
    <section className="relative bg-gray-900 text-white">
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="w-full h-full bg-center bg-cover bg-no-repeat opacity-30"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1504307651254-35680f356be2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&h=800&q=80')"
          }}
        ></div>
      </div>
      <div className="relative container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="font-heading font-bold text-4xl md:text-5xl mb-4">Find Expert Contractors For Your Project</h1>
          <p className="text-lg md:text-xl mb-8 opacity-90">Connect with trusted local professionals for any job, big or small</p>
          
          {/* Search Form */}
          <div className="bg-white p-4 md:p-6 rounded-lg shadow-lg">
            <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-3">
                <div className="relative">
                  <div className="w-full flex flex-col space-y-1">
                    <label htmlFor="category" className="text-sm font-medium text-left text-gray-700">Service Category</label>
                    <Select 
                      value={searchCategoryId} 
                      onValueChange={setSearchCategoryId}
                    >
                      <SelectTrigger id="category" className="w-full text-gray-900 border-gray-300 h-11">
                        <div className="flex items-center">
                          <ListFilter className="mr-2 h-4 w-4 text-gray-400" />
                          <SelectValue placeholder="All Categories" />
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories?.map((category) => (
                          <SelectItem key={category.id} value={category.id.toString()}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <div className="md:col-span-3">
                <div className="relative">
                  <div className="w-full flex flex-col space-y-1">
                    <label htmlFor="search" className="text-sm font-medium text-left text-gray-700">Search Term</label>
                    <div className="relative">
                      <Input
                        id="search"
                        type="text"
                        placeholder="What service do you need?"
                        className="pl-10 w-full h-11 border-gray-300 focus:border-primary text-gray-900"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="md:col-span-4">
                <div className="relative">
                  <div className="w-full flex flex-col space-y-1">
                    <label htmlFor="location" className="text-sm font-medium text-left text-gray-700">Location</label>
                    <div className="relative">
                      <Input
                        id="location"
                        type="text"
                        placeholder="Enter your location"
                        className="pl-10 w-full h-11 border-gray-300 focus:border-primary text-gray-900"
                        value={searchLocation}
                        onChange={(e) => setSearchLocation(e.target.value)}
                      />
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="md:col-span-2 flex items-end">
                <Button type="submit" className="w-full h-11 bg-primary hover:bg-primary/90 text-white font-heading font-medium flex items-center justify-center">
                  <Search className="mr-2 h-5 w-5" />
                  <span>Search</span>
                </Button>
              </div>
            </form>
          </div>
          
          {/* Quick Stats */}
          <div className="mt-10 grid grid-cols-2 md:grid-cols-3 gap-4 text-white">
            <div className="bg-gray-900/50 backdrop-blur-sm p-4 rounded-lg">
              <div className="font-heading font-bold text-3xl text-yellow-500">5000+</div>
              <div className="text-sm opacity-80">Local Contractors</div>
            </div>
            <div className="bg-gray-900/50 backdrop-blur-sm p-4 rounded-lg">
              <div className="font-heading font-bold text-3xl text-yellow-500">150+</div>
              <div className="text-sm opacity-80">Service Categories</div>
            </div>
            <div className="bg-gray-900/50 backdrop-blur-sm p-4 rounded-lg md:block hidden">
              <div className="font-heading font-bold text-3xl text-yellow-500">24/7</div>
              <div className="text-sm opacity-80">Support Available</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
