import { Link } from "wouter";
import { BlogPost } from "@shared/schema";
import { format } from "date-fns";
import { Calendar, User } from "lucide-react";

interface BlogCardProps {
  post: BlogPost;
}

const BlogCard = ({ post }: BlogCardProps) => {
  // Format date
  const formattedDate = format(new Date(post.publishedAt), "MMMM d, yyyy");

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow h-full flex flex-col">
      {post.imageUrl ? (
        <img 
          src={`${post.imageUrl}?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400&q=80`} 
          alt={post.title} 
          className="w-full h-48 object-cover"
        />
      ) : (
        <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
          <span className="text-gray-400">No image available</span>
        </div>
      )}
      <div className="p-6 flex-grow flex flex-col">
        <div className="flex items-center mb-3">
          <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs font-medium">
            {post.categoryName}
          </span>
          <span className="ml-2 text-xs text-gray-500 flex items-center">
            <Calendar className="mr-1 h-3 w-3" />
            {formattedDate}
          </span>
        </div>
        <h3 className="font-heading font-semibold text-xl mb-3">{post.title}</h3>
        <p className="text-gray-600 text-sm mb-4 flex-grow">{post.excerpt}</p>
        <div className="flex items-center mt-auto">
          <div className="h-8 w-8 rounded-full bg-gray-200 mr-3 flex items-center justify-center">
            <User className="h-4 w-4 text-gray-500" />
          </div>
          <div>
            <p className="text-sm font-medium">{post.authorName}</p>
            <p className="text-xs text-gray-500">{post.authorTitle}</p>
          </div>
        </div>
      </div>
      <div className="px-6 pb-6 pt-2">
        <Link href={`/blog/${post.slug}`}>
          <a className="text-primary font-medium hover:text-primary/80 transition-colors">
            Read Article →
          </a>
        </Link>
      </div>
    </div>
  );
};

export default BlogCard;
