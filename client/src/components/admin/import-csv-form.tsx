import { useState, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { UploadCloud, AlertCircle, CheckCircle2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ImportResponse {
  success: boolean;
  imported: number;
  skipped: number;
  successes: string[];
  errors: string[];
}

const ImportCSVForm = () => {
  const { toast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const [importSummary, setImportSummary] = useState<ImportResponse | null>(null);

  const importMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await apiRequest("POST", "/api/admin/import-contractors", null, {
        body: formData,
        // Don't set content-type header, let browser set it with boundary
      });
      return response.json() as Promise<ImportResponse>;
    },
    onSuccess: (data) => {
      toast({
        title: "Import Successful",
        description: `Imported ${data.imported} contractors. Skipped ${data.skipped} records.`,
      });
      setImportSummary(data);
    },
    onError: (error: Error) => {
      toast({
        title: "Import Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "text/csv" || droppedFile.name.endsWith(".csv")) {
        setFile(droppedFile);
      } else {
        toast({
          title: "Invalid File Type",
          description: "Please upload a CSV file",
          variant: "destructive",
        });
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast({
        title: "No File Selected",
        description: "Please select a CSV file to import",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append("csv", file);
    importMutation.mutate(formData);
  };

  const triggerFileInput = () => {
    inputRef.current?.click();
  };

  return (
    <Card className="w-full max-w-3xl">
      <CardHeader>
        <CardTitle>Import Contractors</CardTitle>
        <CardDescription>
          Upload a CSV file containing contractor information. Contractors with duplicate names will be skipped.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center ${
              dragActive ? "border-primary bg-primary/5" : "border-border"
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              type="file"
              ref={inputRef}
              onChange={handleFileChange}
              accept=".csv"
              className="hidden"
            />
            <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" />
            <div className="mt-4">
              <Button type="button" variant="outline" onClick={triggerFileInput}>
                Select CSV File
              </Button>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              or drag and drop your file here
            </p>
            {file && (
              <p className="mt-2 text-sm font-medium">
                Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
              </p>
            )}
          </div>

          {importMutation.isPending ? (
            <div className="flex justify-center">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"></div>
              <span className="ml-2">Importing contractors...</span>
            </div>
          ) : (
            <Button type="submit" className="w-full" disabled={!file || importMutation.isPending}>
              Import Contractors
            </Button>
          )}
        </form>

        {importSummary && (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between bg-primary/10 p-3 rounded-md">
              <div>
                <p className="font-medium">Import Summary</p>
                <p className="text-sm text-muted-foreground">
                  Successfully imported: {importSummary.imported} | Skipped: {importSummary.skipped}
                </p>
              </div>
            </div>

            {importSummary.successes.length > 0 && (
              <Alert variant="default" className="border-green-500/50 bg-green-500/10">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <AlertTitle>Successfully Imported</AlertTitle>
                <AlertDescription>
                  <ul className="mt-2 list-disc pl-5 space-y-1 text-sm">
                    {importSummary.successes.slice(0, 5).map((success, index) => (
                      <li key={index}>{success}</li>
                    ))}
                    {importSummary.successes.length > 5 && (
                      <li>...and {importSummary.successes.length - 5} more</li>
                    )}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            {importSummary.errors.length > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Skipped Records</AlertTitle>
                <AlertDescription>
                  <ul className="mt-2 list-disc pl-5 space-y-1 text-sm">
                    {importSummary.errors.slice(0, 5).map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                    {importSummary.errors.length > 5 && (
                      <li>...and {importSummary.errors.length - 5} more</li>
                    )}
                  </ul>
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <p className="text-xs text-muted-foreground">
          CSV file should include: Name, Description, Categories, Location, Phone, Rating, etc.
        </p>
      </CardFooter>
    </Card>
  );
};

export default ImportCSVForm;