import { storage } from "../server/storage";
import { db } from "../server/db";
import fs from "fs";
import csvParser from "csv-parser";
import path from "path";
import { fileURLToPath } from 'url';
import { dirname } from 'path';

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
    // Parse the CSV file
    const results: CsvRow[] = [];
    
    await new Promise<void>((resolve, reject) => {
      fs.createReadStream(CSV_FILE_PATH)
        .pipe(csvParser())
        .on('data', (data: CsvRow) => results.push(data))
        .on('end', () => resolve())
        .on('error', (error) => reject(error));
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
    const adminUser = await storage.getUserByUsername("admin");
    if (!adminUser) {
      console.error("Admin user not found. Please create an admin user first.");
      process.exit(1);
    }
    
    const successes: string[] = [];
    const errors: string[] = [];
    
    // Import contractors
    for (const row of results) {
      try {
        // Extract contractor details from CSV
        const name = row["Name"] || "";
        if (!name) {
          errors.push(`Row skipped: No name provided`);
          continue;
        }
        
        // Parse categories to determine the most appropriate category
        let categoryId = generalCategory.id; // Default to general contractor
        const categoryText = row["Categories"] || "";
        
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
        const location = row["Fulladdress"] || "";
        let city = row["Municipality"] || "";
        let state = "";
        
        if (city && city.includes(',')) {
          const parts = city.split(',');
          city = parts[0].trim();
          state = parts[1].trim();
        }
        
        // Parse rating
        const ratingText = row["Average Rating"] || "0";
        const rating = Math.round(parseFloat(ratingText) * 10); // Convert 4.7 to 47
        
        // Parse review count
        const reviewCountText = row["Review Count"] || "0";
        const reviewCount = parseInt(reviewCountText, 10) || 0;
        
        // Create contractor object
        const contractorData = {
          userId: adminUser.id,
          name: name,
          description: row["Description"] || "",
          categoryId,
          location,
          city,
          state,
          phoneNumber: row["Phone"] || "",
          website: row["Website"] || "",
          googleMapsUrl: row["Google Maps URL"] || "",
          latitude: row["Latitude"] ? parseFloat(row["Latitude"]) : null,
          longitude: row["Longitude"] ? parseFloat(row["Longitude"]) : null,
          rating,
          reviewCount,
          isVerified: row["Claimed"] === "YES",
          isFeatured: false, // Default to not featured
          hasActiveSubscription: false, // Default to no subscription
          amenities: row["Amenities"] || "",
          openingHours: row["Opening Hours"] || "",
          importedFromCsv: true
        };
        
        // Try to create contractor (will fail if name already exists due to unique constraint)
        try {
          await storage.createContractor(contractorData as any);
          successes.push(`Imported "${name}" successfully`);
          console.log(`✅ Imported "${name}" successfully`);
        } catch (error) {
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
    // Close the database connection
    await db.client.release();
    process.exit(0);
  }
}

// Run the import function
importContractors().catch(err => {
  console.error("Error during import:", err);
  process.exit(1);
});