import { db } from "../server/db";
import { sql } from "drizzle-orm";

/**
 * Utility to extract social media URLs from website field or other fields
 * and update contractor records
 */
async function parseSocialMediaUrls() {
  console.log("Starting to parse social media URLs from existing contractors...");
  
  try {
    // Get all contractors
    console.log("Fetching all contractors...");
    const contractors = await db.execute(sql`
      SELECT id, name, website, amenities FROM contractors
    `);
    
    console.log(`Found ${contractors.rowCount} contractors to process`);
    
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
    
    // Process each contractor
    for (const contractor of contractors.rows) {
      let updates: Record<string, string | null> = {};
      let found = false;
      
      // Combined text to search through (website + amenities)
      const searchText = [contractor.website, contractor.amenities]
        .filter(Boolean)
        .join(" ");
      
      if (!searchText) {
        continue; // Skip if there's nothing to search
      }
      
      console.log(`Processing '${contractor.name}'...`);
      
      // Look for Facebook URLs
      for (const pattern of socialMediaPatterns.facebook) {
        const match = searchText.match(pattern);
        if (match) {
          const fullUrl = match[0];
          updates.facebookUrl = fullUrl.startsWith('http') ? fullUrl : `https://${fullUrl}`;
          console.log(`  Found Facebook: ${updates.facebookUrl}`);
          found = true;
          break;
        }
      }
      
      // Look for Twitter URLs
      for (const pattern of socialMediaPatterns.twitter) {
        const match = searchText.match(pattern);
        if (match) {
          const fullUrl = match[0];
          updates.twitterUrl = fullUrl.startsWith('http') ? fullUrl : `https://${fullUrl}`;
          console.log(`  Found Twitter: ${updates.twitterUrl}`);
          found = true;
          break;
        }
      }
      
      // Look for Instagram URLs
      for (const pattern of socialMediaPatterns.instagram) {
        const match = searchText.match(pattern);
        if (match) {
          const fullUrl = match[0];
          updates.instagramUrl = fullUrl.startsWith('http') ? fullUrl : `https://${fullUrl}`;
          console.log(`  Found Instagram: ${updates.instagramUrl}`);
          found = true;
          break;
        }
      }
      
      // Look for YouTube URLs
      for (const pattern of socialMediaPatterns.youtube) {
        const match = searchText.match(pattern);
        if (match) {
          const fullUrl = match[0];
          updates.youtubeUrl = fullUrl.startsWith('http') ? fullUrl : `https://${fullUrl}`;
          console.log(`  Found YouTube: ${updates.youtubeUrl}`);
          found = true;
          break;
        }
      }
      
      // Look for TikTok URLs
      for (const pattern of socialMediaPatterns.tiktok) {
        const match = searchText.match(pattern);
        if (match) {
          const fullUrl = match[0];
          updates.tiktokUrl = fullUrl.startsWith('http') ? fullUrl : `https://${fullUrl}`;
          console.log(`  Found TikTok: ${updates.tiktokUrl}`);
          found = true;
          break;
        }
      }
      
      // Only update if we found something
      if (found) {
        // Convert camelCase to snake_case for database column names
        const camelToSnake = (str: string) => {
          return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
        };
        
        // Build the SQL update query dynamically based on what we found
        const setClause = Object.entries(updates)
          .map(([key, value]) => `${camelToSnake(key)} = ${value ? `'${value}'` : 'NULL'}`)
          .join(', ');
        
        const updateQuery = `
          UPDATE contractors
          SET ${setClause}
          WHERE id = ${contractor.id}
        `;
        
        await db.execute(sql.raw(updateQuery));
        console.log(`✅ Updated social media URLs for '${contractor.name}'`);
      } else {
        console.log(`  No social media URLs found for '${contractor.name}'`);
      }
    }
    
    console.log("\n✅ Social media URL parsing completed!");
    
  } catch (error) {
    console.error("❌ Error parsing social media URLs:", error);
  } finally {
    process.exit(0);
  }
}

// Run the script
parseSocialMediaUrls().catch(err => {
  console.error("Error in parse-social-media-urls script:", err);
  process.exit(1);
});