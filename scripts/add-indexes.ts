import { db } from "../server/db";
import { sql } from "drizzle-orm";

/**
 * Script to add complex indexes to the contractors table without dropping existing data
 */
async function addIndexes() {
  console.log("Starting to add indexes to contractors table...");
  
  try {
    // Create index on category_id, city
    console.log("Creating index on (category_id, city)...");
    try {
      await db.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_category_city 
        ON contractors (category_id, city);
      `);
      console.log("✅ Created index on (category_id, city)");
    } catch (err) {
      console.warn("⚠️ Could not create index on (category_id, city):", err);
    }
    
    // Create index on category_id, state
    console.log("Creating index on (category_id, state)...");
    try {
      await db.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_category_state 
        ON contractors (category_id, state);
      `);
      console.log("✅ Created index on (category_id, state)");
    } catch (err) {
      console.warn("⚠️ Could not create index on (category_id, state):", err);
    }
    
    // Create index on category_id, zipcode
    console.log("Creating index on (category_id, zipcode)...");
    try {
      await db.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_category_zipcode 
        ON contractors (category_id, zipcode);
      `);
      console.log("✅ Created index on (category_id, zipcode)");
    } catch (err) {
      console.warn("⚠️ Could not create index on (category_id, zipcode):", err);
    }
    
    // Create index on category_id, city, state
    console.log("Creating index on (category_id, city, state)...");
    try {
      await db.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_category_city_state 
        ON contractors (category_id, city, state);
      `);
      console.log("✅ Created index on (category_id, city, state)");
    } catch (err) {
      console.warn("⚠️ Could not create index on (category_id, city, state):", err);
    }
    
    // Create index on city, state, zipcode for location searches
    console.log("Creating index on (city, state, zipcode)...");
    try {
      await db.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_location 
        ON contractors (city, state, zipcode);
      `);
      console.log("✅ Created index on (city, state, zipcode)");
    } catch (err) {
      console.warn("⚠️ Could not create index on (city, state, zipcode):", err);
    }
    
    // Add full-text search index for better text searching
    console.log("Creating full-text search index...");
    try {
      await db.execute(sql`
        CREATE EXTENSION IF NOT EXISTS pg_trgm;
      `);
      await db.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_contractors_name_trgm
        ON contractors USING gin (name gin_trgm_ops);
      `);
      await db.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_contractors_city_trgm
        ON contractors USING gin (city gin_trgm_ops);
      `);
      await db.execute(sql`
        CREATE INDEX IF NOT EXISTS idx_contractors_state_trgm
        ON contractors USING gin (state gin_trgm_ops);
      `);
      console.log("✅ Created full-text search indexes");
    } catch (err) {
      console.warn("⚠️ Could not create full-text search indexes (requires pg_trgm extension):", err);
    }
    
    console.log("\n✅ All index operations completed!");
    
  } catch (error) {
    console.error("❌ Error adding indexes:", error);
  } finally {
    process.exit(0);
  }
}

// Run the function
addIndexes().catch(err => {
  console.error("Error in add-indexes script:", err);
  process.exit(1);
});