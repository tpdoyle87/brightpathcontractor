import { storage } from "../server/storage";
import { db } from "../server/db";
import fs from "fs";
import csvParser from "csv-parser";
import path from "path";
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { Readable } from 'stream';

// Calculate dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Path to the CSV file
const CSV_FILE_PATH = path.join(__dirname, "../attached_assets/G-Maps-Extractor-10-contractors-2025-04-20.csv");

interface CsvRow {
  Name: string;
  Description: string;
  Fulladdress: string;
  Street: string;
  Municipality: string;
  Categories: string;
  "Time Zone": string;
  Amenities: string;
  Phone: string;
  Phones: string;
  Claimed: string;
  "Review Count": string;
  "Average Rating": string;
  "Review URL": string;
  "Google Maps URL": string;
  Latitude: string;
  Longitude: string;
  Website: string;
  Domain: string;
  "Opening Hours": string;
  "Featured Image": string;
  [key: string]: string;
}

async function importContractors() {
  console.log("Starting contractor import from CSV...");
  
  try {
    // Read the CSV file contents
    const fileContent = fs.readFileSync(CSV_FILE_PATH, 'utf8');
    console.log("CSV file loaded successfully");
    
    // Debug - print first 200 characters of the CSV
    console.log("CSV file preview:", fileContent.substring(0, 200));
    
    // Parse the CSV file
    const results: CsvRow[] = [];
    
    await new Promise<void>((resolve, reject) => {
      // Create a readable stream from the file content
      const readableStream = new Readable();
      readableStream._read = () => {}; // Required but not used
      readableStream.push(fileContent);
      readableStream.push(null); // End the stream
      
      readableStream
        .pipe(csvParser({
          strict: true,
          headers: true,
          trim: true
        }))
        .on('data', (data: any) => {
          // Debug - print the first data row
          if (results.length === 0) {
            console.log("First data row:", JSON.stringify(data));
          }
          results.push(data);
        })
        .on('end', () => {
          console.log("CSV parsing complete");
          resolve();
        })
        .on('error', (error) => {
          console.error("CSV parsing error:", error);
          reject(error);
        });
    });
    
    console.log(`Successfully parsed CSV file. Found ${results.length} contractors.`);
    
    // Get general contractor category (or create if doesn't exist)
    let generalCategory = await storage.getCategoryBySlug('general-contractors');
    if (!generalCategory) {
      generalCategory = await storage.createCategory({
        name: "General Contractors",
        slug: "general-contractors",
        icon: "hammer",
        count: 0
      });
      console.log("Created 'General Contractors' category");
    }
    
    // Get admin user for ownership
    const users = await storage.getUserByUsername("admin");
    console.log("Admin user:", users ? "Found" : "Not found");
    
    // If no admin user, get the first user
    let userId = 1; // Default to user ID 1 if no admin found
    
    const successes: string[] = [];
    const errors: string[] = [];
    
    // Import contractors
    for (const row of results) {
      try {
        // Debug - print row
        console.log("Processing row:", JSON.stringify(row).substring(0, 100) + "...");
        
        // Extract contractor details from CSV (handle various column name formats)
        const name = row["Name"] || row["name"] || "";
        console.log("Extracted name:", name);
        
        if (!name) {
          errors.push(`Row skipped: No name provided`);
          continue;
        }
        
        // Parse categories to determine the most appropriate category
        let categoryId = generalCategory.id; // Default to general contractor
        const categoryText = row["Categories"] || row["categories"] || "";
        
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
          }
        }
        
        // Parse location
        const location = row["Fulladdress"] || row["fulladdress"] || "";
        let city = row["Municipality"] || row["municipality"] || "";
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
        const ratingText = row["Average Rating"] || row["average_rating"] || "0";
        const rating = Math.round(parseFloat(ratingText) * 10); // Convert 4.7 to 47
        
        // Parse review count
        const reviewCountText = row["Review Count"] || row["review_count"] || "0";
        const reviewCount = parseInt(reviewCountText, 10) || 0;
        
        // Create contractor object
        const contractorData = {
          userId: userId,
          name: name,
          description: row["Description"] || row["description"] || "",
          categoryId,
          location,
          city,
          state,
          phoneNumber: row["Phone"] || row["phone"] || "",
          website: row["Website"] || row["website"] || "",
          googleMapsUrl: row["Google Maps URL"] || row["google_maps_url"] || "",
          latitude: row["Latitude"] ? parseFloat(row["Latitude"]) : null,
          longitude: row["Longitude"] ? parseFloat(row["Longitude"]) : null,
          rating,
          reviewCount,
          isVerified: row["Claimed"] === "YES" || row["claimed"] === "YES",
          isFeatured: false, // Default to not featured
          hasActiveSubscription: false, // Default to no subscription
          amenities: row["Amenities"] || row["amenities"] || "",
          openingHours: row["Opening Hours"] || row["opening_hours"] || "",
          importedFromCsv: true
        };
        
        // Try to create contractor (will fail if name already exists due to unique constraint)
        try {
          console.log("Creating contractor:", name);
          await storage.createContractor(contractorData as any);
          successes.push(`Imported "${name}" successfully`);
          console.log(`✅ Imported "${name}" successfully`);
        } catch (error) {
          console.error("Error creating contractor:", error);
          // If error is due to unique constraint violation, log it as a skipped record
          if (String(error).includes('unique constraint')) {
            errors.push(`Skipped "${name}": Contractor with this name already exists`);
            console.log(`⚠️ Skipped "${name}": Contractor with this name already exists`);
          } else {
            throw error; // Rethrow other errors
          }
        }
      } catch (error: any) {
        const errorMsg = `Error processing row: ${error?.message || String(error)}`;
        errors.push(errorMsg);
        console.error(`❌ ${errorMsg}`);
      }
    }
    
    console.log("\nImport completed!");
    console.log(`✅ Successfully imported: ${successes.length}`);
    console.log(`⚠️ Errors/Skipped: ${errors.length}`);
    
    if (successes.length > 0) {
      console.log("\nSuccessfully imported:");
      successes.forEach((msg, i) => console.log(`${i + 1}. ${msg}`));
    }
    
    if (errors.length > 0) {
      console.log("\nErrors/Skipped:");
      errors.forEach((msg, i) => console.log(`${i + 1}. ${msg}`));
    }
    
  } catch (error) {
    console.error("Failed to import contractors:", error);
  } finally {
    // Just exit without trying to close the pool
    process.exit(0);
  }
}

// Run the import function
importContractors().catch(err => {
  console.error("Error during import:", err);
  process.exit(1);
});