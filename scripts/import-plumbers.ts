import { storage } from "../server/storage";
import { db } from "../server/db";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Calculate dirname equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Path to the CSV file
const CSV_FILE_PATH = path.join(__dirname, "../attached_assets/G-Maps-Extractor-10-plumbers-2025-04-21.csv");

/**
 * Test script to import plumbers from CSV
 */
async function importPlumbers() {
  console.log("Starting to import plumbers from CSV...");
  
  try {
    // First ensure we have a plumbers category
    console.log("Checking for plumbers category...");
    let plumbersCategory = await storage.getCategoryBySlug('plumbers');
    if (!plumbersCategory) {
      plumbersCategory = await storage.createCategory({
        name: "Plumbers",
        slug: "plumbers",
        icon: "droplet",
        count: 0
      });
      console.log("Created 'Plumbers' category");
    } else {
      console.log("'Plumbers' category already exists");
    }
    
    // Read the CSV file
    console.log(`Reading CSV file: ${CSV_FILE_PATH}`);
    
    // Check if file exists
    if (!fs.existsSync(CSV_FILE_PATH)) {
      throw new Error(`CSV file not found: ${CSV_FILE_PATH}`);
    }
    
    // Read the file content directly
    const fileContent = fs.readFileSync(CSV_FILE_PATH, 'utf8');
    console.log(`File size: ${fileContent.length} bytes`);
    
    // Parse the CSV data manually to handle quotes correctly
    const results: any[] = [];
    
    // Split the content by lines and process manually
    const lines = fileContent.split('\n');
    
    // First line is the header
    if (lines.length < 2) {
      throw new Error("CSV file is empty or contains only headers");
    }
    
    const header = lines[0].replace(/^\ufeff/, ''); // Remove BOM if present
    const headers = header.split(',').map(h => {
      // Remove quotes and trim whitespace
      return h.replace(/^"/, '').replace(/"$/, '').trim();
    });
    
    console.log("Headers:", headers);
    
    // Process each line (skip the header)
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue; // Skip empty lines
      
      // Split the line by commas, but respect quoted values
      let inQuote = false;
      let currentValue = '';
      const values: string[] = [];
      
      for (let j = 0; j < line.length; j++) {
        const char = line[j];
        
        if (char === '"') {
          inQuote = !inQuote;
        } else if (char === ',' && !inQuote) {
          values.push(currentValue);
          currentValue = '';
        } else {
          currentValue += char;
        }
      }
      
      // Add the last value
      values.push(currentValue);
      
      // Create an object from the headers and values
      const row: Record<string, string> = {};
      for (let j = 0; j < Math.min(headers.length, values.length); j++) {
        let value = values[j];
        // Remove surrounding quotes if present
        if (value.startsWith('"') && value.endsWith('"')) {
          value = value.substring(1, value.length - 1);
        }
        row[headers[j]] = value;
      }
      
      results.push(row);
    }
    
    console.log(`Successfully parsed CSV file. Found ${results.length} plumbers.`);
    
    // Get admin user for ownership
    const adminUser = await storage.getUserByUsername("admin");
    const userId = adminUser ? adminUser.id : 1;
    console.log("Admin user:", adminUser ? "Found" : "Not found, using default ID");
    
    const successes: string[] = [];
    const errors: string[] = [];
    
    // Import plumbers
    for (const row of results) {
      try {
        // Extract plumber details from CSV
        const name = row["Name"] || "";
        console.log(`Processing plumber: ${name}`);
        
        if (!name) {
          errors.push(`Row skipped: No name provided`);
          continue;
        }
        
        // Parse location
        const location = row["Fulladdress"] || "";
        let city = row["Municipality"] || "";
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
        
        console.log(`Parsed location: city="${city}", state="${state}", zipcode="${zipcode}"`);
        
        // Parse rating
        const ratingText = row["Average Rating"] || "0";
        const rating = Math.round(parseFloat(ratingText) * 10); // Convert 4.7 to 47
        
        // Parse review count
        const reviewCountText = row["Review Count"] || "0";
        const reviewCount = parseInt(reviewCountText, 10) || 0;
        
        // Extract social media URLs from website or other fields
        const website = row["Website"] || "";
        const combinedText = [
          website,
          row["Description"] || "",
          row["Amenities"] || ""
        ].join(" ");
        
        // Define regex patterns for social media URLs
        const socialMediaPatterns = {
          facebook: [
            /(?:https?:\/\/)?(?:www\.)?facebook\.com\/([^\/\s]+)/i,
            /(?:https?:\/\/)?(?:www\.)?fb\.com\/([^\/\s]+)/i
          ],
          twitter: [
            /(?:https?:\/\/)?(?:www\.)?twitter\.com\/([^\/\s]+)/i,
            /(?:https?:\/\/)?(?:www\.)?x\.com\/([^\/\s]+)/i
          ],
          instagram: [
            /(?:https?:\/\/)?(?:www\.)?instagram\.com\/([^\/\s]+)/i,
            /(?:https?:\/\/)?(?:www\.)?instagr\.am\/([^\/\s]+)/i
          ],
          youtube: [
            /(?:https?:\/\/)?(?:www\.)?youtube\.com\/(?:channel|user|c)\/([^\/\s]+)/i,
            /(?:https?:\/\/)?(?:www\.)?youtube\.com\/@([^\/\s]+)/i,
            /(?:https?:\/\/)?(?:www\.)?youtube\.com/i
          ],
          tiktok: [
            /(?:https?:\/\/)?(?:www\.)?tiktok\.com\/@([^\/\s]+)/i,
            /(?:https?:\/\/)?(?:www\.)?tiktok\.com/i
          ]
        };
        
        // Find social media URLs
        let facebookUrl: string | null = null;
        let twitterUrl: string | null = null;
        let instagramUrl: string | null = null;
        let youtubeUrl: string | null = null;
        let tiktokUrl: string | null = null;
        
        // Check for Facebook
        for (const pattern of socialMediaPatterns.facebook) {
          const match = combinedText.match(pattern);
          if (match) {
            const fullUrl = match[0];
            facebookUrl = fullUrl.startsWith('http') ? fullUrl : `https://${fullUrl}`;
            console.log(`Found Facebook URL for ${name}: ${facebookUrl}`);
            break;
          }
        }
        
        // Check for Twitter
        for (const pattern of socialMediaPatterns.twitter) {
          const match = combinedText.match(pattern);
          if (match) {
            const fullUrl = match[0];
            twitterUrl = fullUrl.startsWith('http') ? fullUrl : `https://${fullUrl}`;
            console.log(`Found Twitter URL for ${name}: ${twitterUrl}`);
            break;
          }
        }
        
        // Check for Instagram
        for (const pattern of socialMediaPatterns.instagram) {
          const match = combinedText.match(pattern);
          if (match) {
            const fullUrl = match[0];
            instagramUrl = fullUrl.startsWith('http') ? fullUrl : `https://${fullUrl}`;
            console.log(`Found Instagram URL for ${name}: ${instagramUrl}`);
            break;
          }
        }
        
        // Check for YouTube
        for (const pattern of socialMediaPatterns.youtube) {
          const match = combinedText.match(pattern);
          if (match) {
            const fullUrl = match[0];
            youtubeUrl = fullUrl.startsWith('http') ? fullUrl : `https://${fullUrl}`;
            console.log(`Found YouTube URL for ${name}: ${youtubeUrl}`);
            break;
          }
        }
        
        // Check for TikTok
        for (const pattern of socialMediaPatterns.tiktok) {
          const match = combinedText.match(pattern);
          if (match) {
            const fullUrl = match[0];
            tiktokUrl = fullUrl.startsWith('http') ? fullUrl : `https://${fullUrl}`;
            console.log(`Found TikTok URL for ${name}: ${tiktokUrl}`);
            break;
          }
        }
        
        // Create plumber object
        const plumberData = {
          userId,
          name,
          description: row["Description"] || "",
          categoryId: plumbersCategory.id,
          location,
          city,
          state,
          zipcode,
          phoneNumber: row["Phone"] || "",
          website: website,
          googleMapsUrl: row["Google Maps URL"] || "",
          // Social media URLs
          facebook_url: facebookUrl,
          twitter_url: twitterUrl,
          instagram_url: instagramUrl,
          youtube_url: youtubeUrl,
          tiktok_url: tiktokUrl,
          // Other fields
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
        
        try {
          // Check if this plumber already exists
          const existingPlumbers = await db.execute(sql`
            SELECT id FROM contractors WHERE name = ${name}
          `);
          
          if (existingPlumbers.rowCount > 0) {
            console.log(`Plumber "${name}" already exists, skipping`);
            errors.push(`Skipped "${name}": Plumber with this name already exists`);
            continue;
          }
          
          // Create the plumber
          const plumber = await storage.createContractor(plumberData as any);
          successes.push(`Imported "${name}" successfully`);
          console.log(`✅ Imported "${name}" successfully`);
        } catch (error: any) {
          console.error(`Error creating plumber "${name}":`, error);
          errors.push(`Error importing "${name}": ${error?.message || String(error)}`);
        }
      } catch (error: any) {
        console.error("Error processing row:", error);
        errors.push(`Error processing row: ${error?.message || String(error)}`);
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
    console.error("Failed to import plumbers:", error);
  } finally {
    process.exit(0);
  }
}

// Make sure we import sql from drizzle-orm
import { sql } from "drizzle-orm";

// Run the import function
importPlumbers().catch(err => {
  console.error("Error during import:", err);
  process.exit(1);
});