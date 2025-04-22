import { pgTable, text, serial, integer, boolean, timestamp, json, jsonb, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations, sql } from "drizzle-orm";

// User schema for authentication
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  isAdmin: boolean("is_admin").default(false).notNull(),
  isContractor: boolean("is_contractor").default(false).notNull(),
  hasActiveSubscription: boolean("has_active_subscription").default(false).notNull(),
  stripeCustomerId: text("stripe_customer_id"),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  paymentDate: timestamp("payment_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  password: true,
  username: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Category schema
export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  icon: text("icon").notNull(), // Stores the icon name (e.g., "hammer", "plug")
  count: integer("count").default(0).notNull(), // Number of contractors in this category
});

export const insertCategorySchema = createInsertSchema(categories).pick({
  name: true,
  slug: true,
  icon: true,
  count: true,
});

export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof categories.$inferSelect;

// Contractor schema
export const contractors = pgTable("contractors", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(), // Reference to user who owns this listing
  name: text("name").notNull().unique(), // Add unique constraint
  description: text("description"),
  categoryId: integer("category_id").notNull(),
  location: text("location"),
  city: text("city"),
  state: text("state"),
  zipcode: text("zipcode"),
  phoneNumber: text("phone_number"),
  email: text("email"),
  website: text("website"),
  googleMapsUrl: text("google_maps_url"),
  // Social media fields
  facebookUrl: text("facebook_url"),
  twitterUrl: text("twitter_url"),
  instagramUrl: text("instagram_url"),
  youtubeUrl: text("youtube_url"),
  tiktokUrl: text("tiktok_url"),
  socialMediaLinks: jsonb("social_media_links").default(sql`'[]'::jsonb`), // For additional platforms
  // Geographic coordinates
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  rating: integer("rating").default(0).notNull(),
  reviewCount: integer("review_count").default(0).notNull(),
  isVerified: boolean("is_verified").default(false).notNull(),
  isFeatured: boolean("is_featured").default(false).notNull(),
  imageUrl: text("image_url"),
  hasActiveSubscription: boolean("has_active_subscription").default(false).notNull(),
  amenities: text("amenities"),
  openingHours: text("opening_hours"),
  importedFromCsv: boolean("imported_from_csv").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertContractorSchema = createInsertSchema(contractors).pick({
  userId: true,
  name: true,
  description: true,
  categoryId: true,
  location: true,
  city: true,
  state: true,
  zipcode: true,
  phoneNumber: true,
  email: true,
  website: true,
  googleMapsUrl: true,
  // Social media fields
  facebookUrl: true,
  twitterUrl: true,
  instagramUrl: true,
  youtubeUrl: true,
  tiktokUrl: true,
  socialMediaLinks: true,
  // Geographic and other fields
  latitude: true,
  longitude: true,
  rating: true,
  reviewCount: true,
  isVerified: true,
  isFeatured: true,
  imageUrl: true,
  hasActiveSubscription: true,
  amenities: true,
  openingHours: true,
  importedFromCsv: true,
});

export type InsertContractor = z.infer<typeof insertContractorSchema>;
export type Contractor = typeof contractors.$inferSelect;

// Blog post schema
export const blogPosts = pgTable("blog_posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  content: text("content").notNull(),
  excerpt: text("excerpt").notNull(),
  categoryName: text("category_name").notNull(),
  authorName: text("author_name").notNull(),
  authorTitle: text("author_title").notNull(),
  status: text("status").default("draft").notNull(), // draft, scheduled, published
  scheduledAt: timestamp("scheduled_at"), // When to publish if scheduled
  publishedAt: timestamp("published_at"), // When it was/will be published
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertBlogPostSchema = createInsertSchema(blogPosts).pick({
  title: true,
  slug: true,
  content: true,
  excerpt: true,
  categoryName: true,
  authorName: true,
  authorTitle: true,
  status: true,
  scheduledAt: true,
  publishedAt: true,
  imageUrl: true,
});

export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;
export type BlogPost = typeof blogPosts.$inferSelect;

// Contact request schema
export const contactRequests = pgTable("contact_requests", {
  id: serial("id").primaryKey(),
  businessName: text("business_name").notNull(),
  email: text("email").notNull(),
  phoneNumber: text("phone_number").notNull(),
  category: text("category").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  isRead: boolean("is_read").default(false).notNull(),
});

export const insertContactRequestSchema = createInsertSchema(contactRequests).pick({
  businessName: true,
  email: true,
  phoneNumber: true,
  category: true,
  message: true,
});

export type InsertContactRequest = z.infer<typeof insertContactRequestSchema>;
export type ContactRequest = typeof contactRequests.$inferSelect;

// Subscriptions schema
export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  contractorId: integer("contractor_id").notNull(),
  stripeSubscriptionId: text("stripe_subscription_id").notNull(),
  status: text("status").notNull(), // active, canceled, past_due, etc.
  priceId: text("price_id").notNull(),
  currentPeriodStart: timestamp("current_period_start").notNull(),
  currentPeriodEnd: timestamp("current_period_end").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  canceledAt: timestamp("canceled_at"),
});

export const insertSubscriptionSchema = createInsertSchema(subscriptions).pick({
  userId: true,
  contractorId: true,
  stripeSubscriptionId: true,
  status: true,
  priceId: true,
  currentPeriodStart: true,
  currentPeriodEnd: true,
  canceledAt: true,
});

export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type Subscription = typeof subscriptions.$inferSelect;

// Define table relationships
export const usersRelations = relations(users, ({ many }) => ({
  contractors: many(contractors),
  subscriptions: many(subscriptions),
}));

export const contractorsRelations = relations(contractors, ({ one, many }) => ({
  owner: one(users, {
    fields: [contractors.userId],
    references: [users.id],
  }),
  category: one(categories, {
    fields: [contractors.categoryId],
    references: [categories.id],
  }),
  subscriptions: many(subscriptions),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  contractors: many(contractors),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id],
  }),
  contractor: one(contractors, {
    fields: [subscriptions.contractorId],
    references: [contractors.id],
  }),
}));