import { useState } from "react";
import { useLocation } from "wouter";
import { Helmet } from "react-helmet";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Building2, Plus, Edit, Eye, Loader2, AlertCircle } from "lucide-react";

interface UserContractor {
  id: number;
  name: string;
  categoryName: string;
  city: string;
  state: string;
  rating: number;
  hasActiveSubscription: boolean;
  createdAt: string;
  slug: string;
  categorySlug: string;
}

const ContractorDashboard = () => {
  const { user, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();

  // Fetch user's contractors
  const { data: contractors, isLoading, error } = useQuery({
    queryKey: ["/api/user/contractors"],
    enabled: !!user,
  });

  if (authLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) {
    navigate("/auth");
    return null;
  }

  if (!user.hasActiveSubscription) {
    navigate("/contractor-listing/payment");
    return null;
  }

  return (
    <>
      <Helmet>
        <title>My Business Listings | Bright Path Contractors</title>
      </Helmet>
      
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container max-w-6xl mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Building2 className="w-8 h-8 text-primary" />
              <h1 className="text-3xl font-bold">My Business Listings</h1>
            </div>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Manage your contractor listings, view performance, and add new businesses to expand your presence.
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Listings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{contractors?.length || 0}</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Active Listings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {contractors?.filter((c: UserContractor) => c.hasActiveSubscription).length || 0}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">Average Rating</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {contractors && contractors.length > 0 
                    ? (contractors.reduce((sum: number, c: UserContractor) => sum + (c.rating || 0), 0) / contractors.length).toFixed(1)
                    : "N/A"
                  }
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Add New Listing Button */}
          <div className="flex justify-center mb-8">
            <Button 
              size="lg" 
              onClick={() => navigate("/contractor-listing/payment")}
              className="gap-2"
            >
              <Plus className="w-5 h-5" />
              Add New Business Listing ($49.99)
            </Button>
          </div>

          {/* Listings Table */}
          <Card>
            <CardHeader>
              <CardTitle>Your Business Listings</CardTitle>
              <CardDescription>
                Manage and edit your contractor listings
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : error ? (
                <div className="flex items-center justify-center py-12 text-muted-foreground">
                  <div className="text-center">
                    <AlertCircle className="h-8 w-8 mx-auto mb-3 text-red-500" />
                    <p>Failed to load your listings</p>
                    <Button variant="outline" onClick={() => window.location.reload()} className="mt-3">
                      Try Again
                    </Button>
                  </div>
                </div>
              ) : !contractors || contractors.length === 0 ? (
                <div className="text-center py-12">
                  <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-semibold mb-2">No listings yet</h3>
                  <p className="text-muted-foreground mb-6">
                    Create your first business listing to start getting customers
                  </p>
                  <Button onClick={() => navigate("/contractor-listing/payment")}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Listing
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Business Name</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {contractors.map((contractor: UserContractor) => (
                        <TableRow key={contractor.id}>
                          <TableCell className="font-medium">
                            {contractor.name}
                          </TableCell>
                          <TableCell>{contractor.categoryName}</TableCell>
                          <TableCell>{contractor.city}, {contractor.state}</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              <span className="text-sm font-medium">
                                {contractor.rating ? contractor.rating.toFixed(1) : "No reviews"}
                              </span>
                              {contractor.rating && (
                                <span className="text-yellow-500 ml-1">★</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant={contractor.hasActiveSubscription ? "default" : "secondary"}
                            >
                              {contractor.hasActiveSubscription ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => navigate(`/contractor/${contractor.categorySlug}/${contractor.slug}`)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => navigate(`/contractor-dashboard/edit/${contractor.id}`)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Help Section */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Need Help?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-2">Managing Your Listings</h4>
                  <p className="text-sm text-muted-foreground">
                    You can edit your business information, update photos, and manage your services at any time.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Multiple Listings</h4>
                  <p className="text-sm text-muted-foreground">
                    If you have multiple businesses or want to target different service areas, you can create additional listings for $49.99 each.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default ContractorDashboard;