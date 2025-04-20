import { useState } from "react";
import { useLocation } from "wouter";
import { Search, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const HeroSection = () => {
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLocation, setSearchLocation] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Build query string
    const params = new URLSearchParams();
    if (searchQuery) params.append("q", searchQuery);
    if (searchLocation) params.append("location", searchLocation);
    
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
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="What service do you need?"
                    className="pl-10 w-full py-3 border-gray-300 focus:border-primary text-gray-900"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                </div>
              </div>
              <div className="flex-1">
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Enter your location"
                    className="pl-10 w-full py-3 border-gray-300 focus:border-primary text-gray-900"
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                  />
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                </div>
              </div>
              <Button type="submit" className="h-full bg-primary hover:bg-primary/90 text-white px-6 py-3 font-heading font-medium flex items-center justify-center">
                <Search className="mr-2 h-5 w-5" />
                <span>Search</span>
              </Button>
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
