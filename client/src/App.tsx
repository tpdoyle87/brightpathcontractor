import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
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
import AdminDashboard from "@/pages/admin/index";
import AdminContractors from "@/pages/admin/contractors";
import AdminBlog from "@/pages/admin/blog";
import AddEditContractor from "@/pages/admin/add-edit-contractor";
import AddEditBlog from "@/pages/admin/add-edit-blog";
import ImportContractors from "@/pages/admin/import-contractors";
import { AuthProvider } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/lib/protected-route";

function Router() {
  return (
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
      
      {/* Category near me pages - must come after admin routes to avoid conflicting patterns */}
      <Route path="/:category([a-z\-]+)-near-me" component={CategoryNearMePage} />
      
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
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
