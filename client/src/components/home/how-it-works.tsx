import { Link } from "wouter";
import { Search, UserCheck, ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const HowItWorks = () => {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="font-heading font-bold text-3xl md:text-4xl mb-4">How BrightPath Works</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            We simplify the process of finding and connecting with qualified contractors for your projects
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="relative">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6" aria-hidden="true">
                <Search className="h-6 w-6 text-primary" />
              </div>
              <div className="hidden md:block absolute top-8 right-0 w-24 border-t-2 border-dashed border-gray-300" aria-hidden="true"></div>
            </div>
            <h3 className="font-heading font-semibold text-xl mb-3">1. Search & Discover</h3>
            <p className="text-gray-600">
              Browse our directory by category or search for specific services in your area
            </p>
          </div>
          
          <div className="text-center">
            <div className="relative">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6" aria-hidden="true">
                <UserCheck className="h-6 w-6 text-primary" />
              </div>
              <div className="hidden md:block absolute top-8 right-0 w-24 border-t-2 border-dashed border-gray-300" aria-hidden="true"></div>
            </div>
            <h3 className="font-heading font-semibold text-xl mb-3">2. Compare & Contact</h3>
            <p className="text-gray-600">
              Review profiles, ratings, and portfolios to find the right professional for your project
            </p>
          </div>
          
          <div className="text-center">
            <div>
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6" aria-hidden="true">
                <ClipboardCheck className="h-6 w-6 text-primary" />
              </div>
            </div>
            <h3 className="font-heading font-semibold text-xl mb-3">3. Hire & Complete</h3>
            <p className="text-gray-600">
              Connect directly with contractors and get your project done right
            </p>
          </div>
        </div>
        
        <div className="mt-16 bg-gray-50 border border-gray-200 rounded-lg p-6 md:p-8 flex flex-col md:flex-row items-center justify-between">
          <div className="mb-6 md:mb-0 md:mr-8">
            <h3 className="font-heading font-semibold text-2xl mb-2">Are you a contractor?</h3>
            <p className="text-gray-600">Join our directory to reach new customers and grow your business</p>
          </div>
          <Link href="/contact">
            <Button className="bg-yellow-500 hover:bg-yellow-600 whitespace-nowrap">
              List Your Business
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
