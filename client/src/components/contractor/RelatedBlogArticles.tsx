import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { CalendarIcon } from 'lucide-react';
import { BlogPost } from '@shared/schema';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';

interface RelatedBlogArticlesProps {
  categoryId: number;
  categoryName?: string;
  count?: number;
}

const RelatedBlogArticles = ({ categoryId, categoryName, count = 3 }: RelatedBlogArticlesProps) => {
  const [relatedPosts, setRelatedPosts] = useState<BlogPost[]>([]);

  // Get all blog posts
  const { data: blogPosts, isLoading } = useQuery<BlogPost[]>({
    queryKey: ['/api/blog'],
  });

  // Filter blog posts by category when data is available
  useEffect(() => {
    if (blogPosts && blogPosts.length > 0 && categoryName) {
      // Filter by categoryName and ensure it's published
      const categoryPosts = blogPosts.filter(
        post => post.categoryName === categoryName && post.status === 'published'
      );

      // Sort by publish date (most recent first) and take requested count
      const sorted = [...categoryPosts].sort(
        (a, b) => new Date(b.publishedAt || 0).getTime() - new Date(a.publishedAt || 0).getTime()
      );

      setRelatedPosts(sorted.slice(0, count));
    }
  }, [blogPosts, categoryName, count]);

  // Don't render anything if there are no related posts
  if (!isLoading && (!relatedPosts || relatedPosts.length === 0)) {
    return null;
  }

  return (
    <div className="mt-8 mb-12">
      <h2 className="text-2xl font-bold mb-4">Related Articles</h2>
      {isLoading ? (
        // Loading skeleton
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array(3).fill(null).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-3 w-1/2 mb-4" />
                <Skeleton className="h-3 w-full mb-2" />
                <Skeleton className="h-3 w-full mb-2" />
                <Skeleton className="h-3 w-4/5" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {relatedPosts.map(post => (
            <Card key={post.id} className="h-full flex flex-col hover:shadow-md transition-shadow overflow-hidden">
              <CardContent className="p-0 flex-grow flex flex-col">
                {post.imageUrl && (
                  <div className="relative h-40 overflow-hidden">
                    <img 
                      src={post.imageUrl} 
                      alt={post.title} 
                      className="object-cover w-full h-full" 
                    />
                  </div>
                )}
                <div className="p-4 flex-grow flex flex-col">
                  <h3 className="text-lg font-semibold mb-2 line-clamp-2">
                    <Link href={`/blog/${post.slug}`}>
                      <a className="hover:text-primary transition-colors">{post.title}</a>
                    </Link>
                  </h3>
                  
                  {post.publishedAt && (
                    <div className="flex items-center text-sm text-gray-500 mb-2">
                      <CalendarIcon className="h-4 w-4 mr-1" />
                      <time dateTime={new Date(post.publishedAt).toISOString()}>
                        {format(new Date(post.publishedAt), 'MMM d, yyyy')}
                      </time>
                    </div>
                  )}
                  
                  <p className="text-gray-600 line-clamp-3 text-sm mb-4">
                    {post.excerpt || post.content?.substring(0, 120) + '...'}
                  </p>
                  
                  <div className="mt-auto">
                    <Link href={`/blog/${post.slug}`}>
                      <a className="text-primary hover:text-primary-dark font-medium text-sm">
                        Read article →
                      </a>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default RelatedBlogArticles;