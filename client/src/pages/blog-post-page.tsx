import { useEffect, useMemo, useRef } from "react";
import { Helmet } from "react-helmet";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { BlogPost } from "@shared/schema";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { 
  ArrowLeft, Calendar, User
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import InArticleAd from "@/components/ads/InArticleAd";
import SidebarAd from "@/components/ads/SidebarAd";

const BlogPostPage = () => {
  const params = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const { slug } = params;
  
  const { data: post, isLoading, error } = useQuery<BlogPost>({
    queryKey: [`/api/blog/slug/${slug}`],
    enabled: !!slug,
  });
  
  useEffect(() => {
    if (error) {
      navigate("/blog");
    }
  }, [error, navigate]);

  // Format date for display
  const formattedDate = post?.publishedAt
    ? format(new Date(post.publishedAt), "MMMM d, yyyy")
    : "";

  return (
    <>
      <Helmet>
        <title>{post ? `${post.title} - BrightPath Contractors Blog` : "Blog Post"}</title>
        <meta 
          name="description" 
          content={post?.excerpt || "Read this informative article about home improvement and contractor services."} 
        />
      </Helmet>
      
      <div className="min-h-screen flex flex-col bg-offwhite">
        <Header />
        
        <main className="flex-grow py-8 md:py-12">
          <div className="container mx-auto px-4">
            <Button 
              variant="ghost" 
              className="mb-6 flex items-center gap-2" 
              onClick={() => navigate("/blog")}
            >
              <ArrowLeft size={16} />
              <span>Back to Blog</span>
            </Button>
            
            {isLoading ? (
              <div className="flex justify-center items-center py-16">
                <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
              </div>
            ) : post ? (
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Main blog content - 3/4 of page width on large screens */}
                <div className="lg:col-span-3">
                  <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                    {post.imageUrl && (
                      <div className="relative h-64 md:h-80 lg:h-96">
                        <img 
                          src={`${post.imageUrl}?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=600&q=80`} 
                          alt={post.title} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    
                    <div className="p-6 md:p-8">
                      <div className="flex flex-wrap items-center gap-3 mb-4">
                        <Badge variant="outline" className="bg-primary/10 text-primary border-none">
                          {post.categoryName}
                        </Badge>
                        
                        <div className="text-sm text-gray-500 flex items-center">
                          <Calendar size={14} className="mr-1" />
                          <span>{formattedDate}</span>
                        </div>
                      </div>
                      
                      <h1 className="font-heading font-semibold text-3xl md:text-4xl mb-6">{post.title}</h1>
                      
                      <div className="flex items-center mb-8">
                        <div className="h-10 w-10 bg-gray-200 rounded-full mr-3 flex items-center justify-center">
                          <User size={16} className="text-gray-500" />
                        </div>
                        <div>
                          <p className="font-medium">{post.authorName}</p>
                          <p className="text-sm text-gray-500">{post.authorTitle}</p>
                        </div>
                      </div>
                      
                      {/* Insert top in-article ad */}
                      <InArticleAd slot="1234567890" />
                      
                      {/* Blog content with automatically injected ads */}
                      {post.content && (
                        <div className="prose max-w-none">
                          {/* Split content and insert ads after approximately every 3-4 paragraphs */}
                          {post.content.split('</p>').map((paragraph, index, array) => {
                            // Skip empty paragraphs
                            if (!paragraph.trim()) return null;
                            
                            // Add closing tag back for all except the last element (which might not be a paragraph)
                            const paragraphHtml = index < array.length - 1 
                              ? `${paragraph}</p>` 
                              : paragraph;
                            
                            return (
                              <div key={index}>
                                <div dangerouslySetInnerHTML={{ __html: paragraphHtml }} />
                                
                                {/* Add an ad after every 3-4 paragraphs */}
                                {index > 0 && (index + 1) % 4 === 0 && index < array.length - 2 && (
                                  <InArticleAd 
                                    slot="1234567891" 
                                    key={`ad-${index}`} 
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                      
                      {/* Insert bottom in-article ad */}
                      <InArticleAd slot="1234567892" />
                    </div>
                  </div>
                </div>
                
                {/* Sidebar - 1/4 of page width on large screens */}
                <div className="lg:col-span-1">
                  <div className="sticky top-24">
                    <SidebarAd slot="1234567893" />
                    
                    {/* Related Posts Section */}
                    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                      <h3 className="font-heading font-semibold text-lg mb-4">Related Articles</h3>
                      <ul className="space-y-4">
                        <li>
                          <a href="/blog" className="text-primary hover:underline">
                            Check out our blog homepage for more articles
                          </a>
                        </li>
                      </ul>
                    </div>
                    
                    <SidebarAd slot="1234567894" />
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-16">
                <h2 className="text-2xl font-heading font-semibold mb-4">Blog post not found</h2>
                <p className="text-gray-600 mb-6">The post you're looking for doesn't exist or has been removed.</p>
                <Button onClick={() => navigate("/blog")}>
                  Return to Blog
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

export default BlogPostPage;
