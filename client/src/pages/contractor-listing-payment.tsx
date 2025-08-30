import { useEffect, useState } from "react";
import { useStripe, Elements, PaymentElement, useElements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Helmet } from "react-helmet";
import { Redirect, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, Loader2, Lock } from "lucide-react";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
const stripeKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;
let stripePromise: ReturnType<typeof loadStripe>;

// In production, don't crash the whole app if the key is missing
if (!stripeKey) {
  console.error('Warning: Missing Stripe key: VITE_STRIPE_PUBLIC_KEY');
  // Create a dummy promise that resolves to null, allowing the app to still render
  stripePromise = Promise.resolve(null) as unknown as ReturnType<typeof loadStripe>;
} else {
  stripePromise = loadStripe(stripeKey);
}

interface ListingPaymentFormProps {
  mockPayment: {isMock: boolean, mockMessage: string} | null;
}

const ListingPaymentForm: React.FC<ListingPaymentFormProps> = ({ mockPayment }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [, navigate] = useLocation();

  const handleMockPayment = async () => {
    setIsProcessing(true);
    
    try {
      // In mock payment mode, we'll just directly activate the listing
      // The payment ID will be our mock string which the server handles specially
      await apiRequest("POST", "/api/contractors/activate-listing", {
        paymentIntentId: 'mock_pi_' + Date.now(),
      });
      
      setSucceeded(true);
      queryClient.invalidateQueries({ queryKey: ["/api/user"] });
      toast({
        title: "Listing Activated",
        description: "Your listing has been activated in maintenance mode and is now visible to users!",
      });
      
      // Redirect to dashboard after 3 seconds
      setTimeout(() => {
        navigate("/dashboard");
      }, 3000);
      
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred");
      toast({
        title: "Error",
        description: err.message || "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // If we're in mock payment mode, use the simplified flow
    if (mockPayment?.isMock) {
      await handleMockPayment();
      return;
    }

    // Normal Stripe payment flow
    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin + "/dashboard",
        },
        redirect: "if_required",
      });

      if (error) {
        setErrorMessage(error.message || "An error occurred with your payment");
        toast({
          title: "Payment Failed",
          description: error.message || "An error occurred with your payment",
          variant: "destructive",
        });
      } else if (paymentIntent && paymentIntent.status === "succeeded") {
        // Payment success, update contractor's status
        await apiRequest("POST", "/api/contractors/activate-listing", {
          paymentIntentId: paymentIntent.id,
        });
        
        setSucceeded(true);
        queryClient.invalidateQueries({ queryKey: ["/api/user"] });
        toast({
          title: "Payment Successful",
          description: "Your listing has been activated and is now visible to users!",
        });
        
        // Redirect to dashboard after 3 seconds
        setTimeout(() => {
          navigate("/dashboard");
        }, 3000);
      }
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred");
      toast({
        title: "Error",
        description: err.message || "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (succeeded) {
    // Redirect to business profile setup after a short delay
    setTimeout(() => {
      navigate("/business-profile-setup");
    }, 2000);

    return (
      <div className="flex flex-col items-center justify-center p-10 text-center">
        <CheckCircle2 className="text-green-500 w-16 h-16 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Payment Successful!</h2>
        <p className="text-muted-foreground mb-4">
          Redirecting you to complete your business profile...
        </p>
        <Button onClick={() => navigate("/business-profile-setup")}>
          Continue to Profile Setup
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <PaymentElement />
      
      {errorMessage && (
        <div className="bg-destructive/10 text-destructive p-4 rounded-md text-sm">
          {errorMessage}
        </div>
      )}
      
      <Button 
        type="submit" 
        disabled={!stripe || isProcessing} 
        className="w-full"
        size="lg"
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            Pay $49.99
          </>
        )}
      </Button>
      
      <div className="text-center text-muted-foreground text-xs flex items-center justify-center">
        <Lock className="h-3 w-3 mr-1" />
        Secure payment processed by Stripe
      </div>
    </form>
  );
};

const ContractorListingPayment = () => {
  const { user, isLoading } = useAuth();
  const [clientSecret, setClientSecret] = useState("");
  const [isCreatingIntent, setIsCreatingIntent] = useState(true);
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const [mockPayment, setMockPayment] = useState<{isMock: boolean, mockMessage: string} | null>(null);

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/auth");
      return;
    }

    // Check if contractor already has an active listing
    if (user && 'hasActiveSubscription' in user && user.hasActiveSubscription) {
      toast({
        title: "Already Active",
        description: "You already have an active listing.",
      });
      navigate("/dashboard");
      return;
    }

    // Create PaymentIntent as soon as the page loads
    const createPaymentIntent = async () => {
      try {
        setIsCreatingIntent(true);
        const res = await apiRequest("POST", "/api/create-listing-payment", { amount: 4999 }); // $49.99
        const data = await res.json();
        
        // Check if this is a mock payment intent (in production when Stripe is unavailable)
        if (data.isMock) {
          setMockPayment({
            isMock: true,
            mockMessage: data.mockMessage || "Payment service is in maintenance mode"
          });
          
          // Still set client secret for the UI flow to continue
          setClientSecret(data.clientSecret);
          
          // Show notification about maintenance mode
          toast({
            title: "Maintenance Mode",
            description: data.mockMessage || "Payment service is in maintenance mode. Your listing will still be activated.",
          });
        } else {
          // Normal flow - real Stripe payment intent
          setClientSecret(data.clientSecret);
        }
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message || "Failed to initialize payment",
          variant: "destructive",
        });
      } finally {
        setIsCreatingIntent(false);
      }
    };

    if (user && ('hasActiveSubscription' in user ? !user.hasActiveSubscription : true)) {
      createPaymentIntent();
    }
  }, [user, isLoading, navigate, toast]);

  if (isLoading || isCreatingIntent) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="text-center py-10">
        <h2 className="text-2xl font-bold mb-4">Payment Setup Failed</h2>
        <p className="text-muted-foreground mb-6">
          We couldn't initialize the payment process. Please try again or contact support.
        </p>
        <Button onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>List Your Business | Bright Path Contractors</title>
      </Helmet>
      
      <div className="container max-w-4xl py-12">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold mb-4">List Your Business</h1>
          <div className="flex items-center justify-center space-x-3 mb-2">
            <span className="text-2xl text-muted-foreground line-through">$99.99</span>
            <span className="text-4xl font-bold text-green-600">$49.99</span>
            <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">50% OFF</span>
          </div>
          <p className="text-muted-foreground">
            Limited time offer - Join our directory with a one-time payment
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Payment Details</CardTitle>
              <CardDescription>
                Complete your payment to activate your business listing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Elements stripe={stripePromise} options={{ clientSecret }}>
                <ListingPaymentForm mockPayment={mockPayment} />
              </Elements>
            </CardContent>
          </Card>
          
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Listing Benefits</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-2 shrink-0 mt-0.5" />
                    <span>Premium placement in search results</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-2 shrink-0 mt-0.5" />
                    <span>Detailed business profile with photos</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-2 shrink-0 mt-0.5" />
                    <span>Contact form for potential customers</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-2 shrink-0 mt-0.5" />
                    <span>Analytics on profile views and contacts</span>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-green-500 mr-2 shrink-0 mt-0.5" />
                    <span>One-time payment - no recurring fees</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>What's Included</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Your $49.99 payment gives you a permanent listing in our contractor directory with priority placement in search results.
                </p>
                <p className="text-sm bg-primary/10 p-3 rounded-md">
                  <strong>Note:</strong> After payment, you'll be able to complete your business profile with additional details, services, and photos.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
};

export default ContractorListingPayment;