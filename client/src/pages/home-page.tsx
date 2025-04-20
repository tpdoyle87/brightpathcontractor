import { Helmet } from "react-helmet";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import HeroSection from "@/components/home/hero-section";
import CategoriesSection from "@/components/home/categories-section";
import CategoriesNearMe from "@/components/home/categories-near-me";
import FeaturedContractors from "@/components/home/featured-contractors";
import HowItWorks from "@/components/home/how-it-works";
import Testimonials from "@/components/home/testimonials";
import { useQuery } from "@tanstack/react-query";
import { Category, Contractor } from "@shared/schema";
import { Loader2 } from "lucide-react";

const HomePage = () => {
  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: featuredContractors, isLoading: contractorsLoading } = useQuery<Contractor[]>({
    queryKey: ["/api/contractors/featured"],
  });

  const isLoading = categoriesLoading || contractorsLoading;

  return (
    <>
      <Helmet>
        <title>BrightPath Contractors - Find Local Contractors for Your Project</title>
        <meta name="description" content="Connect with trusted local contractors for any job, big or small. Find expert contractors in your area for your home improvement projects." />
      </Helmet>
      
      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />
        
        <main className="flex-grow">
          <HeroSection />
          
          {isLoading ? (
            <div className="flex justify-center items-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <CategoriesSection categories={categories || []} />
              <section className="py-16 bg-white">
                <div className="container mx-auto px-4">
                  <CategoriesNearMe />
                </div>
              </section>
              <FeaturedContractors contractors={featuredContractors || []} />
              <HowItWorks />
              <Testimonials />
            </>
          )}
        </main>
        
        <Footer />
      </div>
    </>
  );
};

export default HomePage;
