import { db } from "../server/db";
import { sql } from "drizzle-orm";

/**
 * Script to update existing contractors with zipcode information
 */
async function updateExistingZipcodes() {
  console.log("Starting to update existing contractor zipcodes...");
  
  try {
    // Get all contractors that have state but not zipcode
    console.log("Finding contractors with state but no zipcode...");
    const contractorsWithoutZipcode = await db.execute(sql`
      SELECT id, name, state FROM contractors 
      WHERE zipcode IS NULL AND state IS NOT NULL
    `);
    
    console.log(`Found ${contractorsWithoutZipcode.rowCount} contractors to update`);
    
    // Process each one
    for (const row of contractorsWithoutZipcode.rows) {
      try {
        const id = row.id;
        const name = row.name;
        const state = row.state;
        
        // Extract zipcode if state has it embedded (e.g., "FL 32806")
        let extractedState = state;
        let zipcode = null;
        
        const zipMatch = state.match(/(\d{5}(?:-\d{4})?)/);
        if (zipMatch) {
          zipcode = zipMatch[1];
          // Remove the zipcode from the state string
          extractedState = state.replace(zipcode, "").trim();
        }
        
        if (zipcode) {
          console.log(`Updating contractor "${name}" (ID: ${id}) with state="${extractedState}" and zipcode="${zipcode}"`);
          
          // Update the contractor record
          await db.execute(sql`
            UPDATE contractors 
            SET state = ${extractedState}, zipcode = ${zipcode}
            WHERE id = ${id}
          `);
          
          console.log(`✅ Updated contractor "${name}"`);
        } else {
          console.log(`⚠️ No zipcode found in state "${state}" for contractor "${name}" (ID: ${id})`);
        }
      } catch (error) {
        console.error(`❌ Error updating contractor ID ${row.id}:`, error);
      }
    }
    
    console.log("\n✅ Zipcode update completed!");
    
  } catch (error) {
    console.error("❌ Error updating zipcodes:", error);
  } finally {
    process.exit(0);
  }
}

// Run the function
updateExistingZipcodes().catch(err => {
  console.error("Error in update-existing-zipcodes script:", err);
  process.exit(1);
});