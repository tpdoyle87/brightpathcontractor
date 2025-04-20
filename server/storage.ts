import { 
  User, InsertUser, 
  Category, InsertCategory,
  Contractor, InsertContractor,
  BlogPost, InsertBlogPost,
  ContactRequest, InsertContactRequest
} from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";

const MemoryStore = createMemoryStore(session);

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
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
  searchContractors(query: string, location?: string): Promise<Contractor[]>;
  createContractor(contractor: InsertContractor): Promise<Contractor>;
  updateContractor(id: number, contractor: Partial<InsertContractor>): Promise<Contractor | undefined>;
  deleteContractor(id: number): Promise<boolean>;
  
  // Blog post methods
  getBlogPosts(): Promise<BlogPost[]>;
  getBlogPost(id: number): Promise<BlogPost | undefined>;
  getBlogPostBySlug(slug: string): Promise<BlogPost | undefined>;
  createBlogPost(post: InsertBlogPost): Promise<BlogPost>;
  updateBlogPost(id: number, post: Partial<InsertBlogPost>): Promise<BlogPost | undefined>;
  deleteBlogPost(id: number): Promise<boolean>;
  
  // Contact request methods
  getContactRequests(): Promise<ContactRequest[]>;
  getContactRequest(id: number): Promise<ContactRequest | undefined>;
  createContactRequest(request: InsertContactRequest): Promise<ContactRequest>;
  markContactRequestAsRead(id: number): Promise<ContactRequest | undefined>;
  deleteContactRequest(id: number): Promise<boolean>;
  
  // Session store
  sessionStore: session.SessionStore;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private categories: Map<number, Category>;
  private contractors: Map<number, Contractor>;
  private blogPosts: Map<number, BlogPost>;
  private contactRequests: Map<number, ContactRequest>;
  sessionStore: session.SessionStore;
  
  private userIdCounter: number = 1;
  private categoryIdCounter: number = 1;
  private contractorIdCounter: number = 1;
  private blogPostIdCounter: number = 1;
  private contactRequestIdCounter: number = 1;

  constructor() {
    this.users = new Map();
    this.categories = new Map();
    this.contractors = new Map();
    this.blogPosts = new Map();
    this.contactRequests = new Map();
    
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000 // prune expired entries every 24h
    });
    
    // Seed initial admin user
    this.createUser({
      username: "admin",
      password: "$2b$10$JObV1pF3jNDYCVK25sNZ/.AJm13G6gYT9.a0pNT7AQ8JBnFriwt1i", // Hashed "admin123"
      isAdmin: true
    } as any);
    
    // Seed initial categories
    this.seedCategories();
    // Seed initial contractors
    this.seedContractors();
    // Seed initial blog posts
    this.seedBlogPosts();
  }

  private seedCategories() {
    const categories = [
      { name: "General Contractors", slug: "general-contractors", icon: "hammer", count: 284 },
      { name: "Electricians", slug: "electricians", icon: "plug", count: 176 },
      { name: "Plumbers", slug: "plumbers", icon: "faucet", count: 152 },
      { name: "Painters", slug: "painters", icon: "paint-roller", count: 143 },
      { name: "HVAC Technicians", slug: "hvac-technicians", icon: "snowflake", count: 118 },
      { name: "Landscapers", slug: "landscapers", icon: "tree", count: 97 }
    ];
    
    categories.forEach(cat => {
      this.createCategory(cat as InsertCategory);
    });
  }
  
  private seedContractors() {
    const contractors = [
      {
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
        imageUrl: "https://images.unsplash.com/photo-1504307651254-35680f356be2"
      },
      {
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
        imageUrl: "https://images.unsplash.com/photo-1581141849291-1125c7b692b5"
      },
      {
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
        imageUrl: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a"
      },
      {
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
        imageUrl: "https://images.unsplash.com/photo-1532323544230-7191fd51bc1b"
      },
      {
        name: "Apex Construction Group",
        description: "Full-service construction company specializing in commercial and residential projects. Licensed and insured.",
        categoryId: 1, // General Contractor
        location: "Chicago, IL",
        city: "Chicago",
        state: "IL",
        rating: 49, // 4.9 out of 5
        reviewCount: 36,
        isVerified: true,
        isFeatured: false,
        imageUrl: "https://images.unsplash.com/photo-1503387762-592deb58ef4e"
      },
      {
        name: "Precision Roofing Solutions",
        description: "Expert roof installation, repair, and maintenance. Serving residential and commercial clients for over 15 years.",
        categoryId: 1, // General Contractor
        location: "Houston, TX",
        city: "Houston",
        state: "TX",
        rating: 47, // 4.7 out of 5
        reviewCount: 28,
        isVerified: true,
        isFeatured: false,
        imageUrl: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e"
      }
    ];
    
    contractors.forEach(contractor => {
      this.createContractor(contractor as InsertContractor);
    });
  }
  
  private seedBlogPosts() {
    const now = new Date();
    const blogs = [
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
      },
      {
        title: "Understanding Contractor Estimates and Bids",
        slug: "understanding-contractor-estimates",
        content: "<p>Getting estimates from contractors is an essential part of planning any home improvement project. Here's how to understand and compare them effectively:</p><h2>The Difference Between Estimates and Bids</h2><p>An estimate is a rough calculation of costs, while a bid is a more formal offer with specific pricing and terms.</p><h2>What Should Be Included</h2><p>A thorough estimate or bid should include:</p><ul><li>Detailed description of the work</li><li>Materials to be used and their costs</li><li>Labor costs</li><li>Timeline for completion</li><li>Payment schedule</li><li>Permit fees</li><li>Cleanup provisions</li><li>Warranty information</li></ul><h2>Red Flags to Watch For</h2><p>Be wary of estimates that:</p><ul><li>Are significantly lower than others</li><li>Lack detail</li><li>Require large upfront payments</li><li>Don't include all necessary permits</li><li>Have vague language about additional costs</li></ul><h2>How to Compare Multiple Bids</h2><p>When comparing bids, make sure you're looking at equivalent services and materials. Create a spreadsheet to compare line items across different contractors.</p><h2>Negotiating the Estimate</h2><p>If a bid is higher than expected, ask the contractor where costs could be reduced. Sometimes using different materials or adjusting the scope can bring the price down without compromising quality.</p><h2>Getting It in Writing</h2><p>Once you've selected a contractor, make sure all details from the estimate are included in your contract. Verbal agreements can lead to misunderstandings.</p><p>Understanding contractor estimates will help you make informed decisions and avoid unexpected costs during your project.</p>",
        excerpt: "How to read and compare contractor bids, and what to look for to avoid unexpected costs and surprises.",
        categoryName: "Costs & Budgeting",
        authorName: "David Wilson",
        authorTitle: "Project Manager",
        publishedAt: new Date(now.getFullYear(), now.getMonth() - 2, 10),
        imageUrl: "https://images.unsplash.com/photo-1556156653-e5a7676c5685"
      }
    ];
    
    blogs.forEach(blog => {
      this.createBlogPost(blog as InsertBlogPost);
    });
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username.toLowerCase() === username.toLowerCase(),
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userIdCounter++;
    const user: User = { ...insertUser, id } as User;
    this.users.set(id, user);
    return user;
  }
  
  // Category methods
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }
  
  async getCategory(id: number): Promise<Category | undefined> {
    return this.categories.get(id);
  }
  
  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    return Array.from(this.categories.values()).find(
      (category) => category.slug === slug,
    );
  }
  
  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = this.categoryIdCounter++;
    const category: Category = { ...insertCategory, id };
    this.categories.set(id, category);
    return category;
  }
  
  async updateCategory(id: number, categoryUpdate: Partial<InsertCategory>): Promise<Category | undefined> {
    const category = this.categories.get(id);
    if (!category) return undefined;
    
    const updatedCategory = { ...category, ...categoryUpdate };
    this.categories.set(id, updatedCategory);
    return updatedCategory;
  }
  
  async deleteCategory(id: number): Promise<boolean> {
    return this.categories.delete(id);
  }
  
  // Contractor methods
  async getContractors(): Promise<Contractor[]> {
    return Array.from(this.contractors.values());
  }
  
  async getContractor(id: number): Promise<Contractor | undefined> {
    return this.contractors.get(id);
  }
  
  async getFeaturedContractors(): Promise<Contractor[]> {
    return Array.from(this.contractors.values()).filter(
      (contractor) => contractor.isFeatured
    );
  }
  
  async getContractorsByCategory(categoryId: number): Promise<Contractor[]> {
    return Array.from(this.contractors.values()).filter(
      (contractor) => contractor.categoryId === categoryId
    );
  }
  
  async searchContractors(query: string, location?: string): Promise<Contractor[]> {
    let results = Array.from(this.contractors.values());
    
    if (query) {
      const lowercaseQuery = query.toLowerCase();
      results = results.filter(contractor => 
        contractor.name.toLowerCase().includes(lowercaseQuery) || 
        contractor.description.toLowerCase().includes(lowercaseQuery)
      );
    }
    
    if (location) {
      const lowercaseLocation = location.toLowerCase();
      results = results.filter(contractor => 
        contractor.location.toLowerCase().includes(lowercaseLocation) ||
        contractor.city.toLowerCase().includes(lowercaseLocation) ||
        contractor.state.toLowerCase().includes(lowercaseLocation)
      );
    }
    
    return results;
  }
  
  async createContractor(insertContractor: InsertContractor): Promise<Contractor> {
    const id = this.contractorIdCounter++;
    const contractor: Contractor = { ...insertContractor, id };
    this.contractors.set(id, contractor);
    
    // Update category count
    const category = this.categories.get(contractor.categoryId);
    if (category) {
      this.categories.set(category.id, {
        ...category,
        count: category.count + 1
      });
    }
    
    return contractor;
  }
  
  async updateContractor(id: number, contractorUpdate: Partial<InsertContractor>): Promise<Contractor | undefined> {
    const contractor = this.contractors.get(id);
    if (!contractor) return undefined;
    
    const updatedContractor = { ...contractor, ...contractorUpdate };
    this.contractors.set(id, updatedContractor);
    
    // If category changed, update category counts
    if (contractorUpdate.categoryId && contractorUpdate.categoryId !== contractor.categoryId) {
      const oldCategory = this.categories.get(contractor.categoryId);
      const newCategory = this.categories.get(contractorUpdate.categoryId);
      
      if (oldCategory) {
        this.categories.set(oldCategory.id, {
          ...oldCategory,
          count: Math.max(0, oldCategory.count - 1)
        });
      }
      
      if (newCategory) {
        this.categories.set(newCategory.id, {
          ...newCategory,
          count: newCategory.count + 1
        });
      }
    }
    
    return updatedContractor;
  }
  
  async deleteContractor(id: number): Promise<boolean> {
    const contractor = this.contractors.get(id);
    if (!contractor) return false;
    
    // Update category count
    const category = this.categories.get(contractor.categoryId);
    if (category) {
      this.categories.set(category.id, {
        ...category,
        count: Math.max(0, category.count - 1)
      });
    }
    
    return this.contractors.delete(id);
  }
  
  // Blog post methods
  async getBlogPosts(): Promise<BlogPost[]> {
    return Array.from(this.blogPosts.values()).sort((a, b) => 
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
  }
  
  async getBlogPost(id: number): Promise<BlogPost | undefined> {
    return this.blogPosts.get(id);
  }
  
  async getBlogPostBySlug(slug: string): Promise<BlogPost | undefined> {
    return Array.from(this.blogPosts.values()).find(
      (post) => post.slug === slug
    );
  }
  
  async createBlogPost(insertBlogPost: InsertBlogPost): Promise<BlogPost> {
    const id = this.blogPostIdCounter++;
    const blogPost: BlogPost = { ...insertBlogPost, id };
    this.blogPosts.set(id, blogPost);
    return blogPost;
  }
  
  async updateBlogPost(id: number, blogPostUpdate: Partial<InsertBlogPost>): Promise<BlogPost | undefined> {
    const blogPost = this.blogPosts.get(id);
    if (!blogPost) return undefined;
    
    const updatedBlogPost = { ...blogPost, ...blogPostUpdate };
    this.blogPosts.set(id, updatedBlogPost);
    return updatedBlogPost;
  }
  
  async deleteBlogPost(id: number): Promise<boolean> {
    return this.blogPosts.delete(id);
  }
  
  // Contact request methods
  async getContactRequests(): Promise<ContactRequest[]> {
    return Array.from(this.contactRequests.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }
  
  async getContactRequest(id: number): Promise<ContactRequest | undefined> {
    return this.contactRequests.get(id);
  }
  
  async createContactRequest(insertContactRequest: InsertContactRequest): Promise<ContactRequest> {
    const id = this.contactRequestIdCounter++;
    const contactRequest: ContactRequest = { 
      ...insertContactRequest, 
      id, 
      createdAt: new Date(),
      isRead: false
    };
    this.contactRequests.set(id, contactRequest);
    return contactRequest;
  }
  
  async markContactRequestAsRead(id: number): Promise<ContactRequest | undefined> {
    const contactRequest = this.contactRequests.get(id);
    if (!contactRequest) return undefined;
    
    const updatedContactRequest = { ...contactRequest, isRead: true };
    this.contactRequests.set(id, updatedContactRequest);
    return updatedContactRequest;
  }
  
  async deleteContactRequest(id: number): Promise<boolean> {
    return this.contactRequests.delete(id);
  }
}

export const storage = new MemStorage();
