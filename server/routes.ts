import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { 
  insertContractorSchema,
  insertBlogPostSchema,
  insertContactRequestSchema
} from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import csvParser from "csv-parser";
import path from "path";
import fs from "fs";
import { Readable } from "stream";

export async function registerRoutes(app: Express): Promise<Server> {
  // sets up /api/register, /api/login, /api/logout, /api/user
  setupAuth(app);
  
  // Set up multer for file upload
  const upload = multer({
    dest: 'uploads/',
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max file size
    fileFilter: (req, file, cb) => {
      const filetypes = /csv/;
      const mimetype = filetypes.test(file.mimetype);
      const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
      
      if (mimetype && extname) {
        return cb(null, true);
      }
      cb(new Error("Only CSV files are allowed"));
    }
  });

  // API routes
  // Categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  app.get("/api/categories/:id", async (req, res) => {
    try {
      const category = await storage.getCategory(Number(req.params.id));
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json(category);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch category" });
    }
  });

  // Contractors
  app.get("/api/contractors", async (req, res) => {
    try {
      const contractors = await storage.getContractors();
      res.json(contractors);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contractors" });
    }
  });

  app.get("/api/contractors/featured", async (req, res) => {
    try {
      const featuredContractors = await storage.getFeaturedContractors();
      res.json(featuredContractors);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch featured contractors" });
    }
  });

  app.get("/api/contractors/:id", async (req, res) => {
    try {
      const contractor = await storage.getContractor(Number(req.params.id));
      if (!contractor) {
        return res.status(404).json({ error: "Contractor not found" });
      }
      res.json(contractor);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contractor" });
    }
  });

  app.get("/api/contractors/category/:categoryId", async (req, res) => {
    try {
      const contractors = await storage.getContractorsByCategory(Number(req.params.categoryId));
      res.json(contractors);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contractors by category" });
    }
  });

  app.get("/api/search", async (req, res) => {
    try {
      const query = req.query.q as string || '';
      const location = req.query.location as string || '';
      const contractors = await storage.searchContractors(query, location);
      res.json(contractors);
    } catch (error) {
      res.status(500).json({ error: "Failed to search contractors" });
    }
  });

  // Blog posts
  app.get("/api/blog", async (req, res) => {
    try {
      const posts = await storage.getBlogPosts();
      res.json(posts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch blog posts" });
    }
  });

  app.get("/api/blog/:id", async (req, res) => {
    try {
      const post = await storage.getBlogPost(Number(req.params.id));
      if (!post) {
        return res.status(404).json({ error: "Blog post not found" });
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch blog post" });
    }
  });

  app.get("/api/blog/slug/:slug", async (req, res) => {
    try {
      const post = await storage.getBlogPostBySlug(req.params.slug);
      if (!post) {
        return res.status(404).json({ error: "Blog post not found" });
      }
      res.json(post);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch blog post" });
    }
  });

  // Contact request
  app.post("/api/contact", async (req, res) => {
    try {
      const validatedData = insertContactRequestSchema.parse(req.body);
      const contactRequest = await storage.createContactRequest(validatedData);
      res.status(201).json(contactRequest);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create contact request" });
    }
  });

  // Admin routes (protected)
  // Contractors
  app.post("/api/admin/contractors", async (req, res) => {
    try {
      const validatedData = insertContractorSchema.parse(req.body);
      const contractor = await storage.createContractor(validatedData);
      res.status(201).json(contractor);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create contractor" });
    }
  });

  app.put("/api/admin/contractors/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const validatedData = insertContractorSchema.partial().parse(req.body);
      const contractor = await storage.updateContractor(id, validatedData);
      
      if (!contractor) {
        return res.status(404).json({ error: "Contractor not found" });
      }
      
      res.json(contractor);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update contractor" });
    }
  });

  app.delete("/api/admin/contractors/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const success = await storage.deleteContractor(id);
      
      if (!success) {
        return res.status(404).json({ error: "Contractor not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete contractor" });
    }
  });

  // Blog posts
  app.post("/api/admin/blog", async (req, res) => {
    try {
      const validatedData = insertBlogPostSchema.parse(req.body);
      const post = await storage.createBlogPost(validatedData);
      res.status(201).json(post);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create blog post" });
    }
  });

  app.put("/api/admin/blog/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const validatedData = insertBlogPostSchema.partial().parse(req.body);
      const post = await storage.updateBlogPost(id, validatedData);
      
      if (!post) {
        return res.status(404).json({ error: "Blog post not found" });
      }
      
      res.json(post);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update blog post" });
    }
  });

  app.delete("/api/admin/blog/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const success = await storage.deleteBlogPost(id);
      
      if (!success) {
        return res.status(404).json({ error: "Blog post not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete blog post" });
    }
  });

  // Contact requests
  app.get("/api/admin/contact-requests", async (req, res) => {
    try {
      const contactRequests = await storage.getContactRequests();
      res.json(contactRequests);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contact requests" });
    }
  });

  app.put("/api/admin/contact-requests/:id/read", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const contactRequest = await storage.markContactRequestAsRead(id);
      
      if (!contactRequest) {
        return res.status(404).json({ error: "Contact request not found" });
      }
      
      res.json(contactRequest);
    } catch (error) {
      res.status(500).json({ error: "Failed to mark contact request as read" });
    }
  });

  app.delete("/api/admin/contact-requests/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const success = await storage.deleteContactRequest(id);
      
      if (!success) {
        return res.status(404).json({ error: "Contact request not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete contact request" });
    }
  });

  // CSV Import for Contractors
  app.post("/api/admin/import-contractors", upload.single('csv'), async (req, res) => {
    try {
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: "Unauthorized" });
      }

      if (!req.file) {
        return res.status(400).json({ error: "No CSV file uploaded" });
      }

      const filePath = req.file.path;
      const results: any[] = [];
      const errors: string[] = [];
      const successes: string[] = [];
      
      // Create readable stream from the uploaded file
      const readableStream = fs.createReadStream(filePath);
      
      // Process CSV data
      await new Promise<void>((resolve, reject) => {
        readableStream
          .pipe(csvParser())
          .on('data', (data) => results.push(data))
          .on('end', () => resolve())
          .on('error', (error) => reject(error));
      });
      
      // Get general contractor category (or create if doesn't exist)
      let generalCategory = await storage.getCategoryBySlug('general-contractors');
      if (!generalCategory) {
        generalCategory = await storage.createCategory({
          name: "General Contractors",
          slug: "general-contractors",
          icon: "hammer",
          count: 0
        });
      }
      
      // Import contractors
      for (const row of results) {
        try {
          // Extract contractor details from CSV
          const name = row["Name"] || "";
          if (!name) {
            errors.push(`Row skipped: No name provided`);
            continue;
          }
          
          // Parse categories to determine the most appropriate category
          let categoryId = generalCategory.id; // Default to general contractor
          const categoryText = row["Categories"] || "";
          
          if (categoryText) {
            if (categoryText.toLowerCase().includes('electrician')) {
              const category = await storage.getCategoryBySlug('electricians');
              if (category) categoryId = category.id;
            } else if (categoryText.toLowerCase().includes('plumb')) {
              const category = await storage.getCategoryBySlug('plumbers');
              if (category) categoryId = category.id;
            } else if (categoryText.toLowerCase().includes('paint')) {
              const category = await storage.getCategoryBySlug('painters');
              if (category) categoryId = category.id;
            } else if (categoryText.toLowerCase().includes('hvac')) {
              const category = await storage.getCategoryBySlug('hvac-technicians');
              if (category) categoryId = category.id;
            } else if (categoryText.toLowerCase().includes('landscap')) {
              const category = await storage.getCategoryBySlug('landscapers');
              if (category) categoryId = category.id;
            }
          }
          
          // Parse location
          const location = row["Fulladdress"] || "";
          let city = row["Municipality"] || "";
          let state = "";
          
          if (city && city.includes(',')) {
            const parts = city.split(',');
            city = parts[0].trim();
            state = parts[1].trim();
          }
          
          // Parse rating
          const ratingText = row["Average Rating"] || "0";
          const rating = Math.round(parseFloat(ratingText) * 10); // Convert 4.7 to 47
          
          // Parse review count
          const reviewCountText = row["Review Count"] || "0";
          const reviewCount = parseInt(reviewCountText, 10) || 0;
          
          // Create contractor object
          const contractorData = {
            userId: req.user.id,
            name: name,
            description: row["Description"] || "",
            categoryId,
            location,
            city,
            state,
            phoneNumber: row["Phone"] || "",
            website: row["Website"] || "",
            googleMapsUrl: row["Google Maps URL"] || "",
            latitude: row["Latitude"] ? parseFloat(row["Latitude"]) : null,
            longitude: row["Longitude"] ? parseFloat(row["Longitude"]) : null,
            rating,
            reviewCount,
            isVerified: row["Claimed"] === "YES",
            isFeatured: false, // Default to not featured
            hasActiveSubscription: false, // Default to no subscription
            amenities: row["Amenities"] || "",
            openingHours: row["Opening Hours"] || "",
            importedFromCsv: true
          };
          
          // Try to create contractor (will fail if name already exists due to unique constraint)
          try {
            await storage.createContractor(contractorData as any);
            successes.push(`Imported "${name}" successfully`);
          } catch (error) {
            // If error is due to unique constraint violation, log it as a skipped record
            if (String(error).includes('unique constraint')) {
              errors.push(`Skipped "${name}": Contractor with this name already exists`);
            } else {
              throw error; // Rethrow other errors
            }
          }
        } catch (error: any) {
          errors.push(`Error processing row: ${error?.message || String(error)}`);
        }
      }
      
      // Clean up uploaded file
      try {
        fs.unlinkSync(filePath);
      } catch (error) {
        console.error("Error deleting temporary file:", error);
      }
      
      res.json({
        success: true,
        imported: successes.length,
        skipped: errors.length,
        successes,
        errors
      });
    } catch (error) {
      console.error("CSV import error:", error);
      res.status(500).json({ error: "Failed to import contractors from CSV" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
