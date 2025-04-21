import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

// UI components
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2, CheckCircle, AlertCircle, MailCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const emailTestSchema = z.object({
  to: z.string().email({ message: "Please enter a valid email address" }),
});

type EmailTestFormValues = z.infer<typeof emailTestSchema>;

export function EmailTestForm() {
  const [emailStatus, setEmailStatus] = useState<"idle" | "success" | "error" | "pending">("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");
  
  const form = useForm<EmailTestFormValues>({
    resolver: zodResolver(emailTestSchema),
    defaultValues: {
      to: "",
    },
  });
  
  // Mutation for sending a test email
  const testEmailMutation = useMutation({
    mutationFn: async (data: EmailTestFormValues) => {
      const res = await apiRequest("POST", "/api/admin/email/test", data);
      return await res.json();
    },
    onSuccess: () => {
      setEmailStatus("success");
      setStatusMessage("Test email sent successfully! Please check your inbox.");
    },
    onError: (error: Error) => {
      setEmailStatus("error");
      setStatusMessage(`Failed to send test email: ${error.message}`);
    },
  });
  
  // Mutation for verifying SMTP connection
  const verifyConnectionMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/admin/email/verify");
      return await res.json();
    },
    onSuccess: (data) => {
      if (data.success) {
        setEmailStatus("success");
        setStatusMessage("SMTP connection verified successfully!");
      } else {
        setEmailStatus("error");
        setStatusMessage(`SMTP verification failed: ${data.message || "Unknown error"}`);
      }
    },
    onError: (error: Error) => {
      setEmailStatus("error");
      setStatusMessage(`SMTP verification failed: ${error.message}`);
    },
  });
  
  // Get email configuration status
  const configStatusMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("GET", "/api/admin/email/config");
      return await res.json();
    },
    onSuccess: (data) => {
      if (data.configured) {
        setEmailStatus("success");
        setStatusMessage("Email service is properly configured");
      } else {
        setEmailStatus("error");
        setStatusMessage(`Email configuration incomplete: ${data.errors.join(", ")}`);
      }
    },
    onError: (error: Error) => {
      setEmailStatus("error");
      setStatusMessage(`Failed to check email configuration: ${error.message}`);
    },
  });
  
  const onSubmit = (data: EmailTestFormValues) => {
    setEmailStatus("pending");
    setStatusMessage("Sending test email...");
    testEmailMutation.mutate(data);
  };
  
  const checkConnection = () => {
    setEmailStatus("pending");
    setStatusMessage("Verifying SMTP connection...");
    verifyConnectionMutation.mutate();
  };
  
  const checkConfig = () => {
    setEmailStatus("pending");
    setStatusMessage("Checking email configuration...");
    configStatusMutation.mutate();
  };
  
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MailCheck className="h-5 w-5" />
          Email Service Test
        </CardTitle>
        <CardDescription>
          Test your email service configuration by sending a test email
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {emailStatus !== "idle" && (
          <Alert
            variant={emailStatus === "success" ? "default" : emailStatus === "error" ? "destructive" : "default"}
            className="mb-4"
          >
            {emailStatus === "success" && <CheckCircle className="h-4 w-4" />}
            {emailStatus === "error" && <AlertCircle className="h-4 w-4" />}
            {emailStatus === "pending" && <Loader2 className="h-4 w-4 animate-spin" />}
            <AlertTitle>
              {emailStatus === "success" ? "Success" : emailStatus === "error" ? "Error" : "Processing"}
            </AlertTitle>
            <AlertDescription>{statusMessage}</AlertDescription>
          </Alert>
        )}
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="to"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Recipient Email</FormLabel>
                  <FormControl>
                    <Input placeholder="test@example.com" {...field} />
                  </FormControl>
                  <FormDescription>
                    Enter an email address to receive the test message
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex flex-col gap-2">
              <Button 
                type="submit" 
                disabled={testEmailMutation.isPending}
                className="w-full"
              >
                {testEmailMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Send Test Email
              </Button>
              
              <div className="grid grid-cols-2 gap-2 mt-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={checkConfig}
                  disabled={configStatusMutation.isPending}
                >
                  {configStatusMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Check Config
                </Button>
                
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={checkConnection}
                  disabled={verifyConnectionMutation.isPending}
                >
                  {verifyConnectionMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Verify Connection
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </CardContent>
      
      <CardFooter className="flex flex-col text-xs text-muted-foreground">
        <p>Email settings configured via environment variables.</p>
        <p>Contact admin if you need to update the configuration.</p>
      </CardFooter>
    </Card>
  );
}