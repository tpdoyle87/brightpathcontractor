import { 
  users, categories, contractors, blogPosts, contactRequests, subscriptions,
  User, InsertUser, 
  Category, InsertCategory,
  Contractor, InsertContractor,
  BlogPost, InsertBlogPost,
  ContactRequest, InsertContactRequest,
  Subscription, InsertSubscription
} from "@shared/schema";
import { eq, and, or, like, desc, sql } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { db } from "./db";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateStripeCustomerId(userId: number, stripeCustomerId: string): Promise<User | undefined>;
  updateUserPaymentInfo(userId: number, paymentInfo: {
    hasActiveSubscription: boolean;
    isContractor: boolean;
    stripePaymentIntentId: string;
    paymentDate: Date;
  }): Promise<User | undefined>;
  
  // Category methods
  getCategories(): Promise<Category[]>;
  getCategory(id: number): Promise<Category | undefined>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: number, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: number): Promise<boolean>;
  
  // Contractor methods
  getContractors(): Promise<Contractor[]>;
  getContractor(id: number): Promise<Contractor | undefined>;
  getFeaturedContractors(): Promise<Contractor[]>;
  getContractorsByCategory(categoryId: number): Promise<Contractor[]>;
  getContractorsByUser(userId: number): Promise<Contractor[]>;
  searchContractors(query: string, location?: string): Promise<Contractor[]>;
  searchContractorsByLocation(location: string): Promise<Contractor[]>;
  searchContractorsByCategoryAndLocation(categoryId: number, location: string): Promise<Contractor[]>;
  createContractor(contractor: InsertContractor): Promise<Contractor>;
  updateContractor(id: number, contractor: Partial<InsertContractor>): Promise<Contractor | undefined>;
  updateContractorSubscription(id: number, hasActiveSubscription: boolean): Promise<Contractor | undefined>;
  deleteContractor(id: number): Promise<boolean>;
  
  // Blog post methods
  getBlogPosts(): Promise<BlogPost[]>;
  getPublishedBlogPosts(): Promise<BlogPost[]>;
  getScheduledBlogPosts(): Promise<BlogPost[]>;
  getDraftBlogPosts(): Promise<BlogPost[]>;
  getBlogPost(id: number): Promise<BlogPost | undefined>;
  getBlogPostBySlug(slug: string): Promise<BlogPost | undefined>;
  createBlogPost(post: InsertBlogPost): Promise<BlogPost>;
  updateBlogPost(id: number, post: Partial<InsertBlogPost>): Promise<BlogPost | undefined>;
  scheduleBlogPost(id: number, scheduledDate: Date): Promise<BlogPost | undefined>;
  publishScheduledPosts(): Promise<number>; // Returns count of posts published
  deleteBlogPost(id: number): Promise<boolean>;
  
  // Contact request methods
  getContactRequests(): Promise<ContactRequest[]>;
  getContactRequest(id: number): Promise<ContactRequest | undefined>;
  createContactRequest(request: InsertContactRequest): Promise<ContactRequest>;
  markContactRequestAsRead(id: number): Promise<ContactRequest | undefined>;
  deleteContactRequest(id: number): Promise<boolean>;
  
  // Subscription methods
  getSubscription(id: number): Promise<Subscription | undefined>;
  getSubscriptionByStripeId(stripeSubscriptionId: string): Promise<Subscription | undefined>;
  getSubscriptionsByUser(userId: number): Promise<Subscription[]>;
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  updateSubscription(id: number, subscription: Partial<InsertSubscription>): Promise<Subscription | undefined>;
  
  // Session store
  sessionStore: session.Store;
}

class DatabaseStorage implements IStorage {
  sessionStore: session.Store;
  
  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
    
