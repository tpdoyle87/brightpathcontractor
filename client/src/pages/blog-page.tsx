import { useState } from "react";
import { Helmet } from "react-helmet";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import BlogCard from "@/components/blog/blog-card";
import { useQuery } from "@tanstack/react-query";
import { BlogPost } from "@shared/schema";
import { Loader2 } from "lucide-react";
import AdSenseAd from "@/components/ads/AdSenseAd";

const BlogPage = () => {
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  
  const { data: blogPosts, isLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/blog"],
  });
  
  // Extract unique categories from blog posts
  const categories = blogPosts
    ? Array.from(new Set(blogPosts.map(post => post.categoryName)))
    : [];
  
  // Filter blog posts by category
  const filteredPosts = categoryFilter
    ? blogPosts?.filter(post => post.categoryName === categoryFilter)
    : blogPosts;

  return (
    <>
      <Helmet>
        <title>Blog - BrightPath Contractors</title>
        <meta name="description" content="Read the latest articles, tips and insights about home improvement, renovation projects, and working with contractors." />
      </Helmet>
      
      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />
        
        <main className="flex-grow py-16">
          <section className="container mx-auto px-4">
            {/* Top horizontal ad banner */}
            <div className="mb-8">
              <div className="text-xs text-gray-500 mb-1 text-center">Advertisement</div>
              <AdSenseAd 
                slot="1234567895" 
                format="horizontal"
                className="min-h-[90px] w-full"
              />
            </div>
            
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
              <div>
                <h1 className="font-heading font-bold text-3xl md:text-4xl mb-2">
                  Latest From Our Blog
                </h1>
                <p className="text-gray-600">
                  Insights, tips, and advice for home improvement projects
                </p>
              </div>
              
              <div className="mt-4 md:mt-0">
                <select
                  className="pl-4 pr-10 py-2 bg-white border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none transition-colors"
                  value={categoryFilter || ""}
                  onChange={(e) => setCategoryFilter(e.target.value || null)}
                >
                  <option value="">All Categories</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            {isLoading ? (
              <div className="flex justify-center items-center py-16">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredPosts && filteredPosts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredPosts.map((post, index) => (
                  <>
                    <BlogCard key={post.id} post={post} />
                    
                    {/* Insert ad after every 5th post (only on desktop) */}
                    {(index + 1) % 6 === 0 && (
                      <div key={`ad-${index}`} className="hidden lg:block col-span-3 my-4">
                        <div className="text-xs text-gray-500 mb-1 text-center">Advertisement</div>
                        <AdSenseAd 
                          slot="1234567896" 
                          className="min-h-[200px] w-full"
                        />
                      </div>
                    )}
                  </>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <h3 className="text-2xl font-heading font-semibold mb-4">No blog posts found</h3>
                <p className="text-gray-600 mb-6">
                  {categoryFilter
                    ? `There are no blog posts in the ${categoryFilter} category.`
                    : "Check back soon for new articles!"}
                </p>
              </div>
            )}
            
            {/* Bottom horizontal ad banner */}
            {filteredPosts && filteredPosts.length > 0 && (
              <div className="mt-12">
                <div className="text-xs text-gray-500 mb-1 text-center">Advertisement</div>
                <AdSenseAd 
                  slot="1234567897" 
                  format="horizontal"
                  className="min-h-[90px] w-full"
                />
              </div>
            )}
          </section>
        </main>
        
        <Footer />
      </div>
    </>
  );
};

export default BlogPage;
