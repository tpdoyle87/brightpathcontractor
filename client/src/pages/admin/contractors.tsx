import { useState, useEffect, useCallback, useRef } from "react";
import { Helmet } from "react-helmet";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Contractor, Category } from "@shared/schema";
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
  Plus,
  Edit,
  Trash2,
  Star,
  Search,
  Loader2,
  Check,
  Upload,
  ChevronLeft,
  ChevronRight,
  X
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

// Pagination response interface
interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    totalCount: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}



const AdminContractors = () => {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchQuery, setSearchQuery] = useState(""); // Actual search query for API
  const [deleteContractorId, setDeleteContractorId] = useState<number | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);
  const debounceTimerRef = useRef<NodeJS.Timeout>();

  // Redirect if not admin
  useEffect(() => {
    if (!authLoading && (!user || !user.isAdmin)) {
      navigate("/");
    }
  }, [user, authLoading, navigate]);

  // Debounced search function
  const debouncedSearch = useCallback((value: string) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    debounceTimerRef.current = setTimeout(() => {
      setSearchQuery(value);
      setCurrentPage(1); // Reset to first page when searching
    }, 500);
  }, []);

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    debouncedSearch(value);
  };

  // Handle search button click
  const handleSearchClick = () => {
    setSearchQuery(searchTerm);
    setCurrentPage(1);
  };

  // Handle clear search
  const handleClearSearch = () => {
    setSearchTerm("");
    setSearchQuery("");
    setCurrentPage(1);
  };

  // Clean up debounce timer
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // Fetch data with pagination and search
  const { 
    data: contractorsResponse, 
    isLoading: contractorsLoading 
  } = useQuery<PaginatedResponse<Contractor>>({
    queryKey: ["/api/admin/contractors/search", { page: currentPage, limit: itemsPerPage, q: searchQuery }],
    queryFn: async ({ queryKey }) => {
      const [_, params] = queryKey;
      const { page, limit, q } = params as { page: number; limit: number; q: string };
      const searchParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(q && { q })
      });
      const res = await fetch(`/api/admin/contractors/search?${searchParams}`);
      if (!res.ok) throw new Error('Failed to fetch contractors');
      return res.json();
    }
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const isLoading = authLoading || contractorsLoading || categoriesLoading;
  
  // Extract contractors from paginated response
  const contractors = contractorsResponse?.data || [];

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/contractors/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/admin/contractors/search", { page: currentPage, limit: itemsPerPage, q: searchQuery }] 
      });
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
      queryClient.invalidateQueries({ 
        queryKey: ["/api/admin/contractors/search", { page: currentPage, limit: itemsPerPage, q: searchQuery }] 
      });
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
        <AdminSidebar activePage="contractors" />
        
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
            <div className="flex space-x-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                <Input
                  type="text"
                  placeholder="Search contractors by name..."
                  className="pl-10 pr-10"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSearchClick();
                    }
                  }}
                />
                {searchTerm && (
                  <button
                    onClick={handleClearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <Button 
                onClick={handleSearchClick}
                variant="outline"
                className="px-4"
              >
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </div>
            {searchQuery && (
              <div className="mt-2 text-sm text-gray-600">
                Searching for: "{searchQuery}" 
                <button
                  onClick={handleClearSearch}
                  className="ml-2 text-primary hover:underline"
                >
                  Clear search
                </button>
              </div>
            )}
          </div>
          
          {contractors && contractors.length > 0 ? (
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
                  {contractors.map((contractor) => (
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
              
              {/* Pagination Controls */}
              {contractorsResponse?.pagination && (
                <div className="flex items-center justify-between px-4 py-4 border-t border-gray-200">
                  <div className="text-sm text-gray-500">
                    Showing {(contractorsResponse.pagination.page - 1) * contractorsResponse.pagination.limit + 1} to{' '}
                    {Math.min(
                      contractorsResponse.pagination.page * contractorsResponse.pagination.limit,
                      contractorsResponse.pagination.totalCount
                    )}{' '}
                    of {contractorsResponse.pagination.totalCount} contractors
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
                      Page {contractorsResponse.pagination.page} of {contractorsResponse.pagination.totalPages}
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, contractorsResponse.pagination.totalPages))}
                      disabled={currentPage === contractorsResponse.pagination.totalPages}
                    >
                      <ChevronRight className="h-4 w-4" />
                      <span className="sr-only">Next page</span>
                    </Button>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <select
                      className="h-8 rounded-md border border-input bg-background px-3 py-1 text-sm text-primary"
                      value={itemsPerPage}
                      onChange={(e) => {
                        const newLimit = parseInt(e.target.value);
                        setItemsPerPage(newLimit);
                        setCurrentPage(1); // Reset to first page when changing limit
                      }}
                    >
                      <option value="10">10 per page</option>
                      <option value="20">20 per page</option>
                      <option value="50">50 per page</option>
                      <option value="100">100 per page</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
              <p className="text-gray-500 mb-4">
                {searchQuery ? "No contractors match your search." : "No contractors available."}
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
