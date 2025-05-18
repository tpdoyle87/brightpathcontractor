import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useParams, useLocation } from "wouter";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Helmet } from "react-helmet";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save, Calendar, ChevronLeft, Sparkles, RefreshCw } from "lucide-react";
import AdminSidebar from "@/components/admin/admin-sidebar";

// Form schema
const formSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  slug: z.string().min(3, "Slug must be at least 3 characters"),
  content: z.string().min(50, "Content must be at least 50 characters"),
  excerpt: z.string().min(10, "Excerpt must be at least 10 characters"),
  publishedAt: z.string().optional(),
  categoryName: z.string().min(2, "Category name must be at least 2 characters"),
  status: z.enum(["draft", "published", "scheduled"]).default("published"),
  imageUrl: z.string().optional(),
  authorName: z.string().optional(),
  authorTitle: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

// Generate a URL-friendly slug from a string
function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const AddEditBlog = () => {
  const [, navigate] = useLocation();
  const { id } = useParams();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const blogId = id ? parseInt(id) : undefined;
  
  // Initialize the form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      slug: "",
      content: "",
      excerpt: "",
      publishedAt: new Date().toISOString(),
      categoryName: "",
      status: "draft", // Default to draft for new posts
      imageUrl: "",
      authorName: "",
      authorTitle: "",
    },
  });
  
  // Fetch blog post data if editing
  const { data: blogPost, isLoading } = useQuery({
    queryKey: ["/api/blog", blogId],
    queryFn: async () => {
      if (!blogId) return undefined;
      
      setIsEditing(true);
      const res = await apiRequest("GET", `/api/blog/${blogId}`);
      const data = await res.json();
      return data;
    },
    enabled: !!blogId, // Only run the query if blogId exists
  });
  
  // Auto-generate slug from title
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === 'title') {
        const title = value.title as string;
        if (title) {
          form.setValue('slug', generateSlug(title));
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  // Update form values when blog post data is loaded
  useEffect(() => {
    if (blogPost && isEditing) {
      form.reset({
        ...blogPost,
        // Ensure proper types for form values
        publishedAt: blogPost.publishedAt ? new Date(blogPost.publishedAt).toISOString() : new Date().toISOString(),
      });
    }
  }, [blogPost, form, isEditing]);

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: FormValues) => {
      // Convert form data to match the InsertBlogPost type expected by the API
      const apiData = {
        ...data,
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : new Date()
      };
      
      const res = await apiRequest("POST", "/api/admin/blog", apiData);
      return await res.json();
    },
    onSuccess: () => {
      // Invalidate all blog-related queries to update lists
      queryClient.invalidateQueries({ queryKey: ["/api/blog"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/published"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/scheduled"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/draft"] });
      toast({
        title: "Blog post created",
        description: "The blog post has been successfully created.",
      });
      navigate("/admin/blog");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to create blog post: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: FormValues }) => {
      // Convert form data to match the InsertBlogPost type expected by the API
      const apiData = {
        ...data,
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : new Date()
      };
      
      const res = await apiRequest("PUT", `/api/admin/blog/${id}`, apiData);
      return await res.json();
    },
    onSuccess: () => {
      // Invalidate all blog-related queries to update lists
      queryClient.invalidateQueries({ queryKey: ["/api/blog"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/published"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/scheduled"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/draft"] });
      toast({
        title: "Blog post updated",
        description: "The blog post has been successfully updated.",
      });
      navigate("/admin/blog");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to update blog post: ${error.message}`,
        variant: "destructive",
      });
    },
  });
  
  // AI content generation mutations
  
  const generateBlogContentMutation = useMutation({
    mutationFn: async (promptData: { prompt: string, category?: string }) => {
      setIsGenerating(true);
      const res = await apiRequest("POST", "/api/blog/generate", promptData);
      return await res.json();
    },
    onSuccess: (data) => {
      form.setValue("title", data.title);
      form.setValue("excerpt", data.excerpt);
      form.setValue("content", data.content);
      
      // Auto-generate slug from title
      form.setValue("slug", generateSlug(data.title));
      
      toast({
        title: "Content generated",
        description: "AI-generated content has been added to the form.",
      });
      setIsGenerating(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to generate content: ${error.message}`,
        variant: "destructive",
      });
      setIsGenerating(false);
    },
  });
  
  const generateTitleMutation = useMutation({
    mutationFn: async (promptData: { prompt: string }) => {
      const res = await apiRequest("POST", "/api/blog/generate-title", promptData);
      return await res.json();
    },
    onSuccess: (data) => {
      form.setValue("title", data.title);
      // Auto-generate slug from title
      form.setValue("slug", generateSlug(data.title));
      
      toast({
        title: "Title generated",
        description: "AI-generated title has been added to the form.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to generate title: ${error.message}`,
        variant: "destructive",
      });
    },
  });
  
  const generateExcerptMutation = useMutation({
    mutationFn: async (promptData: { prompt: string }) => {
      const res = await apiRequest("POST", "/api/blog/generate-excerpt", promptData);
      return await res.json();
    },
    onSuccess: (data) => {
      form.setValue("excerpt", data.excerpt);
      
      toast({
        title: "Excerpt generated",
        description: "AI-generated excerpt has been added to the form.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to generate excerpt: ${error.message}`,
        variant: "destructive",
      });
    },
  });
  
  const generateContentMutation = useMutation({
    mutationFn: async (promptData: { prompt: string }) => {
      const res = await apiRequest("POST", "/api/blog/generate-content", promptData);
      return await res.json();
    },
    onSuccess: (data) => {
      form.setValue("content", data.content);
      
      toast({
        title: "Content generated",
        description: "AI-generated content has been added to the form.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to generate content: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormValues) => {
    if (isEditing && blogId) {
      updateMutation.mutate({ id: blogId, data });
    } else {
      createMutation.mutate(data);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{isEditing ? "Edit Blog Post" : "Create Blog Post"} - Admin Dashboard</title>
      </Helmet>
      
      <div className="min-h-screen bg-gray-100 flex">
        <AdminSidebar activePage="blog" />
        
        <div className="flex-1 p-6 overflow-auto">
          <div className="mb-8">
            <Button 
              variant="ghost" 
              className="mb-4" 
              onClick={() => navigate("/admin/blog")}
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Back to Blog Posts
            </Button>
            
            <h1 className="text-2xl font-heading font-bold">
              {isEditing ? "Edit Blog Post" : "Create New Blog Post"}
            </h1>
            <p className="text-gray-600">
              {isEditing 
                ? "Update the blog post content below"
                : "Write a new article for your blog"
              }
            </p>
          </div>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                  {/* AI Content Generation Card */}
                  <Card className="mb-8 border-2 border-primary/20">
                    <CardHeader className="bg-primary/5">
                      <CardTitle className="flex items-center">
                        <Sparkles className="h-5 w-5 mr-2 text-primary" />
                        AI Content Generation
                      </CardTitle>
                      <CardDescription>
                        Enter a prompt to have Claude AI generate blog content for you
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <label htmlFor="ai-prompt" className="text-sm font-medium">
                          What would you like to write about?
                        </label>
                        <Textarea
                          id="ai-prompt"
                          placeholder="E.g., Write an informative article about hiring a plumber, including tips for homeowners on what to look for, questions to ask, and red flags to avoid."
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                          rows={4}
                          className="w-full"
                        />
                        <p className="text-sm text-gray-500">
                          Be specific about the topic, tone, and any particular points you'd like to include.
                        </p>
                      </div>
                      
                      {isGenerating && (
                        <Alert className="bg-primary/10 border-primary/30">
                          <Loader2 className="h-4 w-4 animate-spin text-primary mr-2" />
                          <AlertTitle>Generating content</AlertTitle>
                          <AlertDescription>
                            Claude AI is generating high-quality blog content based on your prompt. This may take 10-30 seconds.
                          </AlertDescription>
                        </Alert>
                      )}
                    </CardContent>
                    <CardFooter className="flex flex-col sm:flex-row gap-2 bg-primary/5 border-t border-primary/20">
                      <Button 
                        onClick={() => generateBlogContentMutation.mutate({ 
                          prompt, 
                          category: form.getValues().categoryName 
                        })}
                        disabled={!prompt || isGenerating || generateBlogContentMutation.isPending}
                        className="w-full sm:w-auto"
                      >
                        {(isGenerating || generateBlogContentMutation.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate Full Blog Post
                      </Button>
                      <div className="flex gap-2 w-full sm:w-auto">
                        <Button 
                          variant="outline"
                          onClick={() => generateTitleMutation.mutate({ prompt })}
                          disabled={!prompt || generateTitleMutation.isPending}
                          className="flex-1 sm:flex-none text-xs"
                        >
                          {generateTitleMutation.isPending && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                          Title Only
                        </Button>
                        <Button 
                          variant="outline"
                          onClick={() => generateExcerptMutation.mutate({ prompt })}
                          disabled={!prompt || generateExcerptMutation.isPending}
                          className="flex-1 sm:flex-none text-xs"
                        >
                          {generateExcerptMutation.isPending && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                          Excerpt Only
                        </Button>
                        <Button 
                          variant="outline"
                          onClick={() => generateContentMutation.mutate({ prompt })}
                          disabled={!prompt || generateContentMutation.isPending}
                          className="flex-1 sm:flex-none text-xs"
                        >
                          {generateContentMutation.isPending && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                          Content Only
                        </Button>
                      </div>
                    </CardFooter>
                  </Card>
                  
                  {/* Regular Content Card */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Post Content</CardTitle>
                      <CardDescription>
                        Write your blog post content
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Enter post title" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="slug"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>URL Slug</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="url-friendly-slug" />
                            </FormControl>
                            <FormDescription>
                              Will be auto-generated from title, but you can customize it
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="excerpt"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Excerpt</FormLabel>
                            <FormControl>
                              <Textarea 
                                {...field} 
                                rows={2}
                                placeholder="Brief summary of the article (appears in blog listing)"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="content"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Content</FormLabel>
                            <FormControl>
                              <Textarea 
                                {...field} 
                                rows={14}
                                placeholder="Write your article content here (HTML is supported)"
                                className="font-mono"
                              />
                            </FormControl>
                            <FormDescription>
                              You can use HTML tags for formatting (e.g., &lt;h2&gt;, &lt;p&gt;, &lt;ul&gt;, &lt;li&gt;)
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                </div>
                
                <div>
                  <Card className="mb-8">
                    <CardHeader>
                      <CardTitle>Post Details</CardTitle>
                      <CardDescription>
                        Metadata and categorization
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <FormField
                        control={form.control}
                        name="categoryName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="e.g., Hiring Guide, Tips, Planning" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="status"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Status</FormLabel>
                            <FormControl>
                              <select
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={field.value}
                                onChange={field.onChange}
                              >
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                              </select>
                            </FormControl>
                            <FormDescription>
                              Save as draft to continue editing later
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="publishedAt"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Publication Date</FormLabel>
                            <div className="relative">
                              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 h-4 w-4" />
                              <FormControl>
                                <Input 
                                  type="date" 
                                  className="pl-10"
                                  value={field.value ? new Date(field.value).toISOString().split('T')[0] : ""}
                                  onChange={(e) => {
                                    const date = e.target.value ? new Date(e.target.value) : new Date();
                                    field.onChange(date.toISOString());
                                  }}
                                />
                              </FormControl>
                            </div>
                            <FormDescription>
                              For published posts (ignored for drafts)
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="imageUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Featured Image URL</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                value={field.value || ''}
                                placeholder="https://images.unsplash.com/photo-123..."
                              />
                            </FormControl>
                            <FormDescription>
                              Enter a URL for the post's featured image
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle>Author Information</CardTitle>
                      <CardDescription>
                        Who wrote this article?
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <FormField
                        control={form.control}
                        name="authorName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Author Name</FormLabel>
                            <FormControl>
                              <Input {...field} value={field.value || ''} placeholder="e.g., Jane Smith" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="authorTitle"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Author Title</FormLabel>
                            <FormControl>
                              <Input {...field} value={field.value || ''} placeholder="e.g., Home Improvement Expert" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </CardContent>
                  </Card>
                </div>
              </div>
              
              <div className="flex justify-end gap-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => navigate("/admin/blog")}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {(createMutation.isPending || updateMutation.isPending) ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {isEditing ? "Updating..." : form.getValues("status") === "draft" ? "Saving Draft..." : "Publishing..."}
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      {isEditing 
                        ? "Update Post" 
                        : form.getValues("status") === "draft" 
                          ? "Save as Draft" 
                          : "Publish Post"
                      }
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </>
  );
};

export default AddEditBlog;