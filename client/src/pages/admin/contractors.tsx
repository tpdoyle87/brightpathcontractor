import { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Contractor, Category } from "@shared/schema";
import { Link, useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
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
  Star,
  Search,
  Loader2,
  Check,
  X,
  Upload
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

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

const AdminContractors = () => {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteContractorId, setDeleteContractorId] = useState<number | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Redirect if not admin
  useEffect(() => {
    if (!authLoading && (!user || !user.isAdmin)) {
      navigate("/");
    }
  }, [user, authLoading, navigate]);

  // Fetch data
  const { data: contractors, isLoading: contractorsLoading } = useQuery<Contractor[]>({
    queryKey: ["/api/contractors"],
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const isLoading = authLoading || contractorsLoading || categoriesLoading;

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/contractors/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contractors"] });
      toast({
        title: "Contractor deleted",
        description: "The contractor has been successfully deleted.",
      });
      setShowDeleteDialog(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to delete contractor: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Toggle featured status mutation
  const toggleFeaturedMutation = useMutation({
    mutationFn: async ({ id, isFeatured }: { id: number; isFeatured: boolean }) => {
      const res = await apiRequest("PUT", `/api/admin/contractors/${id}`, { isFeatured });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/contractors"] });
      toast({
        title: "Contractor updated",
        description: "Featured status has been updated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to update contractor: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Format rating for display (e.g. 49 -> 4.9)
  const formatRating = (rating: number) => {
    return (rating / 10).toFixed(1);
  };

  // Get category name from categoryId
  const getCategoryName = (categoryId: number) => {
    if (!categories) return "";
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : "";
  };

  // Filter contractors by search term
  const filteredContractors = contractors?.filter(contractor => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      contractor.name.toLowerCase().includes(term) ||
      (contractor.location ? contractor.location.toLowerCase().includes(term) : false) ||
      getCategoryName(contractor.categoryId).toLowerCase().includes(term)
    );
  });

  // Handle delete
  const handleDelete = (id: number) => {
    setDeleteContractorId(id);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (deleteContractorId) {
      deleteMutation.mutate(deleteContractorId);
    }
  };

  // Handle toggle featured
  const handleToggleFeatured = (id: number, currentStatus: boolean) => {
    toggleFeaturedMutation.mutate({ id, isFeatured: !currentStatus });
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
        <title>Manage Contractors - Admin Dashboard</title>
      </Helmet>
      
      <div className="min-h-screen bg-gray-100 flex">
        <Sidebar activePage="contractors" />
        
        <div className="flex-1 p-6 overflow-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
            <div>
              <h1 className="text-2xl font-heading font-bold mb-2">Manage Contractors</h1>
              <p className="text-gray-600">Add, edit, or delete contractors in your directory</p>
            </div>
            
            <div className="mt-4 md:mt-0 flex space-x-2">
              <Button asChild variant="outline">
                <Link href="/admin/contractors/import">
                  <Upload className="h-4 w-4 mr-2" />
                  <span>Import CSV</span>
                </Link>
              </Button>
              <Button asChild>
                <Link href="/admin/contractors/new">
                  <Plus className="h-4 w-4 mr-2" />
                  <span>Add Contractor</span>
                </Link>
              </Button>
            </div>
          </div>
          
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                type="text"
                placeholder="Search contractors..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          {filteredContractors && filteredContractors.length > 0 ? (
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Featured</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredContractors.map((contractor) => (
                    <TableRow key={contractor.id}>
                      <TableCell className="font-medium">{contractor.name}</TableCell>
                      <TableCell>{getCategoryName(contractor.categoryId)}</TableCell>
                      <TableCell>{contractor.location}</TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500 mr-1" />
                          <span>{formatRating(contractor.rating)}</span>
                          <span className="text-gray-400 text-xs ml-1">({contractor.reviewCount})</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleFeatured(contractor.id, contractor.isFeatured)}
                          disabled={toggleFeaturedMutation.isPending}
                        >
                          {contractor.isFeatured ? (
                            <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-200 font-normal">
                              <Check className="h-3 w-3 mr-1" /> Featured
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-gray-500 hover:bg-gray-100 font-normal">
                              Not Featured
                            </Badge>
                          )}
                        </Button>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="ghost" size="icon" asChild>
                            <Link href={`/admin/contractors/edit/${contractor.id}`}>
                              <Edit className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleDelete(contractor.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
              <p className="text-gray-500 mb-4">
                {searchTerm ? "No contractors match your search." : "No contractors available."}
              </p>
              <Button asChild>
                <Link href="/admin/contractors/new">
                  <Plus className="h-4 w-4 mr-2" />
                  <span>Add Your First Contractor</span>
                </Link>
              </Button>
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
              Are you sure you want to delete this contractor? This action cannot be undone.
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
    </>
  );
};

export default AdminContractors;
