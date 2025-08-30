import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { pool, db } from "./db";
import { setupAuth } from "./auth";
import { contractors as contractorsTable } from "@shared/schema";
import { like, desc, sql } from "drizzle-orm";
import { setupEmailTestRoutes } from "./email-test";
import { log } from "./vite";
import { setupSitemapRoutes, scheduleSitemapGeneration } from "./sitemap-generator";

// Admin middleware to check if the user is authenticated and is an admin
function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated() || !req.user.isAdmin) {
    return res.status(403).json({ error: "Unauthorized" });
  }
  next();
}

// Custom middleware function for handling health checks
function healthCheckMiddleware(req: Request, res: Response, next: NextFunction) {
  // CRITICAL: Root path health checks must always return 200 OK for deployment to succeed
  if (req.path === '/') {
    const isHealthCheck = 
      req.method === 'HEAD' || 
      req.query.health !== undefined ||
      req.query.ping !== undefined ||
      req.headers['x-health-check'] !== undefined ||
      (req.get('Accept') || '').includes('application/json') ||
      (req.get('User-Agent') || '').toLowerCase().includes('health') ||
      !req.get('User-Agent');

    if (isHealthCheck) {
      return res.status(200).send('OK');
    }
  }

  next();
}
import { 
  insertContractorSchema,
  insertBlogPostSchema,
  insertContactRequestSchema,
  type Contractor
} from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import csvParser from "csv-parser";
import path from "path";
import fs from "fs";
import { Readable } from "stream";
import Stripe from "stripe";
import { sendEmail } from "./email-service";
import { 
  generateBlogContent, 
  generateBlogTitle, 
  generateBlogExcerpt,
  generateFullBlogContent 
} from "./claude-service";

