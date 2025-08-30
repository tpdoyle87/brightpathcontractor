import { useEffect, useState } from "react";
import { Helmet } from "react-helmet";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { 
  insertContractorSchema, 
  Contractor, 
  InsertContractor, 
  Category 
} from "@shared/schema";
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
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  AtSign
} from "lucide-react";
import { FaTiktok } from "react-icons/fa";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";

// Extend schema with validation
const formSchema = insertContractorSchema.extend({
  rating: z.number().min(0).max(50).optional(),
  reviewCount: z.number().min(0).optional(),
  isVerified: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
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
          <div className={`flex items-center px-4 py-2 rounded-md text-sm ${activePage === 'dashboard' ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
            <LayoutDashboard className="h-4 w-4 mr-3" />
            <span>Dashboard</span>
          </div>
        </Link>
        <Link href="/admin/contractors">
          <div className={`flex items-center px-4 py-2 rounded-md text-sm ${activePage === 'contractors' ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
            <Users className="h-4 w-4 mr-3" />
            <span>Contractors</span>
          </div>
        </Link>
        <Link href="/admin/blog">
          <div className={`flex items-center px-4 py-2 rounded-md text-sm ${activePage === 'blog' ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'}`}>
            <FileText className="h-4 w-4 mr-3" />
            <span>Blog Posts</span>
          </div>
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

const AddEditContractor = () => {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const params = useParams<{ id: string }>();
  const isEditing = !!params.id;
  const contractorId = isEditing ? parseInt(params.id) : null;

  // Redirect if not admin
  useEffect(() => {
    if (!authLoading && (!user || !user.isAdmin)) {
      navigate("/");
    }
  }, [user, authLoading, navigate]);

  // Fetch data if editing
  const { data: contractor, isLoading: contractorLoading } = useQuery<Contractor>({
    queryKey: [`/api/contractors/${contractorId}`],
    enabled: isEditing && !!contractorId,
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const isLoading = authLoading || categoriesLoading || (isEditing && contractorLoading);

  // Create form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      categoryId: 1,
      location: "",
      city: "",
      state: "",
      phoneNumber: "",
      email: "",
      website: "",
      // Social media fields
      facebookUrl: "",
      twitterUrl: "",
      instagramUrl: "",
      youtubeUrl: "",
      tiktokUrl: "",
      // Rating fields
      rating: 0,
      reviewCount: 0,
      isVerified: false,
      isFeatured: false,
      imageUrl: "",
    },
  });

  // Update form values when contractor data is loaded
  useEffect(() => {
    if (contractor && isEditing) {
      form.reset({
        ...contractor,
        // Ensure proper types for form values
        categoryId: contractor.categoryId,
        rating: contractor.rating,
        reviewCount: contractor.reviewCount,
        isVerified: contractor.isVerified,
        isFeatured: contractor.isFeatured,
      });
    }
  }, [contractor, form, isEditing]);

  // Create mutation
  const createMutation = useMutation({
    mutationFn: async (data: InsertContractor) => {
      console.log("Making POST request to create contractor", data);
      try {
        const res = await apiRequest("POST", "/api/admin/contractors", data);
        console.log("Response status:", res.status);
        
        // Get the response as text first to see raw response
        const textResponse = await res.text();
        console.log("Raw response:", textResponse);
        
        // Parse if it's JSON
        if (textResponse && textResponse.trim()) {
          try {
            return JSON.parse(textResponse);
          } catch (e) {
            console.error("Error parsing JSON response", e);
            throw new Error(`Invalid response from server: ${textResponse}`);
          }
        } else {
          throw new Error("Empty response from server");
        }
      } catch (err) {
        console.error("Error creating contractor:", err);
        throw err;
      }
    },
    onSuccess: () => {
      console.log("Contractor created successfully");
      // Invalidate all contractor-related queries
      queryClient.invalidateQueries({ queryKey: ["/api/contractors"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/contractors/search"] });
      toast({
        title: "Contractor created",
        description: "The contractor has been successfully created.",
      });
      navigate("/admin/contractors");
    },
    onError: (error) => {
      console.error("Mutation error:", error);
      toast({
        title: "Error",
        description: `Failed to create contractor: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertContractor> }) => {
      const res = await apiRequest("PUT", `/api/admin/contractors/${id}`, data);
      return await res.json();
    },
    onSuccess: () => {
      // Invalidate all contractor-related queries
      queryClient.invalidateQueries({ queryKey: ["/api/contractors"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/contractors/search"] });
      queryClient.invalidateQueries({ queryKey: [`/api/contractors/${contractorId}`] });
      toast({
        title: "Contractor updated",
        description: "The contractor has been successfully updated.",
      });
      navigate("/admin/contractors");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to update contractor: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormValues) => {
    console.log("Form submitted with data:", data);
    console.log("Form validation state:", form.formState);
    
    if (isEditing && contractorId) {
      console.log("Updating contractor", contractorId);
      updateMutation.mutate({ id: contractorId, data });
    } else {
      console.log("Creating new contractor");
      // Add the userId to the data before submitting
      const dataWithUserId = {
        ...data,
        userId: user?.id // Use the logged-in user's ID
      };
      console.log("Creating with userId:", user?.id);
      console.log("Final data being sent:", dataWithUserId);
      createMutation.mutate(dataWithUserId as InsertContractor);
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
        <title>{isEditing ? "Edit Contractor" : "Add Contractor"} - Admin Dashboard</title>
      </Helmet>
      
      <div className="min-h-screen bg-gray-100 flex">
        <Sidebar activePage="contractors" />
        
        <div className="flex-1 p-6 overflow-auto">
          <div className="mb-8">
            <Button 
              variant="ghost" 
              className="mb-4" 
              onClick={() => navigate("/admin/contractors")}
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Back to Contractors
            </Button>
            
            <h1 className="text-2xl font-heading font-bold">
              {isEditing ? "Edit Contractor" : "Add New Contractor"}
            </h1>
            <p className="text-gray-600">
              {isEditing 
                ? "Update the contractor's information below"
                : "Fill in the details to add a new contractor to your directory"
              }
            </p>
          </div>
          
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card>
                  <CardHeader>
                    <CardTitle>Basic Information</CardTitle>
                    <CardDescription>
                      Enter the contractor's business details
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Business Name</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea 
                              {...field} 
                              rows={4}
                              placeholder="Describe the contractor's services and expertise"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="categoryId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select
                            onValueChange={(value) => field.onChange(parseInt(value))}
                            defaultValue={field.value.toString()}
                            value={field.value.toString()}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {categories?.map(category => (
                                <SelectItem 
                                  key={category.id} 
                                  value={category.id.toString()}
                                >
                                  {category.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="imageUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Image URL</FormLabel>
                          <FormControl>
                            <Input 
                              {...field} 
                              placeholder="https://images.unsplash.com/photo-123..."
                            />
                          </FormControl>
                          <FormDescription>
                            Enter a URL for the contractor's profile image
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Contact & Location</CardTitle>
                    <CardDescription>
                      Enter contact details and location information
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location (Full Address)</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="123 Main St, Portland, OR 97205" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>City</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="state"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>State</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="phoneNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="(555) 123-4567" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input {...field} type="email" placeholder="contact@example.com" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="website"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Website</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="https://example.com" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Social Media</CardTitle>
                    <CardDescription>
                      Enter the contractor's social media profiles
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <FormField
                      control={form.control}
                      name="facebookUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2">
                            <Facebook className="h-4 w-4 text-blue-600" />
                            Facebook
                          </FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="https://facebook.com/businessname" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="twitterUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2">
                            <Twitter className="h-4 w-4 text-blue-400" />
                            Twitter
                          </FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="https://twitter.com/username" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="instagramUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2">
                            <Instagram className="h-4 w-4 text-pink-600" />
                            Instagram
                          </FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="https://instagram.com/username" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="youtubeUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2">
                            <Youtube className="h-4 w-4 text-red-600" />
                            YouTube
                          </FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="https://youtube.com/channel/ID" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="tiktokUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="flex items-center gap-2">
                            <div className="h-4 w-4 flex items-center justify-center">
                              <FaTiktok className="h-3 w-3" />
                            </div>
                            TikTok
                          </FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="https://tiktok.com/@username" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Rating & Status</CardTitle>
                    <CardDescription>
                      Set rating and visibility options
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="rating"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Rating (0-50)</FormLabel>
                            <FormDescription>
                              Enter a number from 0-50 (e.g., 45 for 4.5 stars)
                            </FormDescription>
                            <FormControl>
                              <Input 
                                type="number" 
                                min={0} 
                                max={50} 
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="reviewCount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Review Count</FormLabel>
                            <FormDescription>
                              Number of reviews received
                            </FormDescription>
                            <FormControl>
                              <Input 
                                type="number" 
                                min={0} 
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="isVerified"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Verified Status</FormLabel>
                            <FormDescription>
                              Mark this contractor as verified on the platform
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="isFeatured"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>Featured Status</FormLabel>
                            <FormDescription>
                              Display this contractor in featured sections across the site
                            </FormDescription>
                          </div>
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </div>
              
              <div className="flex justify-end gap-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => navigate("/admin/contractors")}
                >
                  Cancel
                </Button>
                
                <Button
                  type="button" 
                  variant="secondary"
                  onClick={() => {
                    console.log('Debug button clicked');
                    console.log('Current form values:', form.getValues());
                    console.log('Form state:', form.formState);
                    
                    // Directly try to create without form validation
                    const data = form.getValues();
                    const dataWithUserId = {
                      ...data,
                      userId: user?.id // Use the logged-in user's ID
                    };
                    console.log('Attempting direct create with data (with userId):', dataWithUserId);
                    createMutation.mutate(dataWithUserId as InsertContractor);
                  }}
                >
                  Test Direct Create
                </Button>
                
                <Button 
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {(createMutation.isPending || updateMutation.isPending) ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {isEditing ? "Updating..." : "Creating..."}
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      {isEditing ? "Update Contractor" : "Create Contractor"}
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

export default AddEditContractor;
