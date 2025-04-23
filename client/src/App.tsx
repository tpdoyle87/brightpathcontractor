import { useState, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Helmet } from "react-helmet";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home-page";
import DirectoryPage from "@/pages/directory-page";
import ContractorPage from "@/pages/contractor-page";
import ContractorDetailPage from "@/pages/contractor-detail-page";
import CategoryNearMePage from "@/pages/category-near-me-page"; 
import BlogPage from "@/pages/blog-page";
import BlogPostPage from "@/pages/blog-post-page";
import ContactPage from "@/pages/contact-page";
import AuthPage from "@/pages/auth-page";
import ContractorListingPayment from "@/pages/contractor-listing-payment";
import PrivacyPolicy from "@/pages/privacy-policy";
import TermsOfService from "@/pages/terms-of-service";
import CookiePolicy from "@/pages/cookie-policy";
import LocationsPage from "@/pages/locations-page";
import AdminDashboard from "@/pages/admin/index";
import AdminContractors from "@/pages/admin/contractors";
import AdminBlog from "@/pages/admin/blog";
import AddEditContractor from "@/pages/admin/add-edit-contractor";
import AddEditBlog from "@/pages/admin/add-edit-blog";
import ImportContractors from "@/pages/admin/import-contractors";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/lib/protected-route";

// DefaultMetaTags component that only applies meta tags on the home page
function DefaultMetaTags() {
  const [location] = useLocation();
  
  // Only apply these meta tags on the home page
  if (location !== '/') return null;
  
  return (
    <Helmet>
      <title>BrightPath Contractors - Find Local Contractors for Your Project</title>
      <meta name="description" content="Connect with trusted local contractors for any job, big or small. Find expert contractors in your area for your home improvement projects." />
      
      {/* Google AdSense verification code */}
      <script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${import.meta.env.VITE_GOOGLE_ADSENSE_ID}`} crossOrigin="anonymous"></script>
      
      {/* Core Web Vitals & Performance optimizations */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content="https://brightpathcontractor.com/" />
      <meta property="og:title" content="BrightPath Contractor - Find Local Contractors" />
      <meta property="og:description" content="Connect with trusted local contractors for any job, big or small. Find expert contractors in your area for your home improvement projects." />
      <meta property="og:image" content="/og-image.svg" />
      
      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content="https://brightpathcontractor.com/" />
      <meta property="twitter:title" content="BrightPath Contractor - Find Local Contractors" />
      <meta property="twitter:description" content="Connect with trusted local contractors for any job, big or small. Find expert contractors in your area." />
      <meta property="twitter:image" content="/og-image.svg" />
    </Helmet>
  );
}

function Router() {
  return (
    <>
      <DefaultMetaTags />
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/directory" component={DirectoryPage} />
        <Route path="/contractor/:id" component={ContractorPage} />
        <Route path="/contractor/:slug/:name" component={ContractorDetailPage} />
        <Route path="/blog" component={BlogPage} />
        <Route path="/blog/:slug" component={BlogPostPage} />
        <Route path="/contact" component={ContactPage} />
        <Route path="/auth" component={AuthPage} />
        <ProtectedRoute path="/contractor-listing/payment" component={ContractorListingPayment} />
        
        {/* Admin Routes - Protected */}
        <ProtectedRoute path="/admin" component={AdminDashboard} adminOnly={true} />
        <ProtectedRoute path="/admin/contractors" component={AdminContractors} adminOnly={true} />
        <ProtectedRoute path="/admin/blog" component={AdminBlog} adminOnly={true} />
        <ProtectedRoute path="/admin/contractors/new" component={AddEditContractor} adminOnly={true} />
        <ProtectedRoute path="/admin/contractors/edit/:id" component={AddEditContractor} adminOnly={true} />
        <ProtectedRoute path="/admin/contractors/import" component={ImportContractors} adminOnly={true} />
        <ProtectedRoute path="/admin/blog/new" component={AddEditBlog} adminOnly={true} />
        <ProtectedRoute path="/admin/blog/edit/:id" component={AddEditBlog} adminOnly={true} />
        
        {/* Legal/Policy Pages */}
        <Route path="/privacy-policy" component={PrivacyPolicy} />
        <Route path="/terms-of-service" component={TermsOfService} />
        <Route path="/cookie-policy" component={CookiePolicy} />
        <Route path="/locations" component={LocationsPage} />
        
        {/* Category by location pages - SEO-optimized landing pages */}
        <Route path="/category/:categorySlug/:location" component={CategoryNearMePage} />
        
        {/* Fallback to 404 */}
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  const [hasError, setHasError] = useState(false);
  const [errorInfo, setErrorInfo] = useState<{message: string} | null>(null);

  useEffect(() => {
    // Global error handler for unhandled errors
    const errorHandler = (event: ErrorEvent) => {
      console.error('Unhandled error:', event.error);
      setHasError(true);
      setErrorInfo({message: event.error?.message || 'An unexpected error occurred'});
      event.preventDefault(); // Prevent default browser error handling
    };

    // Add global error handler
    window.addEventListener('error', errorHandler);

    // Cleanup
    return () => {
      window.removeEventListener('error', errorHandler);
    };
  }, []);

  // Reset error state
  const resetErrorBoundary = () => {
    setHasError(false);
    setErrorInfo(null);
    window.location.href = '/'; // Redirect to home page
  };

  // Error fallback UI
  if (hasError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gray-50">
        <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-md">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Something went wrong</h1>
          <p className="text-gray-700 mb-6">
            We're sorry, but something went wrong. Please try again or contact support if the problem persists.
          </p>
          {errorInfo && (
            <div className="bg-gray-100 p-4 rounded mb-6 overflow-auto">
              <p className="font-mono text-sm">{errorInfo.message}</p>
            </div>
          )}
          <div className="flex gap-4">
            <button
              onClick={resetErrorBoundary}
              className="bg-primary hover:bg-primary/90 text-white font-bold py-2 px-4 rounded"
            >
              Try Again
            </button>
            <a
              href="/"
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded"
            >
              Go to Homepage
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;