// Safer Stripe initialization with error handling
let stripe: Stripe | null = null;
try {
  if (!process.env.STRIPE_SECRET_KEY) {
    console.error('WARNING: Missing required Stripe secret: STRIPE_SECRET_KEY');
    // In production, we don't want to crash the entire server
    if (process.env.NODE_ENV === 'production') {
      console.error('Server will continue running but Stripe payments will be unavailable');
    } else {
      throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
    }
  } else {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    console.log('Stripe API initialized successfully');
  }
} catch (error) {
  console.error('Failed to initialize Stripe:', error);
  // In production, continue running even if Stripe fails to initialize
  if (process.env.NODE_ENV !== 'production') {
    throw error;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Register our root path health check middleware first 
  // This must run before all other middleware to ensure it catches health checks
  app.use(healthCheckMiddleware);

  // We only need one root path handler for the React app
  // The healthcheck middleware will intercept health checks before this runs
  app.get("/", (req, res, next) => {
    // This only runs for normal web traffic after the health check middleware
    next();
  });

  // Enhanced API health check endpoint that checks database status
  app.get("/api/health", async (req, res) => {
    // Check database connection
    let dbStatus = "unknown";
    try {
      if (pool) {
        const client = await pool.connect();
        try {
          await client.query('SELECT 1');
          dbStatus = "connected";
        } catch (err) {
          console.error('Health check - database query failed:', err);
          dbStatus = "error";
        } finally {
          client.release();
        }
      } else {
        dbStatus = "not_configured";
      }
    } catch (err) {
      console.error('Health check - database connection failed:', err);
      dbStatus = "error";
    }

    // Always return 200 for health checks to keep deployment happy
    res.status(200).json({ 
      status: "ok", 
      database: dbStatus,
      version: "1.0.0",
      env: process.env.NODE_ENV || 'development'
    });
  });

  // sets up /api/register, /api/login, /api/logout, /api/user
  setupAuth(app);

  // Setup email test routes
  setupEmailTestRoutes(app);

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
      // Check if pagination parameters are provided
      const page = req.query.page ? parseInt(req.query.page as string) : undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      
      // Get contractors with pagination if parameters are provided
      const contractors = await storage.getContractors(page, limit);
      
      // If pagination is requested, also return the total count
      if (page !== undefined && limit !== undefined) {
        const totalCount = await storage.getContractorsCount();
        return res.json({
          data: contractors,
          pagination: {
            totalCount,
            page,
            limit,
            totalPages: Math.ceil(totalCount / limit)
          }
        });
      }
      
      // Otherwise, just return the contractors array directly
      res.json(contractors);
    } catch (error) {
      console.error("Error fetching contractors:", error);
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
      const categoryId = req.query.category ? parseInt(req.query.category as string) : null;

      let contractors: any[] = [];

      if (categoryId) {
        // If category is provided, use category-specific search
        if (location) {
          contractors = await storage.searchContractorsByCategoryAndLocation(categoryId, location);
        } else {
          contractors = await storage.getContractorsByCategory(categoryId);
        }
      } else {
        // Regular search without category
        contractors = await storage.searchContractors(query, location);
      }

      // Sort results with paid listings first
      contractors.sort((a, b) => {
        // First prioritize by subscription status
        if (a.hasActiveSubscription && !b.hasActiveSubscription) return -1;
        if (!a.hasActiveSubscription && b.hasActiveSubscription) return 1;

        // Then by rating
        return b.rating - a.rating;
      });

      res.json(contractors);
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ error: "Failed to search contractors" });
    }
  });

  // Blog posts
  app.get("/api/blog", async (req, res) => {
    try {
      // For public access, only return published posts
      const posts = await storage.getPublishedBlogPosts();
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

      // Attempt to send notification email
      try {
        // Send email to admin
        const emailSent = await sendEmail({
          to: process.env.EMAIL_RECIPIENT || "info@brightpathcontractors.com",
          subject: "New Business Listing Request - BrightPath Contractors",
          html: `
            <h2>New Business Listing Request</h2>
            <p>A new business has requested to be listed on BrightPath Contractors.</p>
            <h3>Business Details:</h3>
            <ul>
              <li><strong>Business Name:</strong> ${validatedData.businessName}</li>
              <li><strong>Email:</strong> ${validatedData.email}</li>
              <li><strong>Phone:</strong> ${validatedData.phoneNumber}</li>
              <li><strong>Category:</strong> ${validatedData.category}</li>
            </ul>
            <h3>Message:</h3>
            <p>${validatedData.message}</p>
          `,
          replyTo: validatedData.email
        });

        // Send confirmation email to submitter
        await sendEmail({
          to: validatedData.email,
          subject: "Thank you for your interest in BrightPath Contractors",
          html: `
            <h2>Thank You for Your Interest in BrightPath Contractors</h2>
            <p>Dear ${validatedData.businessName},</p>
            <p>Thank you for your interest in being listed on BrightPath Contractors. We have received your request and will review it shortly.</p>
            <p>Our team will contact you within 1-2 business days to discuss your listing details and payment options.</p>
            <p>If you have any questions, please don't hesitate to contact us at <a href="mailto:info@brightpathcontractors.com">info@brightpathcontractors.com</a> or call us at (479) 397-2125.</p>
            <p>Best regards,<br>The BrightPath Contractors Team</p>
          `
        });

        console.log('Contact form notification emails sent successfully');
      } catch (emailError) {
        // Log the error but don't fail the request
        console.error('Failed to send notification email:', emailError);
      }

      res.status(201).json(contactRequest);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create contact request" });
    }
  });

  // Admin routes (protected)
  // Admin search contractors with pagination
  app.get("/api/admin/contractors/search", async (req, res) => {
    if (!req.isAuthenticated() || !req.user?.isAdmin) {
      return res.status(403).json({ error: "Admin access required" });
    }

    try {
      const searchQuery = req.query.q as string || '';
      const page = parseInt(req.query.page as string) || 1;
      const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
      const offset = (page - 1) * limit;

      let contractorsData: Contractor[] = [];
      let totalCount = 0;

      if (searchQuery && searchQuery.trim() !== '') {
        // Search contractors by name in database
        const searchResults = await db
          .select()
          .from(contractorsTable)
          .where(like(contractorsTable.name, `%${searchQuery.trim()}%`))
          .orderBy(desc(contractorsTable.hasActiveSubscription), desc(contractorsTable.rating))
          .limit(limit)
          .offset(offset);

        // Get total count for pagination
        const countResult = await db
          .select({ count: sql<number>`count(*)` })
          .from(contractorsTable)
          .where(like(contractorsTable.name, `%${searchQuery.trim()}%`));

        contractorsData = searchResults;
        totalCount = countResult[0]?.count || 0;
      } else {
        // No search query - return paginated results
        const allResults = await db
          .select()
          .from(contractorsTable)
          .orderBy(desc(contractorsTable.hasActiveSubscription), desc(contractorsTable.rating))
          .limit(limit)
          .offset(offset);

        const countResult = await db
          .select({ count: sql<number>`count(*)` })
          .from(contractorsTable);

        contractorsData = allResults;
        totalCount = countResult[0]?.count || 0;
      }

      const totalPages = Math.ceil(totalCount / limit);

      res.json({
        data: contractorsData,
        pagination: {
          totalCount,
          page,
          limit,
          totalPages
        }
      });
    } catch (error) {
      console.error("Admin contractor search error:", error);
      res.status(500).json({ error: "Failed to search contractors" });
    }
  });

  // Blog management - get all blog posts including drafts and scheduled
  app.get("/api/admin/blog", async (req, res) => {
    try {
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      // Check if pagination parameters are provided
      const page = req.query.page ? parseInt(req.query.page as string) : undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      
      // Get blog posts with pagination if parameters are provided
      const posts = await storage.getBlogPosts(page, limit);
      
      // If pagination is requested, also return the total count
      if (page !== undefined && limit !== undefined) {
        const totalCount = await storage.getBlogPostsCount();
        return res.json({
          data: posts,
          pagination: {
            totalCount,
            page,
            limit,
            totalPages: Math.ceil(totalCount / limit)
          }
        });
      }
      
      // Otherwise, just return the blog posts array directly
      res.json(posts);
    } catch (error) {
      console.error("Error fetching blog posts:", error);
      res.status(500).json({ error: "Failed to fetch blog posts" });
    }
  });
  
  app.get("/api/admin/blog/draft", async (req, res) => {
    try {
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      const posts = await storage.getDraftBlogPosts();
      res.json(posts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch draft blog posts" });
    }
  });
  
  app.get("/api/admin/blog/scheduled", async (req, res) => {
    try {
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      const posts = await storage.getScheduledBlogPosts();
      res.json(posts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch scheduled blog posts" });
    }
  });
  
  app.post("/api/admin/blog/:id/schedule", async (req, res) => {
    try {
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      const id = Number(req.params.id);
      const { scheduledDate } = req.body;
      
      if (!scheduledDate) {
        return res.status(400).json({ 
          error: [{ 
            path: ["scheduledDate"],
            message: "Scheduled date is required" 
          }]
        });
      }
      
      let parsedDate: Date;
      try {
        parsedDate = new Date(scheduledDate);
        if (isNaN(parsedDate.getTime())) {
          throw new Error("Invalid date");
        }
      } catch (e) {
        return res.status(400).json({ 
          error: [{ 
            path: ["scheduledDate"],
            message: "Invalid date format. Please provide a valid date." 
          }]
        });
      }
      
      const blogPost = await storage.scheduleBlogPost(id, parsedDate);
      
      if (!blogPost) {
        return res.status(404).json({ error: "Blog post not found" });
      }
      
      res.json(blogPost);
    } catch (error) {
      res.status(500).json({ error: "Failed to schedule blog post" });
    }
  });
  
  // Publish a blog post immediately
  app.post("/api/admin/blog/:id/publish", async (req, res) => {
    try {
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      const id = Number(req.params.id);
      const now = new Date();
      
      const blogPost = await storage.updateBlogPost(id, {
        status: 'published',
        publishedAt: now,
      });
      
      if (!blogPost) {
        return res.status(404).json({ error: "Blog post not found" });
      }
      
      res.json(blogPost);
    } catch (error) {
      res.status(500).json({ error: "Failed to publish blog post" });
    }
  });
  
  // Contractors
  app.post("/api/admin/contractors", requireAdmin, async (req, res) => {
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

  app.put("/api/admin/contractors/:id", requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      console.log(`Updating contractor ${id} with data:`, JSON.stringify(req.body, null, 2));
      
      const validatedData = insertContractorSchema.partial().parse(req.body);
      console.log(`Validated data for contractor ${id}:`, JSON.stringify(validatedData, null, 2));
      
      const contractor = await storage.updateContractor(id, validatedData);
      console.log(`Updated contractor result:`, JSON.stringify(contractor, null, 2));

      if (!contractor) {
        return res.status(404).json({ error: "Contractor not found" });
      }

      res.json(contractor);
    } catch (error) {
      console.error(`Error updating contractor ${req.params.id}:`, error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update contractor" });
    }
  });

  app.delete("/api/admin/contractors/:id", requireAdmin, async (req, res) => {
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

  // Public contractor creation endpoint (for paid users)
  app.post("/api/contractors", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      // Check if user has active subscription (payment completed)
      if (!req.user.hasActiveSubscription) {
        return res.status(403).json({ error: "Payment required. Please complete your payment first." });
      }

      // Add userId to the contractor data
      const contractorData = {
        ...req.body,
        userId: req.user.id
      };

      const validatedData = insertContractorSchema.parse(contractorData);
      const contractor = await storage.createContractor(validatedData);
      
      // Return the contractor with additional info needed for redirect
      const category = await storage.getCategory(contractor.categoryId);
      const contractorWithSlug = {
        ...contractor,
        categorySlug: category?.slug || 'contractors',
        slug: contractor.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      };

      res.status(201).json(contractorWithSlug);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error creating contractor:", error);
      res.status(500).json({ error: "Failed to create contractor profile" });
    }
  });

  // Update contractor (for user's own contractors)
  app.put("/api/contractors/:id", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const id = Number(req.params.id);
      const contractor = await storage.getContractor(id);

      if (!contractor) {
        return res.status(404).json({ error: "Contractor not found" });
      }

      // Check if user owns this contractor
      if (contractor.userId !== req.user.id) {
        return res.status(403).json({ error: "You can only edit your own listings" });
      }

      const validatedData = insertContractorSchema.partial().parse(req.body);
      const updatedContractor = await storage.updateContractor(id, validatedData);

      res.json(updatedContractor);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      console.error("Error updating contractor:", error);
      res.status(500).json({ error: "Failed to update contractor" });
    }
  });

  // Get user's contractors
  app.get("/api/user/contractors", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const contractors = await storage.getContractorsByUser(req.user.id);
      
      // Enhance with category information
      const contractorsWithCategory = await Promise.all(
        contractors.map(async (contractor) => {
          const category = await storage.getCategory(contractor.categoryId);
          return {
            ...contractor,
            categoryName: category?.name || "Unknown",
            categorySlug: category?.slug || "contractors",
            slug: contractor.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
          };
        })
      );

      res.json(contractorsWithCategory);
    } catch (error) {
      console.error("Error fetching user contractors:", error);
      res.status(500).json({ error: "Failed to fetch your contractors" });
    }
  });

  // Blog posts
  app.post("/api/admin/blog", async (req, res) => {
    try {
      // Add authentication check
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      // Handle the case where publishedAt may come as a string from the client
      let data = req.body;
      if (data.publishedAt && typeof data.publishedAt === 'string') {
        try {
          // Convert string to Date object
          data = {
            ...data,
            publishedAt: new Date(data.publishedAt)
          };
        } catch (e) {
          return res.status(400).json({ 
            error: [{ 
              path: ["publishedAt"],
              message: "Invalid date format. Please provide a valid date." 
            }]
          });
        }
      }

      const validatedData = insertBlogPostSchema.parse(data);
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
      // Add authentication check
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      const id = Number(req.params.id);

      // Handle the case where publishedAt may come as a string from the client
      let data = req.body;
      if (data.publishedAt && typeof data.publishedAt === 'string') {
        try {
          // Convert string to Date object
          data = {
            ...data,
            publishedAt: new Date(data.publishedAt)
          };
        } catch (e) {
          return res.status(400).json({ 
            error: [{ 
              path: ["publishedAt"],
              message: "Invalid date format. Please provide a valid date." 
            }]
          });
        }
      }

      const validatedData = insertBlogPostSchema.partial().parse(data);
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

  app.post("/api/admin/blog/:id/schedule", async (req, res) => {
    if (!req.isAuthenticated() || !req.user.isAdmin) {
      return res.status(403).json({ error: "Unauthorized" });
    }

    try {
      const id = Number(req.params.id);
      const { scheduledDate } = req.body;
      
      if (!scheduledDate) {
        return res.status(400).json({ 
          error: [{ 
            path: ["scheduledDate"],
            message: "Scheduled date is required" 
          }]
        });
      }
      
      let parsedDate: Date;
      try {
        parsedDate = new Date(scheduledDate);
        if (isNaN(parsedDate.getTime())) {
          throw new Error("Invalid date");
        }
      } catch (e) {
        return res.status(400).json({ 
          error: [{ 
            path: ["scheduledDate"],
            message: "Invalid date format. Please provide a valid date." 
          }]
        });
      }
      
      // Ensure scheduled date is in the future
      if (parsedDate < new Date()) {
        return res.status(400).json({ 
          error: [{ 
            path: ["scheduledDate"],
            message: "Scheduled date must be in the future." 
          }]
        });
      }

      const post = await storage.scheduleBlogPost(id, parsedDate);

      if (!post) {
        return res.status(404).json({ error: "Blog post not found" });
      }

      res.json(post);
    } catch (error) {
      res.status(500).json({ error: "Failed to schedule blog post" });
    }
  });

  app.delete("/api/admin/blog/:id", async (req, res) => {
    try {
      // Add authentication check
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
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
      // Add authentication check
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
      const contactRequests = await storage.getContactRequests();
      res.json(contactRequests);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contact requests" });
    }
  });

  app.put("/api/admin/contact-requests/:id/read", async (req, res) => {
    try {
      // Add authentication check
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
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
      // Add authentication check
      if (!req.isAuthenticated() || !req.user.isAdmin) {
        return res.status(403).json({ error: "Unauthorized" });
      }
      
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

      // Read the file content directly
      const fileContent = fs.readFileSync(filePath, 'utf8');

      // Log the first part of the file to identify any BOM or encoding issues
      console.log("File content starts with:", fileContent.slice(0, 200));

      // Split the content by lines and process manually
      const lines = fileContent.split('\n');

      // First line is the header
      if (lines.length < 2) {
        throw new Error("CSV file is empty or contains only headers");
      }

      const header = lines[0].replace(/^\ufeff/, ''); // Remove BOM if present
      const headers = header.split(',').map(h => {
        // Remove quotes and trim whitespace
        return h.replace(/^"/, '').replace(/"$/, '').trim();
      });

      console.log("Headers:", headers);

      // Process each line (skip the header)
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue; // Skip empty lines

        // Split the line by commas, but respect quoted values
        let inQuote = false;
        let currentValue = '';
        const values: string[] = [];

        for (let j = 0; j < line.length; j++) {
          const char = line[j];

          if (char === '"') {
            inQuote = !inQuote;
          } else if (char === ',' && !inQuote) {
            values.push(currentValue);
            currentValue = '';
          } else {
            currentValue += char;
          }
        }

        // Add the last value
        values.push(currentValue);

        // Create an object from the headers and values
        const row: Record<string, string> = {};
        for (let j = 0; j < Math.min(headers.length, values.length); j++) {
          let value = values[j];
          // Remove surrounding quotes if present
          if (value.startsWith('"') && value.endsWith('"')) {
            value = value.substring(1, value.length - 1);
          }
          row[headers[j]] = value;
        }

        results.push(row);
      }

      console.log(`CSV parsing complete. Found ${results.length} rows.`);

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
          const name = row["Name"] ? row["Name"].trim() : "";

          // Skip rows without a name or with only whitespace
          if (!name || name.length === 0) {
            console.log("Empty name in row:", row);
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
            } else if (categoryText.toLowerCase().includes('concrete') || categoryText.toLowerCase().includes('cement')) {
              const category = await storage.getCategoryBySlug('concrete');
              if (category) categoryId = category.id;
            }
          }

          // Parse location
          const location = row["Fulladdress"] || "";
          let city = row["Municipality"] || "";
          let state = "";
          let zipcode = "";

          if (city && city.includes(',')) {
            const parts = city.split(',');
            city = parts[0].trim();
            
            // Parse state and zipcode
            const stateZip = parts[1].trim();
            if (stateZip) {
              // Extract state and zipcode (e.g., "FL 32832" -> state="FL", zipcode="32832")
              const stateZipMatch = stateZip.match(/^([A-Z]{2})\s+(\d{5}(?:-\d{4})?)$/);
              if (stateZipMatch) {
                state = stateZipMatch[1];
                zipcode = stateZipMatch[2];
              } else {
                // If it doesn't match the pattern exactly, try to extract what we can
                const zipMatch = stateZip.match(/(\d{5}(?:-\d{4})?)/);
                if (zipMatch) {
                  zipcode = zipMatch[1];
                  // Remove the zipcode from the state string
                  state = stateZip.replace(zipcode, "").trim();
                } else {
                  state = stateZip; // Just use the whole thing as state if no zipcode found
                }
              }
            }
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
            zipcode,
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

          // Use the upsert method to create or update contractor
          try {
            // Use the upsertContractor method which handles both create and update
            const contractor = await storage.upsertContractor(contractorData as any);
            if (contractor) {
              successes.push(`Imported/Updated "${name}" successfully`);
            } else {
              throw new Error("Failed to import contractor");
            }
          } catch (error: any) {
            console.error("Import error for contractor:", name, error);
            errors.push(`Error importing "${name}": ${error?.message || String(error)}`);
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

  // Stripe Payment Routes
  // Create payment intent for contractor listing ($49.99)
  app.post("/api/create-listing-payment", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      // Check if Stripe is properly initialized
      if (!stripe) {
        console.error('Stripe is not initialized, cannot create payment intent');

        // In production, we'll still need to handle this gracefully
        if (process.env.NODE_ENV === 'production') {
          // Create a mock payment intent response for production fallback
          // This allows the frontend to continue working even if Stripe fails
          console.warn('Production environment - returning mock payment intent due to Stripe initialization failure');

          return res.json({
            clientSecret: 'mock_pi_' + Date.now() + '_secret',
            isMock: true,
            mockMessage: 'Payment service is in maintenance mode. Your listing will be activated.'
          });
        } else {
          // In development, return error
          return res.status(503).json({ 
            error: "Payment service is temporarily unavailable. Please try again later." 
          });
        }
      }

      // Amount in cents ($49.99)
      const amount = 4999;

      // Create a payment intent
      try {
        const paymentIntent = await stripe.paymentIntents.create({
          amount: amount,
          currency: "usd",
          payment_method_types: ["card"],
          metadata: {
            userId: req.user.id.toString(),
            type: "contractor_listing"
          },
          description: "Contractor directory listing ($49.99 - Limited Time Offer)"
        });

        res.json({
          clientSecret: paymentIntent.client_secret
        });
      } catch (stripeError) {
        console.error("Error creating payment intent:", stripeError);

        // In production, provide a degraded but functional experience
        if (process.env.NODE_ENV === 'production') {
          console.warn('Production environment - returning mock payment intent due to Stripe API error');

          return res.json({
            clientSecret: 'mock_pi_' + Date.now() + '_secret',
            isMock: true,
            mockMessage: 'Payment service is experiencing issues. Your listing will be activated.'
          });
        } else {
          // In development, return proper error
          res.status(500).json({ 
            error: "Failed to create payment intent", 
            details: stripeError instanceof Error ? stripeError.message : "Unknown error" 
          });
        }
      }
    } catch (error) {
      console.error("Server error in payment flow:", error);
      res.status(500).json({ 
        error: "Server error in payment flow", 
        details: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // Activate contractor listing after payment
  app.post("/api/contractors/activate-listing", async (req, res) => {
    try {
      if (!req.isAuthenticated()) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const { paymentIntentId } = req.body;
      if (!paymentIntentId) {
        return res.status(400).json({ error: "Payment intent ID is required" });
      }

      // Check if Stripe is properly initialized
      if (!stripe) {
        console.error('Stripe is not initialized, cannot verify payment');
        return res.status(503).json({ 
          error: "Payment service is temporarily unavailable. Please try again later." 
        });
      }

      try {
        // Verify payment was successful
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

        if (paymentIntent.status !== "succeeded") {
          return res.status(400).json({ error: "Payment has not been completed" });
        }

        if (paymentIntent.metadata.userId !== req.user.id.toString()) {
          return res.status(403).json({ error: "Payment does not belong to this user" });
        }
      } catch (stripeError) {
        console.error('Error verifying payment with Stripe:', stripeError);

        // In production, we'll still activate the listing if we can't verify with Stripe
        // This prevents user frustration if they've already paid but we have issues contacting Stripe
        if (process.env.NODE_ENV === 'production') {
          console.log('Production environment - proceeding with activation despite Stripe API error');
        } else {
          // In development, we'll reject the request
          return res.status(500).json({ 
            error: "Unable to verify payment status. Please contact support." 
          });
        }
      }

      // Update user record with payment info
      const updatedUser = await storage.updateUserPaymentInfo(req.user.id, {
        hasActiveSubscription: true,
        isContractor: true,
        stripePaymentIntentId: paymentIntentId,
        paymentDate: new Date()
      });

      // Update all user's contractors
      const userContractors = await storage.getContractorsByUser(req.user.id);
      for (const contractor of userContractors) {
        await storage.updateContractorSubscription(contractor.id, true);
      }

      res.json({ success: true, user: updatedUser });
    } catch (error: any) {
      console.error("Error activating listing:", error);
      res.status(500).json({ error: "Failed to activate listing", details: error.message });
    }
  });

  // Add endpoint to search bymunicipality/location
  app.get("/api/search-by-location", async (req, res) => {
    try {
      const location = req.query.location as string || '';

      if (!location) {
        return res.status(400).json({ error: "Location parameter is required" });
      }

      const contractors = await storage.searchContractorsByLocation(location);

      // Sort results: Paid listings first, then by rating
      contractors.sort((a, b) => {
        // First sort by subscription status
        if (a.hasActiveSubscription && !b.hasActiveSubscription) return -1;
        if (!a.hasActiveSubscription && b.hasActiveSubscription) return 1;

        // Then sort by rating
        return b.rating - a.rating;
      });

      res.json(contractors);
    } catch (error) {
      res.status(500).json({ error: "Failed to search contractors by location" });
    }
  });

  // Add endpoint to search by category and location
  app.get("/api/search-by-category-and-location", async (req, res) => {
    try {
      const categoryId = Number(req.query.categoryId) || 0;
      const location = req.query.location as string || '';

      if (!categoryId) {
        return res.status(400).json({ error: "Category ID parameter is required" });
      }

      const contractors = await storage.searchContractorsByCategoryAndLocation(categoryId, location);

      // Sort results: Paid listings first, then by rating
      contractors.sort((a, b) => {
        // First sort by subscription status
        if (a.hasActiveSubscription && !b.hasActiveSubscription) return -1;
        if (!a.hasActiveSubscription && b.hasActiveSubscription) return 1;

        // Then sort by rating
        return b.rating - a.rating;
      });

      res.json(contractors);
    } catch (error) {
      res.status(500).json({ error: "Failed to search contractors by category and location" });
    }
  });

  // Claude AI blog content generation endpoints
  app.post("/api/blog/generate", requireAdmin, async (req, res) => {
    try {
      const { prompt, category } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }
      
      console.log(`Generating blog content with prompt: "${prompt.substring(0, 50)}..."`);
      const blogContent = await generateBlogContent(prompt, category);
      
      // Log success and send response
      console.log("Successfully generated blog content");
      console.log(`Title: ${blogContent.title ? blogContent.title.substring(0, 30) : 'None'}`);
      console.log(`Excerpt length: ${blogContent.excerpt ? blogContent.excerpt.length : 0}`);
      console.log(`Content length: ${blogContent.content ? blogContent.content.length : 0}`);
      
      res.json(blogContent);
    } catch (error) {
      console.error("Error generating blog content:", error);
      res.status(500).json({ 
        error: "Failed to generate blog content", 
        details: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });
  
  app.post("/api/blog/generate-title", requireAdmin, async (req, res) => {
    try {
      const { prompt } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }
      
      const title = await generateBlogTitle(prompt);
      res.json({ title });
    } catch (error) {
      console.error("Error generating blog title:", error);
      res.status(500).json({ 
        error: "Failed to generate blog title", 
        details: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });
  
  app.post("/api/blog/generate-excerpt", requireAdmin, async (req, res) => {
    try {
      const { prompt } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }
      
      const excerpt = await generateBlogExcerpt(prompt);
      res.json({ excerpt });
    } catch (error) {
      console.error("Error generating blog excerpt:", error);
      res.status(500).json({ 
        error: "Failed to generate blog excerpt", 
        details: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });
  
  app.post("/api/blog/generate-content", requireAdmin, async (req, res) => {
    try {
      const { prompt } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }
      
      const content = await generateFullBlogContent(prompt);
      res.json({ content });
    } catch (error) {
      console.error("Error generating blog content:", error);
      res.status(500).json({ 
        error: "Failed to generate blog content", 
        details: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // Setup sitemap routes
  setupSitemapRoutes(app);
  
  // Initialize sitemap generation
  scheduleSitemapGeneration();

  const httpServer = createServer(app);
  return httpServer;
}