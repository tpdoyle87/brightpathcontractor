/**
 * Script to update the blog_posts table with new fields for scheduling
 */
import { db } from '../server/db';
import { sql } from 'drizzle-orm';

async function updateBlogSchema() {
  try {
    console.log('Adding new columns to blog_posts table...');
    
    // Add status column
    await db.execute(sql`
      ALTER TABLE blog_posts 
      ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'draft'
    `);
    
    // Add scheduled_at column
    await db.execute(sql`
      ALTER TABLE blog_posts 
      ADD COLUMN IF NOT EXISTS scheduled_at TIMESTAMP
    `);
    
    // Add created_at column
    await db.execute(sql`
      ALTER TABLE blog_posts 
      ADD COLUMN IF NOT EXISTS created_at TIMESTAMP NOT NULL DEFAULT NOW()
    `);
    
    // Add updated_at column
    await db.execute(sql`
      ALTER TABLE blog_posts 
      ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    `);
    
    // Make publishedAt nullable
    await db.execute(sql`
      ALTER TABLE blog_posts 
      ALTER COLUMN published_at DROP NOT NULL
    `);
    
    console.log('Blog schema updated successfully!');
  } catch (error) {
    console.error('Error updating blog schema:', error);
  }
}

// Run the migration
updateBlogSchema().then(() => {
  console.log('Blog schema migration completed');
  process.exit(0);
}).catch((error) => {
  console.error('Blog schema migration failed:', error);
  process.exit(1);
});