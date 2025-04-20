// Simple direct import script for contractors
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import pg from 'pg';

// Database connection using environment variables
const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Get current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Path to CSV file
const CSV_FILE_PATH = path.join(__dirname, 'attached_assets/G-Maps-Extractor-10-contractors-2025-04-20.csv');

// Read CSV file content
const csvContent = fs.readFileSync(CSV_FILE_PATH, 'utf8');
const lines = csvContent.split('\n');
const headers = lines[0].split(',').map(header => header.replace(/"/g, '').trim());

// Parse CSV rows
const contractors = [];
for (let i = 1; i < lines.length; i++) {
  if (!lines[i].trim()) continue; // Skip empty lines
  
  // Parse CSV line, handling quoted values with commas
  const row = [];
  let insideQuotes = false;
  let currentValue = '';
  
  for (let j = 0; j < lines[i].length; j++) {
    const char = lines[i][j];
    
    if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === ',' && !insideQuotes) {
      row.push(currentValue);
      currentValue = '';
    } else {
      currentValue += char;
    }
  }
  
  if (currentValue) {
    row.push(currentValue);
  }
  
  // Create contractor object from row
  const contractorData = {};
  for (let j = 0; j < headers.length; j++) {
    if (j < row.length) {
      contractorData[headers[j]] = row[j].replace(/^"|"$/g, ''); // Remove surrounding quotes
    } else {
      contractorData[headers[j]] = '';
    }
  }
  
  contractors.push(contractorData);
}

console.log(`Parsed ${contractors.length} contractors from CSV`);

// Import contractors to database
async function importContractors() {
  try {
    // Get or create general contractor category
    const generalCategoryResult = await pool.query(
      `SELECT id FROM categories WHERE slug = 'general-contractors'`
    );
    
    let generalCategoryId;
    if (generalCategoryResult.rows.length > 0) {
      generalCategoryId = generalCategoryResult.rows[0].id;
      console.log(`Found general contractor category with ID ${generalCategoryId}`);
    } else {
      const createResult = await pool.query(
        `INSERT INTO categories (name, slug, icon, count) VALUES ($1, $2, $3, $4) RETURNING id`,
        ['General Contractors', 'general-contractors', 'hammer', 0]
      );
      generalCategoryId = createResult.rows[0].id;
      console.log(`Created general contractor category with ID ${generalCategoryId}`);
    }
    
    // Find painters category
    const paintersCategoryResult = await pool.query(
      `SELECT id FROM categories WHERE slug = 'painters'`
    );
    const paintersCategoryId = paintersCategoryResult.rows.length > 0 ? 
      paintersCategoryResult.rows[0].id : generalCategoryId;
    
    // Get first user ID
    const userResult = await pool.query(
      `SELECT id FROM users LIMIT 1`
    );
    
    const userId = userResult.rows.length > 0 ? userResult.rows[0].id : 1;
    console.log(`Using user ID ${userId} for contractor creation`);
    
    // Import each contractor
    const successes = [];
    const errors = [];
    
    for (const contractor of contractors) {
      try {
        // Skip if no name
        if (!contractor.Name) {
          console.log('Skipping contractor with no name');
          errors.push('Skipped contractor with no name');
          continue;
        }
        
        console.log(`Processing contractor: ${contractor.Name}`);
        
        // Determine category ID based on categories field
        let categoryId = generalCategoryId;
        if (contractor.Categories && contractor.Categories.toLowerCase().includes('paint')) {
          categoryId = paintersCategoryId;
        }
        
        // Parse city and state
        let city = contractor.Municipality || '';
        let state = '';
        
        if (city && city.includes(',')) {
          const parts = city.split(',');
          city = parts[0].trim();
          state = parts[1].trim();
        }
        
        // Parse rating
        const rating = Math.round(parseFloat(contractor['Average Rating'] || '0') * 10);
        
        // Parse review count
        const reviewCount = parseInt(contractor['Review Count'] || '0', 10) || 0;
        
        // Insert contractor
        try {
          const result = await pool.query(
            `INSERT INTO contractors (
              user_id, name, description, category_id, location, city, state,
              phone_number, website, google_maps_url, latitude, longitude,
              rating, review_count, is_verified, is_featured, has_active_subscription,
              amenities, opening_hours, imported_from_csv
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
            RETURNING id`,
            [
              userId,
              contractor.Name,
              contractor.Description || '',
              categoryId,
              contractor.Fulladdress || '',
              city,
              state,
              contractor.Phone || '',
              contractor.Website || '',
              contractor['Google Maps URL'] || '',
              contractor.Latitude ? parseFloat(contractor.Latitude) : null,
              contractor.Longitude ? parseFloat(contractor.Longitude) : null,
              rating,
              reviewCount,
              contractor.Claimed === 'YES',
              false, // not featured
              false, // no subscription
              contractor.Amenities || '',
              contractor['Opening Hours'] || '',
              true // imported from CSV
            ]
          );
          
          const id = result.rows[0].id;
          console.log(`✓ Successfully imported "${contractor.Name}" with ID ${id}`);
          successes.push(`Imported "${contractor.Name}" with ID ${id}`);
          
          // Update category count
          await pool.query(
            `UPDATE categories SET count = count + 1 WHERE id = $1`,
            [categoryId]
          );
        } catch (error) {
          if (error.message.includes('unique constraint')) {
            console.log(`⚠ Skipped "${contractor.Name}": already exists`);
            errors.push(`Skipped "${contractor.Name}": already exists`);
          } else {
            throw error;
          }
        }
      } catch (error) {
        console.error(`✗ Error importing "${contractor.Name}":`, error.message);
        errors.push(`Error importing "${contractor.Name}": ${error.message}`);
      }
    }
    
    console.log('\nImport completed!');
    console.log(`✓ Successfully imported: ${successes.length}`);
    console.log(`⚠ Errors/Skipped: ${errors.length}`);
    
    if (successes.length > 0) {
      console.log('\nSuccessfully imported:');
      successes.forEach((msg, i) => console.log(`${i + 1}. ${msg}`));
    }
    
    if (errors.length > 0) {
      console.log('\nErrors/Skipped:');
      errors.forEach((msg, i) => console.log(`${i + 1}. ${msg}`));
    }
  } catch (error) {
    console.error('Import failed:', error);
  } finally {
    // Close database connection
    pool.end();
  }
}

// Run import
importContractors().catch(console.error);