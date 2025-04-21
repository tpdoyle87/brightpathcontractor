import { db } from "../server/db";
import { sql } from "drizzle-orm";

/**
 * Script to add zipcode column to contractors table
 */
async function addZipcodeColumn() {
  console.log("Starting to add zipcode column to contractors table...");
  
  try {
    // Check if zipcode column already exists
    console.log("Checking if zipcode column already exists...");
    try {
      await db.execute(sql`
        SELECT zipcode FROM contractors LIMIT 1;
      `);
      console.log("✅ Zipcode column already exists");
    } catch (error) {
      // Add zipcode column if it doesn't exist
      console.log("Adding zipcode column...");
      await db.execute(sql`
        ALTER TABLE contractors ADD COLUMN IF NOT EXISTS zipcode TEXT;
      `);
      console.log("✅ Added zipcode column to contractors table");
    }
    
    console.log("\n✅ All changes applied successfully!");
    
  } catch (error) {
    console.error("❌ Error updating contractors table:", error);
  } finally {
    process.exit(0);
  }
}

// Run the function
addZipcodeColumn().catch(err => {
  console.error("Error in add-zipcode-column script:", err);
  process.exit(1);
});