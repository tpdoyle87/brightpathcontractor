import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { Helmet } from "react-helmet";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft, Building2 } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";

const contractorEditSchema = z.object({
  name: z.string().min(1, "Business name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(1, "Phone number is required"),
  address: z.string().min(1, "Address is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zipcode: z.string().min(5, "Valid zip code is required"),
  categoryId: z.number().min(1, "Please select a category"),
  description: z.string().min(50, "Description must be at least 50 characters"),
  website: z.string().url("Please enter a valid website URL").or(z.literal("")),
  yearsInBusiness: z.number().min(0, "Years in business must be 0 or greater"),
  licenseNumber: z.string().optional(),
  insuranceInfo: z.string().optional(),
  servicesOffered: z.string().min(1, "Please list your services"),
});

type ContractorEditForm = z.infer<typeof contractorEditSchema>;

const ContractorDashboardEdit = () => {
  const { user, isLoading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [match, params] = useRoute("/contractor-dashboard/edit/:id");
  const contractorId = params?.id ? Number(params.id) : null;

  // Fetch contractor data
  const { data: contractor, isLoading: contractorLoading, error } = useQuery({
    queryKey: ["/api/contractors", contractorId],
    enabled: !!contractorId && !!user,
  });

  // Fetch categories
  const { data: categories } = useQuery({
    queryKey: ["/api/categories"],
    enabled: !!user,
  });

  const form = useForm<ContractorEditForm>({
    resolver: zodResolver(contractorEditSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      zipcode: "",
      categoryId: 0,
      description: "",
      website: "",
      yearsInBusiness: 0,
      licenseNumber: "",
      insuranceInfo: "",
      servicesOffered: "",
    },
  });

  // Update form when contractor data loads
  useEffect(() => {
    if (contractor) {
      form.reset({
        name: contractor.name || "",
        email: contractor.email || "",
        phone: contractor.phone || "",
        address: contractor.address || "",
        city: contractor.city || "",
        state: contractor.state || "",
        zipcode: contractor.zipcode || "",
        categoryId: contractor.categoryId || 0,
        description: contractor.description || "",
        website: contractor.website || "",
        yearsInBusiness: contractor.yearsInBusiness || 0,
        licenseNumber: contractor.licenseNumber || "",
        insuranceInfo: contractor.insuranceInfo || "",
        servicesOffered: contractor.servicesOffered || "",
      });
    }
  }, [contractor, form]);

  const updateContractorMutation = useMutation({
    mutationFn: async (data: ContractorEditForm) => {
      const res = await apiRequest("PUT", `/api/contractors/${contractorId}`, data);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Your business information has been updated.",
      });
      
      // Invalidate relevant caches
      queryClient.invalidateQueries({ queryKey: ["/api/contractors", contractorId] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/contractors"] });
      
      // Redirect back to dashboard
      navigate("/contractor-dashboard");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update business information",
        variant: "destructive",
      });
    },
  });

  if (authLoading || contractorLoading) {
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

  if (!contractor) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Contractor Not Found</h2>
          <p className="text-muted-foreground mb-4">
            The contractor you're trying to edit doesn't exist or you don't have permission to edit it.
          </p>
          <Button onClick={() => navigate("/contractor-dashboard")}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  // Check if user owns this contractor
  if (contractor.userId !== user.id) {
    navigate("/contractor-dashboard");
    return null;
  }

  const onSubmit = async (data: ContractorEditForm) => {
    await updateContractorMutation.mutateAsync(data);
  };

  return (
    <>
      <Helmet>
        <title>Edit {contractor.name} | Bright Path Contractors</title>
      </Helmet>
      
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container max-w-4xl mx-auto px-4">
          {/* Header */}
          <div className="mb-8">
            <Button 
              variant="ghost" 
              onClick={() => navigate("/contractor-dashboard")}
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
            
            <div className="text-center">
              <div className="flex items-center justify-center gap-3 mb-4">
                <Building2 className="w-8 h-8 text-primary" />
                <h1 className="text-3xl font-bold">Edit Business Listing</h1>
              </div>
              <p className="text-muted-foreground">
                Update your business information to keep your listing current and attractive to customers
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Business Information</CardTitle>
              <CardDescription>
                Update your business details, services, and contact information
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Business Name *</FormLabel>
                          <FormControl>
                            <Input placeholder="Your Business Name" {...field} />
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
                          <FormLabel>Business Category *</FormLabel>
                          <Select onValueChange={(value) => field.onChange(Number(value))} value={field.value.toString()}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {Array.isArray(categories) && categories.map((category: any) => (
                                <SelectItem key={category.id} value={category.id.toString()}>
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
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address *</FormLabel>
                          <FormControl>
                            <Input type="email" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number *</FormLabel>
                          <FormControl>
                            <Input placeholder="(555) 123-4567" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-3">
                      <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Street Address *</FormLabel>
                            <FormControl>
                              <Input placeholder="123 Main Street" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City *</FormLabel>
                          <FormControl>
                            <Input placeholder="City" {...field} />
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
                          <FormLabel>State *</FormLabel>
                          <FormControl>
                            <Input placeholder="ST" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="zipcode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Zip Code *</FormLabel>
                          <FormControl>
                            <Input placeholder="12345" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Description *</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe your business, services, and what makes you unique (minimum 50 characters)"
                            rows={4}
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="servicesOffered"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Services Offered *</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="List the specific services you provide (e.g., Kitchen remodeling, Bathroom renovation, Custom cabinets)"
                            rows={3}
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="website"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Website (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="https://yourwebsite.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="yearsInBusiness"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Years in Business</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0" 
                              placeholder="0"
                              {...field}
                              onChange={(e) => field.onChange(Number(e.target.value))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="licenseNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>License Number (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="License #12345" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="insuranceInfo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Insurance Information (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="Fully insured and bonded" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="pt-6 border-t flex gap-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => navigate("/contractor-dashboard")}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={updateContractorMutation.isPending}
                      className="flex-1"
                    >
                      {updateContractorMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Updating...
                        </>
                      ) : (
                        "Update Business Information"
                      )}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default ContractorDashboardEdit;