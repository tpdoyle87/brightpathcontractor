import React from "react";
import { Helmet } from "react-helmet";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import HeroSection from "@/components/home/hero-section";
import CategoriesSection from "@/components/home/categories-section";
import FeaturedContractors from "@/components/home/featured-contractors";
import LatestBlogPosts from "@/components/home/latest-blog-posts";
import HowItWorks from "@/components/home/how-it-works";
import Testimonials from "@/components/home/testimonials";
import { useQuery } from "@tanstack/react-query";
import { Category, Contractor, BlogPost } from "@shared/schema";
import { Loader2 } from "lucide-react";

const HomePage = () => {
  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    placeholderData: [],
  });

  const { data: featuredContractors, isLoading: contractorsLoading } = useQuery<Contractor[]>({
    queryKey: ["/api/contractors/featured"],
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    placeholderData: [],
  });
  
  const { data: blogPosts, isLoading: blogPostsLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/blog"],
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    placeholderData: [],
  });

  // Set a more permissive loading state - any data available means we can render
  const isLoading = 
    (!categories || categories.length === 0) && 
    (!blogPosts || blogPosts.length === 0);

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
              {blogPosts && blogPosts.length > 0 && (
                <LatestBlogPosts posts={blogPosts} />
              )}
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
