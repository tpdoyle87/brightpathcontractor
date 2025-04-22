import { Link } from "wouter";
import { BlogPost } from "@shared/schema";
import { Calendar, Clock, ArrowRight, ChevronRight } from "lucide-react";
import { format } from "date-fns";

interface LatestBlogPostsProps {
  posts: BlogPost[];
}

const LatestBlogPosts = ({ posts }: LatestBlogPostsProps) => {
  // If we have no posts or fewer than 3, we won't show this component
  if (!posts || posts.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-heading font-bold text-3xl md:text-4xl mb-4">Latest From Our Blog</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Insights, tips, and expert advice to help you make informed decisions about your home improvement projects
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {posts.slice(0, 3).map((post) => (
            <div key={post.id} className="group">
              <Link href={`/blog/${post.slug}`}>
                <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow h-full flex flex-col">
                  {post.imageUrl ? (
                    <div className="relative h-48 overflow-hidden">
                      <img 
                        src={post.imageUrl} 
                        alt={post.title} 
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="h-48 bg-primary/10 flex items-center justify-center">
                      <span className="text-primary">Blog Post</span>
                    </div>
                  )}
                  
                  <div className="p-6 flex-grow flex flex-col">
                    <div className="flex items-center text-sm text-gray-500 mb-3">
                      <div className="flex items-center mr-4">
                        <Calendar className="h-4 w-4 mr-1" />
                        <span>{post.publishedAt ? format(new Date(post.publishedAt), "MMM d, yyyy") : "Draft"}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        <span>5 min read</span>
                      </div>
                    </div>
                    
                    <h3 className="font-heading font-semibold text-xl mb-4 group-hover:text-primary transition-colors line-clamp-2">{post.title}</h3>
                    
                    <p className="text-gray-600 mb-4 flex-grow line-clamp-3">{post.excerpt}</p>
                    
                    <div className="flex items-center font-medium text-primary group-hover:text-primary/80 transition-colors mt-auto">
                      <span>Read More</span>
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
        
        <div className="text-center mt-12">
          <Link href="/blog">
            <div className="inline-flex items-center space-x-2 font-heading font-medium text-primary hover:text-primary/80 transition-colors cursor-pointer">
              <span>View all blog posts</span>
              <ChevronRight className="h-5 w-5" />
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default LatestBlogPosts;