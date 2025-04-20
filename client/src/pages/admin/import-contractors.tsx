import { useAuth } from "@/hooks/use-auth";
import { Helmet } from "react-helmet";
import { Loader2 } from "lucide-react";
import { Redirect } from "wouter";
import ImportCSVForm from "@/components/admin/import-csv-form";

const ImportContractorsPage = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-border" />
      </div>
    );
  }

  // Redirect if not logged in or not an admin
  if (!user || !user.isAdmin) {
    return <Redirect to="/auth" />;
  }

  return (
    <>
      <Helmet>
        <title>Import Contractors | Bright Path Contractors</title>
      </Helmet>
      <div className="container py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Import Contractors</h1>
          <p className="text-muted-foreground mt-2">
            Upload a CSV file to import multiple contractors at once
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          <ImportCSVForm />
          <div className="bg-muted p-6 rounded-lg mt-4">
            <h2 className="text-lg font-medium mb-4">CSV Format Requirements</h2>
            <p className="mb-4">
              The CSV file should have the following columns (column header names must match exactly):
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Name</strong> - Company name (required)</li>
                <li><strong>Description</strong> - Business description</li>
                <li><strong>Categories</strong> - Service categories</li>
                <li><strong>Fulladdress</strong> - Complete address</li>
                <li><strong>Street</strong> - Street address</li>
                <li><strong>Municipality</strong> - City and state</li>
                <li><strong>Phone</strong> - Contact phone number</li>
              </ul>
              <ul className="list-disc list-inside space-y-1">
                <li><strong>Review Count</strong> - Number of reviews</li>
                <li><strong>Average Rating</strong> - Rating (0-5)</li>
                <li><strong>Google Maps URL</strong> - Maps link</li>
                <li><strong>Latitude</strong> - GPS latitude</li>
                <li><strong>Longitude</strong> - GPS longitude</li>
                <li><strong>Website</strong> - Company website</li>
                <li><strong>Opening Hours</strong> - Business hours</li>
              </ul>
            </div>
            <div className="mt-4 p-3 bg-yellow-100 text-yellow-800 rounded-md">
              <p className="text-sm">
                <strong>Note:</strong> Contractors with duplicate names will be skipped automatically.
                If you need to import the same contractor again, you'll need to delete the existing record first.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ImportContractorsPage;