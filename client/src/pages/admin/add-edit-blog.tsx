import { useEffect, useState } from "react";
import { Helmet } from "react-helmet";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { insertBlogPostSchema, BlogPost, InsertBlogPost } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  LogOut, 
  ChevronLeft,
  Loader2,
  Save,
  Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { format } from "date-fns";

// Define a special type for the form to handle the date as a string 
// which will be converted to a Date when submitting
const formSchema = insertBlogPostSchema.extend({
  publishedAt: z.string().refine(value => {
    try {
      new Date(value);
      return true;
    } catch {
      return false;
    }
  }, {
    message: "Invalid date format"
  })
});

type FormValues = z.infer<typeof formSchema>;

const Sidebar = ({ activePage = "dashboard" }: { activePage?: string }) => {
  const { logoutMutation } = useAuth();
  const [, navigate] = useLocation();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        navigate("/auth");
      }
    });
  };

  return (
    <div className="bg-white border-r border-gray-200 w-64 p-4 hidden md:block">
      <div className="mb-8">
        <h1 className="text-xl font-heading font-bold text-primary mb-2">Admin Dashboard</h1>
        <p className="text-sm text-gray-500">Manage your website content</p>
      </div>
      
      <nav className="space-y-1">
        <Link href="/admin">
          <a className={`flex items-center px-4 py-2 rounded-md text-sm ${activePage === 'dashboard' ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
            <LayoutDashboard className="h-4 w-4 mr-3" />
            <span>Dashboard</span>
          </a>
        </Link>
        <Link href="/admin/contractors">
          <a className={`flex items-center px-4 py-2 rounded-md text-sm ${activePage === 'contractors' ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
            <Users className="h-4 w-4 mr-3" />
            <span>Contractors</span>
          </a>
        </Link>
        <Link href="/admin/blog">
          <a className={`flex items-center px-4 py-2 rounded-md text-sm ${activePage === 'blog' ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
            <FileText className="h-4 w-4 mr-3" />
            <span>Blog Posts</span>
          </a>
        </Link>
      </nav>
      
      <div className="mt-8">
        <Button 
          variant="outline" 
          className="w-full flex items-center" 
          onClick={handleLogout}
          disabled={logoutMutation.isPending}
        >
          {logoutMutation.isPending ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <LogOut className="h-4 w-4 mr-2" />
          )}
          <span>Log Out</span>
        </Button>
      </div>
    </div>
  );
};

const AddEditBlog = () => {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const params = useParams<{ id: string }>();
  const isEditing = !!params.id;
  const blogId = isEditing ? parseInt(params.id) : null;

  // Redirect if not admin
  useEffect(() => {
    if (!authLoading && (!user || !user.isAdmin)) {
      navigate("/");
    }
  }, [user, authLoading, navigate]);

  // Fetch data if editing
  const { data: blogPost, isLoading: blogPostLoading } = useQuery<BlogPost>({
    queryKey: [`/api/blog/${blogId}`],
    enabled: isEditing && !!blogId,
  });

  const isLoading = authLoading || (isEditing && blogPostLoading);

  // Create form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      slug: "",
      content: "",
      excerpt: "",
      categoryName: "",
      authorName: "",
      authorTitle: "",
      publishedAt: new Date().toISOString(),
      imageUrl: "",
    },
  });

  // Generate slug from title
  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  // Auto-generate slug when title changes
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
        publishedAt: new Date(data.publishedAt)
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
        publishedAt: new Date(data.publishedAt)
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
        <Sidebar activePage="blog" />
        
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
                              <Input {...field} placeholder="e.g., Jane Smith" />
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
                              <Input {...field} placeholder="e.g., Home Improvement Expert" />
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
                      {isEditing ? "Updating..." : "Publishing..."}
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      {isEditing ? "Update Post" : "Publish Post"}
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
