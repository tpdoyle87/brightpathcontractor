import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertContactRequestSchema, InsertContactRequest } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

const ContactForm = () => {
  const { toast } = useToast();
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  const form = useForm<InsertContactRequest>({
    resolver: zodResolver(insertContactRequestSchema),
    defaultValues: {
      businessName: "",
      email: "",
      phoneNumber: "",
      category: "",
      message: ""
    }
  });

  const mutation = useMutation({
    mutationFn: async (data: InsertContactRequest) => {
      const res = await apiRequest("POST", "/api/contact", data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Request submitted successfully",
        description: "We'll review your request and get back to you soon.",
      });
      setIsSubmitted(true);
    },
    onError: (error) => {
      toast({
        title: "Failed to submit request",
        description: error.message || "An error occurred. Please try again.",
        variant: "destructive",
      });
    }
  });

  const onSubmit = (data: InsertContactRequest) => {
    mutation.mutate(data);
  };

  if (isSubmitted) {
    return (
      <div className="text-center py-6 bg-white/10 backdrop-blur-sm rounded-lg px-4">
        <h3 className="text-xl font-heading font-semibold text-white mb-2">
          Thank You!
        </h3>
        <p className="text-white/90 mb-4">
          Your business listing request has been submitted successfully.
          Our team will review your information and contact you soon.
        </p>
        <Button 
          variant="outline"
          className="bg-transparent border-white text-white hover:bg-white/20"
          onClick={() => setIsSubmitted(false)}
        >
          Submit Another Request
        </Button>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="businessName"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input 
                  placeholder="Business Name" 
                  className="border-white/20 bg-white/10 text-white placeholder:text-white/60 focus:ring-white/30 focus:border-transparent"
                  {...field} 
                />
              </FormControl>
              <FormMessage className="text-white/90" />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input 
                  type="email" 
                  placeholder="Email Address" 
                  className="border-white/20 bg-white/10 text-white placeholder:text-white/60 focus:ring-white/30 focus:border-transparent"
                  {...field} 
                />
              </FormControl>
              <FormMessage className="text-white/90" />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="phoneNumber"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input 
                  type="tel" 
                  placeholder="Phone Number" 
                  className="border-white/20 bg-white/10 text-white placeholder:text-white/60 focus:ring-white/30 focus:border-transparent"
                  {...field} 
                />
              </FormControl>
              <FormMessage className="text-white/90" />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger className="border-white/20 bg-white/10 text-white focus:ring-white/30 focus:border-transparent">
                    <SelectValue placeholder="Select Business Category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="general">General Contractor</SelectItem>
                  <SelectItem value="electrical">Electrician</SelectItem>
                  <SelectItem value="plumbing">Plumber</SelectItem>
                  <SelectItem value="painting">Painter</SelectItem>
                  <SelectItem value="hvac">HVAC Technician</SelectItem>
                  <SelectItem value="landscaping">Landscaper</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage className="text-white/90" />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Textarea 
                  placeholder="Tell us about your business" 
                  rows={4} 
                  className="border-white/20 bg-white/10 text-white placeholder:text-white/60 focus:ring-white/30 focus:border-transparent"
                  {...field} 
                />
              </FormControl>
              <FormMessage className="text-white/90" />
            </FormItem>
          )}
        />
        
        <Button 
          type="submit" 
          className="w-full bg-white text-primary hover:bg-white/90"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit Request"
          )}
        </Button>
      </form>
    </Form>
  );
};

export default ContactForm;
