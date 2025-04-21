import { useEffect } from "react";
import { Helmet } from "react-helmet";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Contractor, BlogPost, ContactRequest, Category } from "@shared/schema";
import { Link, useLocation } from "wouter";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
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
  Mail, 
  LogOut, 
  Plus,
  Edit,
  Trash2,
  Loader2,
  Settings
} from "lucide-react";
import { format } from "date-fns";
import { EmailTestForm } from "@/components/admin/email-test-form";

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
      
      <div className="absolute bottom-4 left-4 right-4">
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

const AdminDashboard = () => {
  const { user, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();

  // Redirect if not admin
  useEffect(() => {
    if (!authLoading && (!user || !user.isAdmin)) {
      navigate("/");
    }
  }, [user, authLoading, navigate]);

  // Fetch dashboard data
  const { data: contractors, isLoading: contractorsLoading } = useQuery<Contractor[]>({
    queryKey: ["/api/contractors"],
  });
  
  const { data: blogPosts, isLoading: blogPostsLoading } = useQuery<BlogPost[]>({
    queryKey: ["/api/blog"],
  });

  const { data: contactRequests, isLoading: contactRequestsLoading } = useQuery<ContactRequest[]>({
    queryKey: ["/api/admin/contact-requests"],
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const isLoading = authLoading || contractorsLoading || blogPostsLoading || contactRequestsLoading || categoriesLoading;

  // Get counts for dashboard cards
  const contractorCount = contractors?.length || 0;
  const featuredContractorCount = contractors?.filter(c => c.isFeatured).length || 0;
  const blogPostCount = blogPosts?.length || 0;
  const unreadContactRequestCount = contactRequests?.filter(c => !c.isRead).length || 0;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const recentContactRequests = contactRequests ? contactRequests.slice(0, 5) : [];
  const recentBlogPosts = blogPosts ? blogPosts.slice(0, 5) : [];

  return (
    <>
      <Helmet>
        <title>Admin Dashboard - BrightPath Contractors</title>
      </Helmet>
      
      <div className="min-h-screen bg-gray-100 flex">
        <Sidebar activePage="dashboard" />
        
        <div className="flex-1 p-6 overflow-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-heading font-bold mb-2">Dashboard</h1>
            <p className="text-gray-600">Welcome back, {user?.username}</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Total Contractors</p>
                    <p className="text-2xl font-bold">{contractorCount}</p>
                  </div>
                  <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <Users className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xs text-gray-500">
                    Including {featuredContractorCount} featured
                  </p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Categories</p>
                    <p className="text-2xl font-bold">{categories?.length || 0}</p>
                  </div>
                  <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xs text-gray-500">
                    Organized contractor specialties
                  </p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Blog Posts</p>
                    <p className="text-2xl font-bold">{blogPostCount}</p>
                  </div>
                  <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xs text-gray-500">
                    Published articles
                  </p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Contact Requests</p>
                    <p className="text-2xl font-bold">{contactRequests?.length || 0}</p>
                  </div>
                  <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <Mail className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <div className="mt-4">
                  <p className="text-xs text-gray-500">
                    {unreadContactRequestCount} unread messages
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Recent Contact Requests</CardTitle>
                    <CardDescription>Latest business listing requests</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {recentContactRequests.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Business Name</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentContactRequests.map((request) => (
                        <TableRow key={request.id}>
                          <TableCell>{request.businessName}</TableCell>
                          <TableCell>
                            {format(new Date(request.createdAt), "MMM d, yyyy")}
                          </TableCell>
                          <TableCell>
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${request.isRead ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                              {request.isRead ? 'Read' : 'Unread'}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-center py-4 text-gray-500">No contact requests yet</p>
                )}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Recent Blog Posts</CardTitle>
                    <CardDescription>Latest published articles</CardDescription>
                  </div>
                  <Button asChild>
                    <Link href="/admin/blog/new">
                      <Plus className="h-4 w-4 mr-2" />
                      <span>New Post</span>
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {recentBlogPosts.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {recentBlogPosts.map((post) => (
                        <TableRow key={post.id}>
                          <TableCell className="font-medium">{post.title}</TableCell>
                          <TableCell>
                            {format(new Date(post.publishedAt), "MMM d, yyyy")}
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button variant="ghost" size="icon" asChild>
                                <Link href={`/admin/blog/edit/${post.id}`}>
                                  <Edit className="h-4 w-4" />
                                </Link>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <p className="text-center py-4 text-gray-500">No blog posts yet</p>
                )}
              </CardContent>
            </Card>
          </div>
          
          {/* Email Testing Section */}
          <div className="mb-8">
            <h2 className="text-xl font-heading font-semibold mb-4 flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              System Settings
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <EmailTestForm />
              </div>
              <Card>
                <CardHeader>
                  <CardTitle>Email Configuration</CardTitle>
                  <CardDescription>Current email service settings</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium mb-1">Email Service Status</h3>
                      <p className="text-sm">
                        {process.env.EMAIL_USER ? (
                          <span className="text-green-600 font-medium flex items-center gap-1">
                            <span className="inline-block w-2 h-2 rounded-full bg-green-600"></span>
                            Connected to {process.env.EMAIL_HOST || 'smtp.gmail.com'}
                          </span>
                        ) : (
                          <span className="text-yellow-600 font-medium flex items-center gap-1">
                            <span className="inline-block w-2 h-2 rounded-full bg-yellow-600"></span>
                            Configuration incomplete
                          </span>
                        )}
                      </p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium mb-1">Sender Email</h3>
                      <p className="text-sm">{process.env.EMAIL_USER || 'Not configured'}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium mb-1">Default Recipient</h3>
                      <p className="text-sm">{process.env.EMAIL_RECIPIENT || 'Not configured'}</p>
                    </div>
                    <div className="pt-2">
                      <p className="text-xs text-gray-500">
                        Email configuration is managed through environment variables.
                        Use the test form to verify your settings.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;
