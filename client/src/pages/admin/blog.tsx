import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { BlogPost } from "@shared/schema";
import { Link, useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import AdminSidebar from "@/components/admin/admin-sidebar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  LogOut, 
  Plus,
  Edit,
  Trash2,
  Search,
  Calendar,
  Loader2,
  Clock,
  CheckCircle,
  FileEdit,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { format, addDays } from "date-fns";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { cn } from "@/lib/utils";



interface BlogPostResponse {
  data: BlogPost[];
  pagination: {
    totalCount: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

const AdminBlog = () => {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [deletePostId, setDeletePostId] = useState<number | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [schedulePostId, setSchedulePostId] = useState<number | null>(null);
  const [scheduledDate, setScheduledDate] = useState<Date | null>(null);
  const [activeTab, setActiveTab] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20); // Fixed to 20 most recent posts

  // Redirect if not admin
  useEffect(() => {
    if (!authLoading && (!user || !user.isAdmin)) {
      navigate("/");
    }
  }, [user, authLoading, navigate]);
  
  // Reset to page 1 when tab changes
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab]);
  
  // When page changes, refetch the data
  useEffect(() => {
    if (user?.isAdmin) {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/admin/blog", { page: currentPage, limit: itemsPerPage }] 
      });
    }
  }, [currentPage, itemsPerPage, queryClient, user?.isAdmin]);

  // Fetch all blog posts (admin access) with pagination
  const { data: blogPostsResponse, isLoading: allPostsLoading } = useQuery<BlogPostResponse>({
    queryKey: ["/api/admin/blog", { page: currentPage, limit: itemsPerPage }],
    enabled: !!user?.isAdmin,
  });
  
  // Extract the blog posts from the paginated response
  const allBlogPosts = blogPostsResponse?.data;
  
  // Fetch published blog posts
  const { data: publishedPosts, isLoading: publishedLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/admin/blog/published"],
    enabled: !!user?.isAdmin && activeTab === "published",
    queryFn: async () => {
      const posts = allBlogPosts?.filter(post => post.status === 'published') || [];
      return posts;
    }
  });
  
  // Fetch scheduled blog posts
  const { data: scheduledPosts, isLoading: scheduledLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/admin/blog/scheduled"],
    enabled: !!user?.isAdmin && activeTab === "scheduled",
  });
  
  // Fetch draft blog posts
  const { data: draftPosts, isLoading: draftLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/admin/blog/draft"],
    enabled: !!user?.isAdmin && activeTab === "draft",
  });

  const isLoading = authLoading || allPostsLoading || 
    (activeTab === "published" && publishedLoading) ||
    (activeTab === "scheduled" && scheduledLoading) ||
    (activeTab === "draft" && draftLoading);

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/blog/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blog"] });
      queryClient.invalidateQueries({ 
        queryKey: ["/api/admin/blog", { page: currentPage, limit: itemsPerPage }] 
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/published"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/scheduled"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/draft"] });
      toast({
        title: "Blog post deleted",
        description: "The blog post has been successfully deleted.",
      });
      setShowDeleteDialog(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to delete blog post: ${error.message}`,
        variant: "destructive",
      });
    },
  });
  
  // Schedule mutation
  const scheduleMutation = useMutation({
    mutationFn: async ({ id, scheduledDate }: { id: number, scheduledDate: Date }) => {
      await apiRequest("POST", `/api/admin/blog/${id}/schedule`, { scheduledDate });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blog"] });
      queryClient.invalidateQueries({ 
        queryKey: ["/api/admin/blog", { page: currentPage, limit: itemsPerPage }] 
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/published"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/scheduled"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/draft"] });
      toast({
        title: "Blog post scheduled",
        description: "The blog post has been scheduled for publication.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to schedule blog post: ${error.message}`,
        variant: "destructive",
      });
    },
  });
  
  // Publish Now mutation
  const publishNowMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("POST", `/api/admin/blog/${id}/publish`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/blog"] });
      queryClient.invalidateQueries({ 
        queryKey: ["/api/admin/blog", { page: currentPage, limit: itemsPerPage }] 
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/published"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/scheduled"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blog/draft"] });
      toast({
        title: "Blog post published",
        description: "The blog post has been published immediately.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to publish blog post: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Get the active posts based on the current tab
  const getActivePosts = () => {
    switch (activeTab) {
      case "published":
        return publishedPosts || [];
      case "scheduled":
        return scheduledPosts || [];
      case "draft":
        return draftPosts || [];
      default:
        return allBlogPosts || [];
    }
  };
  
  // Filter blog posts by search term
  const filteredPosts = getActivePosts().filter((post: BlogPost) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      post.title.toLowerCase().includes(term) ||
      post.excerpt.toLowerCase().includes(term) ||
      post.categoryName.toLowerCase().includes(term) ||
      post.authorName.toLowerCase().includes(term)
    );
  }).sort((a: BlogPost, b: BlogPost) => {
    // Sort based on appropriate date field
    if (activeTab === "scheduled" && a.scheduledAt && b.scheduledAt) {
      return new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime();
    } else if (activeTab === "published" && a.publishedAt && b.publishedAt) {
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    } else {
      // For drafts and default, sort by created date
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  // Handle delete
  const handleDelete = (id: number) => {
    setDeletePostId(id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (deletePostId) {
      deleteMutation.mutate(deletePostId);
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
        <title>Manage Blog Posts - Admin Dashboard</title>
      </Helmet>
      
      <div className="min-h-screen bg-gray-100 flex">
        <AdminSidebar activePage="blog" />
        
        <div className="flex-1 p-6 overflow-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
            <div>
              <h1 className="text-2xl font-heading font-bold mb-2">Manage Blog Posts</h1>
              <p className="text-gray-600">Create, edit, or delete blog posts</p>
            </div>
            
            <div className="mt-4 md:mt-0">
              <Link href="/admin/blog/new" className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90">
                <Plus className="h-4 w-4 mr-2" />
                <span>Create Post</span>
              </Link>
            </div>
          </div>
          
          <div className="mb-6 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                type="text"
                placeholder="Search blog posts..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid grid-cols-4 mb-4">
                <TabsTrigger value="all" className="flex items-center">
                  <FileText className="h-4 w-4 mr-2" />
                  All Posts ({allBlogPosts?.length || 0})
                </TabsTrigger>
                <TabsTrigger value="published" className="flex items-center">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Published ({allBlogPosts?.filter(p => p.status === 'published').length || 0})
                </TabsTrigger>
                <TabsTrigger value="scheduled" className="flex items-center">
                  <Clock className="h-4 w-4 mr-2" />
                  Scheduled ({allBlogPosts?.filter(p => p.status === 'scheduled').length || 0})
                </TabsTrigger>
                <TabsTrigger value="draft" className="flex items-center">
                  <FileEdit className="h-4 w-4 mr-2" />
                  Drafts ({allBlogPosts?.filter(p => p.status === 'draft').length || 0})
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          
          {filteredPosts && filteredPosts.length > 0 ? (
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Author</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPosts.map((post) => (
                    <TableRow key={post.id}>
                      <TableCell className="font-medium">
                        <div className="max-w-xs truncate">{post.title}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-primary/10 text-primary border-none font-normal">
                          {post.categoryName}
                        </Badge>
                      </TableCell>
                      <TableCell>{post.authorName}</TableCell>
                      <TableCell>
                        {post.status === 'published' && (
                          <Badge className="bg-green-100 text-green-800 border-none">
                            Published
                          </Badge>
                        )}
                        {post.status === 'scheduled' && (
                          <Badge className="bg-amber-100 text-amber-800 border-none">
                            Scheduled
                          </Badge>
                        )}
                        {post.status === 'draft' && (
                          <Badge variant="outline" className="bg-gray-100 text-gray-800 border-none">
                            Draft
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center text-gray-500 text-sm">
                          {post.status === 'published' && post.publishedAt && (
                            <>
                              <CheckCircle className="h-3 w-3 mr-1" />
                              {format(new Date(post.publishedAt), "MMM d, yyyy")}
                            </>
                          )}
                          {post.status === 'scheduled' && post.scheduledAt && (
                            <>
                              <Clock className="h-3 w-3 mr-1" />
                              {format(new Date(post.scheduledAt), "MMM d, yyyy h:mm a")}
                            </>
                          )}
                          {post.status === 'draft' && (
                            <>
                              <Calendar className="h-3 w-3 mr-1" />
                              {format(new Date(post.createdAt), "MMM d, yyyy")}
                            </>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Link href={`/blog/${post.slug}`} target="_blank" className="inline-flex items-center justify-center h-8 w-8 rounded-md hover:bg-accent">
                            <FileText className="h-4 w-4" />
                          </Link>
                          <Link href={`/admin/blog/edit/${post.id}`} className="inline-flex items-center justify-center h-8 w-8 rounded-md hover:bg-accent">
                            <Edit className="h-4 w-4" />
                          </Link>
                          {post.status === 'draft' && (
                            <>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="text-amber-500 hover:text-amber-700 hover:bg-amber-50"
                                title="Schedule for later"
                                onClick={() => {
                                  setSchedulePostId(post.id);
                                  setShowScheduleDialog(true);
                                }}
                              >
                                <Clock className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="text-green-500 hover:text-green-700 hover:bg-green-50"
                                title="Publish now"
                                onClick={() => publishNowMutation.mutate(post.id)}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          {post.status === 'scheduled' && post.scheduledAt && (
                            <>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="text-amber-500 hover:text-amber-700 hover:bg-amber-50"
                                title="Change schedule"
                                onClick={() => {
                                  setSchedulePostId(post.id);
                                  if (post.scheduledAt) {
                                    setScheduledDate(new Date(post.scheduledAt));
                                  }
                                  setShowScheduleDialog(true);
                                }}
                              >
                                <Clock className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="text-green-500 hover:text-green-700 hover:bg-green-50"
                                title="Publish now"
                                onClick={() => publishNowMutation.mutate(post.id)}
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          {post.status === 'published' && (
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="text-amber-500 hover:text-amber-700 hover:bg-amber-50"
                              title="Schedule for later"
                              onClick={() => {
                                setSchedulePostId(post.id);
                                setShowScheduleDialog(true);
                              }}
                            >
                              <Clock className="h-4 w-4" />
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleDelete(post.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
              {/* Pagination Controls */}
              {blogPostsResponse?.pagination && activeTab === "all" && (
                <div className="flex items-center justify-between px-4 py-4 border-t border-gray-200">
                  <div className="text-sm text-gray-500">
                    Showing {(blogPostsResponse.pagination.page - 1) * blogPostsResponse.pagination.limit + 1} to{' '}
                    {Math.min(
                      blogPostsResponse.pagination.page * blogPostsResponse.pagination.limit,
                      blogPostsResponse.pagination.totalCount
                    )}{' '}
                    of {blogPostsResponse.pagination.totalCount} blog posts
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span className="sr-only">Previous page</span>
                    </Button>
                    
                    <div className="text-sm font-medium">
                      Page {blogPostsResponse.pagination.page} of {blogPostsResponse.pagination.totalPages}
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, blogPostsResponse.pagination.totalPages))}
                      disabled={currentPage === blogPostsResponse.pagination.totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                      <span className="sr-only">Next page</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
              <p className="text-gray-500 mb-4">
                {searchTerm ? "No blog posts match your search." : "No blog posts available."}
              </p>
              <Link href="/admin/blog/new" className="inline-flex items-center justify-center px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90">
                <Plus className="h-4 w-4 mr-2" />
                <span>Create Your First Blog Post</span>
              </Link>
            </div>
          )}
        </div>
      </div>
      
      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this blog post? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Schedule Dialog */}
      <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Blog Post</DialogTitle>
            <DialogDescription>
              Select a date and time to publish this blog post automatically.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="flex flex-col space-y-2">
              <div className="font-medium">Publication Date</div>
              <Input
                type="datetime-local"
                value={scheduledDate ? scheduledDate.toISOString().slice(0, 16) : ""}
                onChange={(e) => {
                  if (e.target.value) {
                    setScheduledDate(new Date(e.target.value));
                  }
                }}
                min={new Date().toISOString().slice(0, 16)}
              />
              <p className="text-sm text-gray-500">
                Select a date and time in the future when this post should be published.
              </p>
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowScheduleDialog(false);
                setScheduledDate(null);
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (schedulePostId && scheduledDate) {
                  scheduleMutation.mutate({ 
                    id: schedulePostId, 
                    scheduledDate 
                  });
                  setShowScheduleDialog(false);
                  setScheduledDate(null);
                }
              }}
              disabled={!scheduledDate || scheduleMutation.isPending}
            >
              {scheduleMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Scheduling...
                </>
              ) : (
                "Schedule Publication"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminBlog;
