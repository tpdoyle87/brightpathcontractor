import React, { Suspense, lazy } from "react";
import { Helmet } from "react-helmet";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import HeroSection from "@/components/home/hero-section";
import CategoriesSection from "@/components/home/categories-section";
// Lazy load non-critical components
const HowItWorks = lazy(() => import("@/components/home/how-it-works"));
const Testimonials = lazy(() => import("@/components/home/testimonials"));
const LatestBlogPosts = lazy(() => import("@/components/home/latest-blog-posts"));
const FeaturedContractors = lazy(() => import("@/components/home/featured-contractors"));
import { useQuery } from "@tanstack/react-query";
import { Category, Contractor, BlogPost } from "@shared/schema";
import { Loader2 } from "lucide-react";


const HomePage = () => {
  // Prioritize categories fetch
  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    placeholderData: [],
    meta: { priority: 2 }, // Highest priority
  });

  // Lower priority for featured contractors
  const { data: featuredContractors } = useQuery<Contractor[]>({
    queryKey: ["/api/contractors/featured"],
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    placeholderData: [],
    meta: { priority: 0 }, // Lowest priority
    enabled: categories !== undefined, // Only load after categories
  });
  
  // Load all contractors for getting overall stats
  const { data: contractors } = useQuery<Contractor[]>({
    queryKey: ["/api/contractors"],
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    placeholderData: [],
    meta: { priority: 0 }, // Lowest priority
    enabled: categories !== undefined, // Only load after categories
  });
  
  // Medium priority for blog posts
  const { data: blogPosts } = useQuery<BlogPost[]>({
    queryKey: ["/api/blog"],
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    placeholderData: [],
    meta: { priority: 1 }, // Medium priority
    enabled: categories !== undefined, // Only load after categories
  });

  // No need for loading state since we're using Suspense and fallbacks

  return (
    <>
      <Helmet>
        <title>BrightPath Contractors - Find Local Contractors for Your Project</title>
        <meta name="description" content="Connect with trusted local contractors for any job, big or small. Find expert contractors in your area for your home improvement projects." />
        
        {/* Schema.org Organization markup for better branding in search results */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "BrightPath Contractor",
            "url": "https://brightpathcontractor.com",
            "logo": "https://brightpathcontractor.com/logo.png",
            "sameAs": [
              "https://www.facebook.com/brightpathcontractor",
              "https://twitter.com/brightpathcontractor"
            ],
            "contactPoint": {
              "@type": "ContactPoint",
              "telephone": "+1-555-123-4567",
              "contactType": "customer service"
            },
            "potentialAction": {
              "@type": "SearchAction",
              "target": "https://brightpathcontractor.com/directory?q={search_term}",
              "query-input": "required name=search_term"
            }
          })}
        </script>
        
        {/* Schema.org WebSite markup to help with sitelinks searchbox */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "BrightPath Contractor",
            "url": "https://brightpathcontractor.com",
            "potentialAction": {
              "@type": "SearchAction",
              "target": "https://brightpathcontractor.com/directory?q={search_term}",
              "query-input": "required name=search_term"
            }
          })}
        </script>
        
        {/* Schema.org BreadcrumbList for homepage */}
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              {
                "@type": "ListItem",
                "position": 1,
                "name": "Home",
                "item": "https://brightpathcontractor.com"
              }
            ]
          })}
        </script>
      </Helmet>
      
      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />
        
        <main className="flex-grow">
          <HeroSection />
          
          {/* Critical content loads first */}
          <CategoriesSection categories={categories || []} />
          
          {/* Featured Contractors section */}
          {featuredContractors && featuredContractors.length > 0 && (
            <Suspense fallback={<div className="py-16 bg-gray-50"></div>}>
              <FeaturedContractors contractors={featuredContractors} />
            </Suspense>
          )}
          
          {/* Lazy-loaded content with Suspense fallbacks */}
          {blogPosts && blogPosts.length > 0 && (
            <Suspense fallback={<div className="py-16 bg-gray-50"></div>}>
              <LatestBlogPosts posts={blogPosts} />
            </Suspense>
          )}
          
          <Suspense fallback={<div className="py-16"></div>}>
            <HowItWorks />
          </Suspense>
          
          <Suspense fallback={<div className="py-16 bg-gray-50"></div>}>
            <Testimonials />
          </Suspense>
        </main>
        
        <Footer />
      </div>
    </>
  );
};

export default HomePage;
