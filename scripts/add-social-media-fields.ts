import { db } from "../server/db";
import { sql } from "drizzle-orm";

/**
 * Script to add social media fields to contractors table
 */
async function addSocialMediaFields() {
  console.log("Starting to add social media fields to contractors table...");
  
  try {
    // Add the new social media fields to the contractors table
    console.log("Adding Facebook, Twitter, Instagram, YouTube and TikTok fields...");
    
    // First check if fields exist to avoid errors
    const result = await db.execute(sql`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'contractors'
      AND column_name IN ('facebook_url', 'twitter_url', 'instagram_url', 'youtube_url', 'tiktok_url')
    `);
    
    const existingColumns = result.rows.map(row => row.column_name);
    console.log("Existing social media columns:", existingColumns);
    
    // Only add columns that don't exist yet
    if (!existingColumns.includes('facebook_url')) {
      console.log("Adding facebook_url column...");
      await db.execute(sql`
        ALTER TABLE contractors
        ADD COLUMN facebook_url TEXT
      `);
      console.log("✅ Added facebook_url column");
    }
    
    if (!existingColumns.includes('twitter_url')) {
      console.log("Adding twitter_url column...");
      await db.execute(sql`
        ALTER TABLE contractors
        ADD COLUMN twitter_url TEXT
      `);
      console.log("✅ Added twitter_url column");
    }
    
    if (!existingColumns.includes('instagram_url')) {
      console.log("Adding instagram_url column...");
      await db.execute(sql`
        ALTER TABLE contractors
        ADD COLUMN instagram_url TEXT
      `);
      console.log("✅ Added instagram_url column");
    }
    
    if (!existingColumns.includes('youtube_url')) {
      console.log("Adding youtube_url column...");
      await db.execute(sql`
        ALTER TABLE contractors
        ADD COLUMN youtube_url TEXT
      `);
      console.log("✅ Added youtube_url column");
    }
    
    if (!existingColumns.includes('tiktok_url')) {
      console.log("Adding tiktok_url column...");
      await db.execute(sql`
        ALTER TABLE contractors
        ADD COLUMN tiktok_url TEXT
      `);
      console.log("✅ Added tiktok_url column");
    }
    
    // Also add a general social_media_links field to store any additional platforms as JSON
    if (!existingColumns.includes('social_media_links')) {
      console.log("Adding social_media_links column...");
      await db.execute(sql`
        ALTER TABLE contractors
        ADD COLUMN social_media_links JSONB DEFAULT '[]'::jsonb
      `);
      console.log("✅ Added social_media_links column");
    }
    
    console.log("\n✅ All social media fields added successfully!");
    
  } catch (error) {
    console.error("❌ Error adding social media fields:", error);
  } finally {
    process.exit(0);
  }
}

// Run the function
addSocialMediaFields().catch(err => {
  console.error("Error in add-social-media-fields script:", err);
  process.exit(1);
});