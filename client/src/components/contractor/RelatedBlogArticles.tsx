import { Link } from "wouter";
import { BlogPost } from "@shared/schema";
import { Calendar, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface RelatedBlogArticlesProps {
  categoryName: string;
  articles: BlogPost[];
}

export const RelatedBlogArticles = ({
  categoryName,
  articles
}: RelatedBlogArticlesProps) => {
  // Define category-related keywords
  const categoryKeywords: Record<string, string[]> = {
    "Landscapers": ["landscaping", "landscape", "garden", "yard", "outdoor"],
    "Plumbers": ["plumbing", "plumber", "water", "pipe", "leak", "faucet"],
    "Electricians": ["electrical", "electric", "wiring", "power"],
    "Painters": ["painting", "paint", "wall", "color", "interior"],
    "Concrete": ["concrete", "driveway", "foundation", "patio"],
    "HVAC Technicians": ["hvac", "air conditioning", "heating", "cooling", "ventilation"],
    "Roofers": ["roof", "roofing", "shingle", "leak"],
  };

  // Get keywords for the current category
  const keywords = categoryKeywords[categoryName] || [];

  // Filter articles that match the current category keywords
  const filteredArticles = articles.filter(article => {
    // Check if any keyword is in the title, content, excerpt, or categoryName
    return keywords.some(keyword => 
      article.title.toLowerCase().includes(keyword) ||
      article.content.toLowerCase().includes(keyword) ||
      article.excerpt.toLowerCase().includes(keyword) ||
      article.categoryName.toLowerCase().includes(keyword)
    );
  });

  // Use filtered articles if available, otherwise use all articles (limited to 3)
  const relatedArticles = filteredArticles.length > 0 ? filteredArticles.slice(0, 3) : articles.slice(0, 3);

  return (
    <div className="mt-8">
      <h3 className="text-2xl font-semibold mb-4">Related Articles</h3>
      {relatedArticles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {relatedArticles.map(article => (
            <Card key={article.id} className="h-full flex flex-col">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">
                  <Link href={`/blog/${article.slug}`} className="hover:text-primary transition-colors">
                    {article.title}
                  </Link>
                </CardTitle>
                <CardDescription className="flex items-center text-xs mt-2">
                  <Calendar className="h-3 w-3 mr-1" />
                  {article.publishedAt ? format(new Date(article.publishedAt), 'MMM d, yyyy') : 'Coming soon'}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-sm text-gray-600 line-clamp-3">{article.excerpt}</p>
              </CardContent>
              <CardFooter>
                <Link href={`/blog/${article.slug}`} className="text-primary text-sm font-medium hover:underline flex items-center">
                  Read more <ChevronRight className="h-4 w-4 ml-1" />
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <p className="text-gray-600 mb-4">No related articles found.</p>
      )}
      
      <div className="mt-6 text-center">
        <Button asChild variant="outline">
          <Link href="/blog">View All Articles</Link>
        </Button>
      </div>
    </div>
  );
};