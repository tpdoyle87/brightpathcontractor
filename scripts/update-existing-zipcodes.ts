import { db } from "../server/db";
import { sql } from "drizzle-orm";

/**
 * Script to update existing contractors with zipcode information
 */
async function updateExistingZipcodes() {
  console.log("Starting to update existing contractor zipcodes...");
  
  try {
    // First update from state field
    console.log("1. Finding contractors with state field containing zipcode...");
    const contractorsWithZipcodeInState = await db.execute(sql`
      SELECT id, name, state, location FROM contractors 
      WHERE state ~ '[0-9]{5}' AND (zipcode IS NULL OR zipcode = '')
    `);
    
    console.log(`Found ${contractorsWithZipcodeInState.rowCount} contractors with state containing zipcode`);
    
    // Process each one
    for (const row of contractorsWithZipcodeInState.rows) {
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
    
    // Second, find contractors with location field containing zipcode but no zipcode field
    console.log("\n2. Finding contractors with location field containing zipcode...");
    const contractorsWithZipcodeInLocation = await db.execute(sql`
      SELECT id, name, state, location, city FROM contractors 
      WHERE location ~ '[0-9]{5}' AND (zipcode IS NULL OR zipcode = '')
    `);
    
    console.log(`Found ${contractorsWithZipcodeInLocation.rowCount} contractors with location containing zipcode`);
    
    // Process each one
    for (const row of contractorsWithZipcodeInLocation.rows) {
      try {
        const id = row.id;
        const name = row.name;
        const location = row.location;
        let state = row.state || "";
        const city = row.city || "";
        
        // Extract zipcode from location
        let zipcode = null;
        const zipMatch = location.match(/(\d{5}(?:-\d{4})?)/);
        
        if (zipMatch) {
          zipcode = zipMatch[1];
          console.log(`Extracted zipcode "${zipcode}" from location for "${name}" (ID: ${id})`);
          
          // If state is empty, see if we can extract it
          if (!state || state === "") {
            const stateMatch = location.match(/,\s*([A-Z]{2})\s+\d{5}/);
            if (stateMatch) {
              state = stateMatch[1];
              console.log(`Extracted state "${state}" from location for "${name}"`);
            }
          }
          
          // Update the contractor record
          await db.execute(sql`
            UPDATE contractors 
            SET zipcode = ${zipcode}, state = COALESCE(${state}, state)
            WHERE id = ${id}
          `);
          
          console.log(`✅ Updated contractor "${name}" with zipcode="${zipcode}"`);
        } else {
          console.log(`⚠️ No zipcode found in location "${location}" for contractor "${name}" (ID: ${id})`);
        }
      } catch (error) {
        console.error(`❌ Error updating contractor ID ${row.id}:`, error);
      }
    }
    
    // Third, find any with empty state or improper state format and fix
    console.log("\n3. Fixing improper state formats...");
    const contractorsWithImproperState = await db.execute(sql`
      SELECT id, name, state, location FROM contractors
      WHERE state IS NOT NULL AND LENGTH(state) > 2
    `);
    
    console.log(`Found ${contractorsWithImproperState.rowCount} contractors with improper state format`);
    
    for (const row of contractorsWithImproperState.rows) {
      try {
        const id = row.id;
        const name = row.name;
        const state = row.state;
        const location = row.location;
        
        // Check if the state contains more than just a 2-letter code
        const stateMatch = state.match(/^([A-Z]{2})/);
        
        if (stateMatch) {
          const properState = stateMatch[1];
          
          // Update only if it's different
          if (properState !== state) {
            console.log(`Fixing state for "${name}" (ID: ${id}): "${state}" -> "${properState}"`);
            
            await db.execute(sql`
              UPDATE contractors
              SET state = ${properState}
              WHERE id = ${id}
            `);
            
            console.log(`✅ Updated contractor "${name}" with proper state format`);
          }
        } else {
          // Try to extract from location if possible
          const locationStateMatch = location?.match(/,\s*([A-Z]{2})\s+/);
          
          if (locationStateMatch) {
            const extractedState = locationStateMatch[1];
            console.log(`Extracting state from location for "${name}" (ID: ${id}): "${extractedState}"`);
            
            await db.execute(sql`
              UPDATE contractors
              SET state = ${extractedState}
              WHERE id = ${id}
            `);
            
            console.log(`✅ Updated contractor "${name}" with state from location`);
          } else {
            console.log(`⚠️ Could not fix state "${state}" for contractor "${name}" (ID: ${id})`);
          }
        }
      } catch (error) {
        console.error(`❌ Error fixing state for contractor ID ${row.id}:`, error);
      }
    }
    
    console.log("\n✅ Zipcode and state update completed!");
    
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