    this.initializeDatabase();
  }
  
  // Initialize database with admin user and seed data if needed
  private async initializeDatabase() {
    try {
      // Check if admin user exists, if not create one
      const adminExists = await this.getUserByUsername("admin");
      if (!adminExists) {
        await this.createUser({
          username: "admin",
          password: "$2b$10$JObV1pF3jNDYCVK25sNZ/.AJm13G6gYT9.a0pNT7AQ8JBnFriwt1i", // Hashed "admin123"
          email: "admin@brightpathcontractors.com",
          isAdmin: true
        } as any);
        console.log("Admin user created");
        
        // Seed initial categories
        await this.seedCategories();
        // Seed initial contractors
        await this.seedContractors();
        // Seed initial blog posts
        await this.seedBlogPosts();
      }
    } catch (error) {
      console.error("Error initializing database:", error);
    }
  }

  private async seedCategories() {
    const seedCategories = [
      { name: "General Contractors", slug: "general-contractors", icon: "hammer", count: 284 },
      { name: "Electricians", slug: "electricians", icon: "plug", count: 176 },
      { name: "Plumbers", slug: "plumbers", icon: "faucet", count: 152 },
      { name: "Painters", slug: "painters", icon: "paint-roller", count: 143 },
      { name: "HVAC Technicians", slug: "hvac-technicians", icon: "snowflake", count: 118 },
      { name: "Landscapers", slug: "landscapers", icon: "tree", count: 97 }
    ];
    
    for (const category of seedCategories) {
      await this.createCategory(category as InsertCategory);
    }
    console.log("Categories seeded");
  }
  
  private async seedContractors() {
    // Get admin user ID for contractor ownership
    const admin = await this.getUserByUsername("admin");
    if (!admin) return;
    
    const seedContractors = [
      {
        userId: admin.id,
        name: "Johnson Electric Services",
        description: "Specializing in residential and commercial electrical services with 20+ years of experience.",
        categoryId: 2, // Electrician
        location: "Portland, OR",
        city: "Portland",
        state: "OR",
        rating: 49, // 4.9 out of 5
        reviewCount: 38,
        isVerified: true,
        isFeatured: true,
        hasActiveSubscription: true,
        imageUrl: "https://images.unsplash.com/photo-1504307651254-35680f356be2"
      },
      {
        userId: admin.id,
        name: "Smith & Sons Plumbing",
        description: "Family-owned plumbing business serving the Seattle area since 1992. Available 24/7 for emergencies.",
        categoryId: 3, // Plumber
        location: "Seattle, WA",
        city: "Seattle",
        state: "WA",
        rating: 48, // 4.8 out of 5
        reviewCount: 45,
        isVerified: true,
        isFeatured: true,
        hasActiveSubscription: true,
        imageUrl: "https://images.unsplash.com/photo-1581141849291-1125c7b692b5"
      },
      {
        userId: admin.id,
        name: "Martinez Home Remodeling",
        description: "Full-service renovation and remodeling experts. Kitchen, bathroom, and whole home renovations.",
        categoryId: 1, // General Contractor
        location: "San Diego, CA",
        city: "San Diego",
        state: "CA",
        rating: 50, // 5.0 out of 5
        reviewCount: 26,
        isVerified: true,
        isFeatured: true,
        hasActiveSubscription: true,
        imageUrl: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a"
      },
      {
        userId: admin.id,
        name: "Green Thumb Landscaping",
        description: "Professional landscape design, installation, and maintenance. Specializing in drought-resistant gardens.",
        categoryId: 6, // Landscaper
        location: "Denver, CO",
        city: "Denver",
        state: "CO",
        rating: 47, // 4.7 out of 5
        reviewCount: 32,
        isVerified: true,
        isFeatured: true,
        hasActiveSubscription: true,
        imageUrl: "https://images.unsplash.com/photo-1532323544230-7191fd51bc1b"
      }
    ];
    
    for (const contractor of seedContractors) {
      await this.createContractor(contractor as InsertContractor);
    }
    console.log("Contractors seeded");
  }
  
  private async seedBlogPosts() {
    const now = new Date();
    const seedBlogPosts = [
      {
        title: "How to Choose the Right Contractor for Your Project",
        slug: "how-to-choose-the-right-contractor",
        content: "<p>Choosing the right contractor is crucial for the success of your project. Here are some steps to help you make the best choice:</p><h2>1. Define Your Project Scope</h2><p>Before you start contacting contractors, have a clear idea of what you want to accomplish. The more details you can provide, the more accurate the estimates will be.</p><h2>2. Ask for Recommendations</h2><p>Word-of-mouth is still one of the best ways to find reliable contractors. Ask friends, family, and neighbors about their experiences.</p><h2>3. Check Credentials</h2><p>Verify that the contractor is licensed, insured, and has the necessary certifications for your project.</p><h2>4. Review Past Work</h2><p>Ask for examples of similar projects the contractor has completed. If possible, speak with previous clients about their experience.</p><h2>5. Get Multiple Bids</h2><p>Obtain at least three quotes from different contractors to compare prices and services offered.</p><h2>6. Interview Potential Contractors</h2><p>Meet with each contractor to discuss your project. Pay attention to their communication style and whether they understand your vision.</p><h2>7. Check References</h2><p>Contact references provided by the contractor to inquire about their experience and satisfaction with the work.</p><h2>8. Review the Contract Carefully</h2><p>Make sure the contract includes a detailed project description, timeline, payment schedule, and warranty information.</p><h2>9. Trust Your Instincts</h2><p>Choose a contractor you feel comfortable with and who you believe will be reliable and responsive.</p><p>Taking the time to thoroughly vet contractors before hiring will save you headaches and ensure your project is completed to your satisfaction.</p>",
        excerpt: "Learn the essential steps to vet and select the perfect contractor for your renovation or construction project.",
        categoryName: "Hiring Guide",
        authorName: "Michael Thompson",
        authorTitle: "Construction Specialist",
        publishedAt: new Date(now.getFullYear(), now.getMonth() - 1, 15),
        imageUrl: "https://images.unsplash.com/photo-1595844730298-b960ff98fee0"
      },
      {
        title: "10 Questions to Ask Before Starting a Renovation",
        slug: "10-questions-before-renovation",
        content: "<p>Planning a renovation can be exciting, but it's important to be prepared. Ask these ten questions before you begin:</p><h2>1. What is my budget?</h2><p>Determine how much you can realistically spend, including a buffer for unexpected costs.</p><h2>2. Do I need permits?</h2><p>Many renovation projects require permits. Check with your local building department about requirements.</p><h2>3. Should I hire an architect or designer?</h2><p>For complex projects, professional design help can be invaluable and may save you money in the long run.</p><h2>4. What is the timeline?</h2><p>Understanding how long your project will take helps with planning and temporary living arrangements if necessary.</p><h2>5. How will this affect my daily life?</h2><p>Consider noise, dust, and access to important areas of your home during the renovation.</p><h2>6. What are the payment terms?</h2><p>Understand when payments are due and never pay the full amount upfront.</p><h2>7. Is the contractor insured and licensed?</h2><p>Verify credentials to protect yourself from liability and ensure quality work.</p><h2>8. Who will be on-site daily?</h2><p>Know who will be supervising the project and how often the main contractor will be present.</p><h2>9. How will changes be handled?</h2><p>Understand the process for change orders and how they might affect the budget and timeline.</p><h2>10. What warranties are offered?</h2><p>Know what guarantees you have on the work performed and for how long.</p><p>Asking these questions before your renovation begins will help ensure a smoother process and fewer surprises along the way.</p>",
        excerpt: "Essential questions to ask contractors, designers, and yourself before beginning any renovation project.",
        categoryName: "Planning",
        authorName: "Sarah Johnson",
        authorTitle: "Interior Designer",
        publishedAt: new Date(now.getFullYear(), now.getMonth() - 1, 28),
        imageUrl: "https://images.unsplash.com/photo-1607400201515-c2c41c07d307"
      }
    ];
    
    for (const blogPost of seedBlogPosts) {
      await this.createBlogPost(blogPost as InsertBlogPost);
    }
    console.log("Blog posts seeded");
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, username));
    return user;
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }
  
  async updateStripeCustomerId(userId: number, stripeCustomerId: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ stripeCustomerId })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }
  
  async updateUserPaymentInfo(userId: number, paymentInfo: {
    hasActiveSubscription: boolean;
    isContractor: boolean;
    stripePaymentIntentId: string;
    paymentDate: Date;
  }): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({
        hasActiveSubscription: paymentInfo.hasActiveSubscription,
        isContractor: paymentInfo.isContractor,
        stripePaymentIntentId: paymentInfo.stripePaymentIntentId,
        paymentDate: paymentInfo.paymentDate
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }
  
  // Category methods
  async getCategories(): Promise<Category[]> {
    return db.select().from(categories);
  }
  
  async getCategory(id: number): Promise<Category | undefined> {
    const [category] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, id));
    return category;
  }
  
  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await db
      .select()
      .from(categories)
      .where(eq(categories.slug, slug));
    return category;
  }
  
  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db
      .insert(categories)
      .values(insertCategory)
      .returning();
    return category;
  }
  
  async updateCategory(id: number, categoryUpdate: Partial<InsertCategory>): Promise<Category | undefined> {
    const [category] = await db
      .update(categories)
      .set(categoryUpdate)
      .where(eq(categories.id, id))
      .returning();
    return category;
  }
  
  async deleteCategory(id: number): Promise<boolean> {
    try {
      await db
        .delete(categories)
        .where(eq(categories.id, id));
      return true;
    } catch (error) {
      console.error("Error deleting category:", error);
      return false;
    }
  }
  
  // Contractor methods
  async getContractors(page?: number, limit?: number): Promise<Contractor[]> {
    if (page !== undefined && limit !== undefined) {
      const offset = (page - 1) * limit;
      return db.select()
        .from(contractors)
        .limit(limit)
        .offset(offset)
        .orderBy(desc(contractors.createdAt));
    }
    
    return db.select().from(contractors).orderBy(desc(contractors.createdAt));
  }
  
  async getContractorsCount(): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(contractors);
    return result[0]?.count || 0;
  }
  
  async getContractor(id: number): Promise<Contractor | undefined> {
    const [contractor] = await db
      .select()
      .from(contractors)
      .where(eq(contractors.id, id));
    return contractor;
  }
  
  async getFeaturedContractors(): Promise<Contractor[]> {
    return db
      .select()
      .from(contractors)
      .where(eq(contractors.isFeatured, true))
      .limit(4);
  }
  
  async getContractorsByCategory(categoryId: number): Promise<Contractor[]> {
    return db
      .select()
      .from(contractors)
      .where(eq(contractors.categoryId, categoryId));
  }
  
  async getContractorsByUser(userId: number): Promise<Contractor[]> {
    return db
      .select()
      .from(contractors)
      .where(eq(contractors.userId, userId));
  }
  
  async searchContractors(query: string, location?: string): Promise<Contractor[]> {
    let whereConditions = [];
    
    if (query && query.trim() !== '') {
      whereConditions.push(
        or(
          like(contractors.name, `%${query}%`),
          like(contractors.description, `%${query}%`)
        )
      );
    }
    
    if (location && location.trim() !== '') {
      // Check if input might be a zipcode
      const zipCodePattern = /^\d{5}(-\d{4})?$/;
      const isZipCode = zipCodePattern.test(location.trim());
      
      if (isZipCode) {
        // Exact match for zipcode
        whereConditions.push(eq(contractors.zipcode, location.trim()));
      } else {
        // Check if it's a US state abbreviation (exact 2 character match)
        const isStateAbbreviation = location.trim().length === 2 && /^[A-Za-z]{2}$/.test(location);
        
        if (isStateAbbreviation) {
          // For state abbreviations, do a more exact match
          whereConditions.push(eq(sql`UPPER(${contractors.state})`, location.trim().toUpperCase()));
        } else {
          // For cities and other location searches, do fuzzy matching
          
          // Normalize location for fuzzy matching (allow numbers for partial zipcode matching)
          const normalizedLocation = location.toLowerCase().replace(/[^a-z0-9]/g, '');
          
          // Use SQL function to normalize city field for comparison
          const normalizedCityCondition = sql`LOWER(REPLACE(${contractors.city}, ' ', '')) LIKE ${'%' + normalizedLocation + '%'}`;
          
          whereConditions.push(
            or(
              normalizedCityCondition,
              like(sql`LOWER(${contractors.state})`, `%${location.toLowerCase()}%`),
              like(contractors.zipcode, `${location}%`) // Partial match on zipcode (e.g. searching "328" would match "32806")
            )
          );
        }
      }
    }
    
    if (whereConditions.length === 0) {
      return this.getContractors();
    }
    
    return db
      .select()
      .from(contractors)
      .where(and(...whereConditions))
      .orderBy(desc(contractors.hasActiveSubscription));
  }
  
  async createContractor(insertContractor: InsertContractor): Promise<Contractor> {
    // Add createdAt field
    const contractorWithDate = {
      ...insertContractor,
      createdAt: new Date()
    };
    
    const [contractor] = await db
      .insert(contractors)
      .values(contractorWithDate)
      .returning();
    
    // Increment count in category
    await this.incrementCategoryCount(contractor.categoryId);
    
    return contractor;
  }
  
  async upsertContractor(contractorData: InsertContractor): Promise<Contractor> {
    // First check if this contractor name exists
    const nameToCheck = contractorData.name;
    
    const [existingContractor] = await db
      .select()
      .from(contractors)
      .where(eq(contractors.name, nameToCheck));
    
    if (existingContractor) {
      // Update existing contractor
      const result = await this.updateContractor(existingContractor.id, contractorData);
      if (!result) {
        throw new Error(`Failed to update contractor with ID ${existingContractor.id}`);
      }
      return result;
    } else {
      // Insert new contractor
      return this.createContractor(contractorData);
    }
  }
  
  async updateContractor(id: number, contractorUpdate: Partial<InsertContractor>): Promise<Contractor | undefined> {
    const existingContractor = await this.getContractor(id);
    if (!existingContractor) return undefined;
    
    const [updatedContractor] = await db
      .update(contractors)
      .set(contractorUpdate)
      .where(eq(contractors.id, id))
      .returning();
    
    // Update category counts if category changed
    if (contractorUpdate.categoryId && contractorUpdate.categoryId !== existingContractor.categoryId) {
      await this.decrementCategoryCount(existingContractor.categoryId);
      await this.incrementCategoryCount(contractorUpdate.categoryId);
    }
    
    return updatedContractor;
  }
  
  async updateContractorSubscription(id: number, hasActiveSubscription: boolean): Promise<Contractor | undefined> {
    const [contractor] = await db
      .update(contractors)
      .set({ hasActiveSubscription })
      .where(eq(contractors.id, id))
      .returning();
    return contractor;
  }
  
  async deleteContractor(id: number): Promise<boolean> {
    const contractor = await this.getContractor(id);
    if (!contractor) return false;
    
    try {
      await db
        .delete(contractors)
        .where(eq(contractors.id, id));
      
      // Decrement category count
      await this.decrementCategoryCount(contractor.categoryId);
      
      return true;
    } catch (error) {
      console.error("Error deleting contractor:", error);
      return false;
    }
  }
  
  async searchContractorsByLocation(location: string): Promise<Contractor[]> {
    if (!location || location.trim() === '') {
      return this.getContractors();
    }
    
    // Check if input might be a zipcode
    const zipCodePattern = /^\d{5}(-\d{4})?$/;
    const isZipCode = zipCodePattern.test(location.trim());
    
    if (isZipCode) {
      // Exact match for zipcode
      return db
        .select()
        .from(contractors)
        .where(eq(contractors.zipcode, location.trim()))
        .orderBy(desc(contractors.hasActiveSubscription));
    }
    
    // Normalize location for fuzzy matching (remove non-alphabetic characters and convert to lowercase)
    const normalizedLocation = location.toLowerCase().replace(/[^a-z0-9]/g, '');
    
    // Check if it's a US state abbreviation (exact 2 character match)
    const isStateAbbreviation = location.trim().length === 2 && /^[A-Za-z]{2}$/.test(location);
    
    let locationCondition;
    
    if (isStateAbbreviation) {
      // For state abbreviations, do a more exact match
      locationCondition = eq(sql`UPPER(${contractors.state})`, location.trim().toUpperCase());
    } else {
      // For cities and other location searches, do fuzzy matching
      
      // Use SQL function to normalize city field for comparison
      const normalizedCityCondition = sql`LOWER(REPLACE(${contractors.city}, ' ', '')) LIKE ${'%' + normalizedLocation + '%'}`;
      
      locationCondition = or(
        normalizedCityCondition,
        like(sql`LOWER(${contractors.state})`, `%${location.toLowerCase()}%`),
        like(contractors.zipcode, `${location}%`) // Partial match on zipcode (e.g. searching "328" would match "32806")
      );
    }
    
    return db
      .select()
      .from(contractors)
      .where(locationCondition)
      .orderBy(desc(contractors.hasActiveSubscription));
  }
  
  async searchContractorsByCategoryAndLocation(categoryId: number, location: string): Promise<Contractor[]> {
    const categoryCondition = eq(contractors.categoryId, categoryId);
    
    if (!location || location.trim() === '') {
      return db
        .select()
        .from(contractors)
        .where(categoryCondition)
        .orderBy(desc(contractors.hasActiveSubscription));
    }
    
    // Check if input might be a zipcode
    const zipCodePattern = /^\d{5}(-\d{4})?$/;
    const isZipCode = zipCodePattern.test(location.trim());
    
    if (isZipCode) {
      // Exact match for zipcode
      return db
        .select()
        .from(contractors)
        .where(and(
          categoryCondition,
          eq(contractors.zipcode, location.trim())
        ))
        .orderBy(desc(contractors.hasActiveSubscription));
    }
    
    // Normalize location for fuzzy matching
    const normalizedLocation = location.toLowerCase().replace(/[^a-z0-9]/g, '');
    
    // Check if it's a US state abbreviation (exact 2 character match)
    const isStateAbbreviation = location.trim().length === 2 && /^[A-Za-z]{2}$/.test(location);
    
    let locationCondition;
    
    if (isStateAbbreviation) {
      // For state abbreviations, do a more exact match
      locationCondition = eq(sql`UPPER(${contractors.state})`, location.trim().toUpperCase());
    } else {
      // For cities and other location searches, do fuzzy matching
      
      // Use SQL function to normalize city field for comparison
      const normalizedCityCondition = sql`LOWER(REPLACE(${contractors.city}, ' ', '')) LIKE ${'%' + normalizedLocation + '%'}`;
      
      locationCondition = or(
        normalizedCityCondition,
        like(sql`LOWER(${contractors.state})`, `%${location.toLowerCase()}%`),
        like(contractors.zipcode, `${location}%`) // Partial match on zipcode
      );
    }
    
    return db
      .select()
      .from(contractors)
      .where(and(categoryCondition, locationCondition))
      .orderBy(desc(contractors.hasActiveSubscription));
  }
  
  private async incrementCategoryCount(categoryId: number): Promise<void> {
    const category = await this.getCategory(categoryId);
    if (category) {
      await db
        .update(categories)
        .set({ count: category.count + 1 })
        .where(eq(categories.id, categoryId));
    }
  }
  
  private async decrementCategoryCount(categoryId: number): Promise<void> {
    const category = await this.getCategory(categoryId);
    if (category) {
      await db
        .update(categories)
        .set({ count: Math.max(0, category.count - 1) })
        .where(eq(categories.id, categoryId));
    }
  }
  
  // Blog post methods
  async getBlogPosts(page?: number, limit?: number): Promise<BlogPost[]> {
    if (page !== undefined && limit !== undefined) {
      const offset = (page - 1) * limit;
      return db
        .select()
        .from(blogPosts)
        .orderBy(desc(blogPosts.createdAt))
        .limit(limit)
        .offset(offset);
    }
    
    return db
      .select()
      .from(blogPosts)
      .orderBy(desc(blogPosts.createdAt));
  }
  
  async getBlogPostsCount(): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(blogPosts);
    return result[0]?.count || 0;
  }
  
  async getPublishedBlogPosts(): Promise<BlogPost[]> {
    return db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.status, 'published'))
      .orderBy(desc(blogPosts.publishedAt));
  }
  
  async getScheduledBlogPosts(): Promise<BlogPost[]> {
    return db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.status, 'scheduled'))
      .orderBy(desc(blogPosts.scheduledAt));
  }
  
  async getDraftBlogPosts(): Promise<BlogPost[]> {
    return db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.status, 'draft'))
      .orderBy(desc(blogPosts.createdAt));
  }
  
  async getBlogPost(id: number): Promise<BlogPost | undefined> {
    const [post] = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.id, id));
    return post;
  }
  
  async getBlogPostBySlug(slug: string): Promise<BlogPost | undefined> {
    const [post] = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.slug, slug));
    return post;
  }
  
  async createBlogPost(insertBlogPost: InsertBlogPost): Promise<BlogPost> {
    // Set default status if not provided
    if (!insertBlogPost.status) {
      insertBlogPost.status = 'draft';
    }
    
    const now = new Date();
    
    const [blogPost] = await db
      .insert(blogPosts)
      .values({
        ...insertBlogPost,
        createdAt: now,
        updatedAt: now
      })
      .returning();
    return blogPost;
  }
  
  async updateBlogPost(id: number, blogPostUpdate: Partial<InsertBlogPost>): Promise<BlogPost | undefined> {
    const [blogPost] = await db
      .update(blogPosts)
      .set({
        ...blogPostUpdate,
        updatedAt: new Date()
      })
      .where(eq(blogPosts.id, id))
      .returning();
    return blogPost;
  }
  
  async scheduleBlogPost(id: number, scheduledDate: Date): Promise<BlogPost | undefined> {
    const [blogPost] = await db
      .update(blogPosts)
      .set({
        status: 'scheduled',
        scheduledAt: scheduledDate,
        updatedAt: new Date()
      })
      .where(eq(blogPosts.id, id))
      .returning();
    return blogPost;
  }
  
  async publishScheduledPosts(): Promise<number> {
    const now = new Date();
    const readyToPublish = await db
      .select()
      .from(blogPosts)
      .where(
        and(
          eq(blogPosts.status, 'scheduled'),
          sql`${blogPosts.scheduledAt} <= ${now}`
        )
      );
    
    if (readyToPublish.length === 0) {
      return 0;
    }
    
    // Publish all posts that are scheduled and past their scheduled date
    await db
      .update(blogPosts)
      .set({
        status: 'published',
        publishedAt: sql`COALESCE(${blogPosts.scheduledAt}, NOW())`,
        updatedAt: now
      })
      .where(
        and(
          eq(blogPosts.status, 'scheduled'),
          sql`${blogPosts.scheduledAt} <= ${now}`
        )
      );
    
    return readyToPublish.length;
  }
  
  async deleteBlogPost(id: number): Promise<boolean> {
    try {
      await db
        .delete(blogPosts)
        .where(eq(blogPosts.id, id));
      return true;
    } catch (error) {
      console.error("Error deleting blog post:", error);
      return false;
    }
  }
  
  // Contact request methods
  async getContactRequests(): Promise<ContactRequest[]> {
    return db
      .select()
      .from(contactRequests)
      .orderBy(desc(contactRequests.createdAt));
  }
  
  async getContactRequest(id: number): Promise<ContactRequest | undefined> {
    const [contactRequest] = await db
      .select()
      .from(contactRequests)
      .where(eq(contactRequests.id, id));
    return contactRequest;
  }
  
  async createContactRequest(insertContactRequest: InsertContactRequest): Promise<ContactRequest> {
    const contactRequestWithDate = {
      ...insertContactRequest,
      createdAt: new Date(),
      isRead: false
    };
    
    const [contactRequest] = await db
      .insert(contactRequests)
      .values(contactRequestWithDate)
      .returning();
    return contactRequest;
  }
  
  async markContactRequestAsRead(id: number): Promise<ContactRequest | undefined> {
    const [contactRequest] = await db
      .update(contactRequests)
      .set({ isRead: true })
      .where(eq(contactRequests.id, id))
      .returning();
    return contactRequest;
  }
  
  async deleteContactRequest(id: number): Promise<boolean> {
    try {
      await db
        .delete(contactRequests)
        .where(eq(contactRequests.id, id));
      return true;
    } catch (error) {
      console.error("Error deleting contact request:", error);
      return false;
    }
  }
  
  // Subscription methods
  async getSubscription(id: number): Promise<Subscription | undefined> {
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.id, id));
    return subscription;
  }
  
  async getSubscriptionByStripeId(stripeSubscriptionId: string): Promise<Subscription | undefined> {
    const [subscription] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.stripeSubscriptionId, stripeSubscriptionId));
    return subscription;
  }
  
  async getSubscriptionsByUser(userId: number): Promise<Subscription[]> {
    return db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, userId));
  }
  
  async createSubscription(insertSubscription: InsertSubscription): Promise<Subscription> {
    const [subscription] = await db
      .insert(subscriptions)
      .values(insertSubscription)
      .returning();
    return subscription;
  }
  
  async updateSubscription(id: number, subscriptionUpdate: Partial<InsertSubscription>): Promise<Subscription | undefined> {
    const [subscription] = await db
      .update(subscriptions)
      .set(subscriptionUpdate)
      .where(eq(subscriptions.id, id))
      .returning();
    return subscription;
  }
}

export const storage = new DatabaseStorage();