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
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_category_city 
      ON contractors (category_id, city);
    `);
    console.log("✅ Created index on (category_id, city)");
    
    // Create index on category_id, state
    console.log("Creating index on (category_id, state)...");
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_category_state 
      ON contractors (category_id, state);
    `);
    console.log("✅ Created index on (category_id, state)");
    
    // Create index on category_id, zipcode
    console.log("Creating index on (category_id, zipcode)...");
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_category_zipcode 
      ON contractors (category_id, zipcode);
    `);
    console.log("✅ Created index on (category_id, zipcode)");
    
    // Create index on category_id, city, state
    console.log("Creating index on (category_id, city, state)...");
    await db.execute(sql`
      CREATE INDEX IF NOT EXISTS idx_category_city_state 
      ON contractors (category_id, city, state);
    `);
    console.log("✅ Created index on (category_id, city, state)");
    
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
      console.log("✅ Created full-text search indexes");
    } catch (err) {
      console.warn("⚠️ Could not create full-text search indexes (requires pg_trgm extension):", err);
    }
    
    console.log("\n✅ All indexes created successfully!");
    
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