import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

// Configure Neon database
neonConfig.webSocketConstructor = ws;

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL environment variable is not set!");
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Create connection pool with better production settings
export const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 5000, // Return an error after 5 seconds if connection could not be established
});

// Add error handling for the connection pool
pool.on('error', (err) => {
  console.error('Unexpected error on idle database client', err);
  // Don't crash the server, just log the error
});

// Create Drizzle ORM instance with the connection pool
export const db = drizzle({ client: pool, schema });

// Test the database connection
async function testDatabaseConnection() {
  try {
    const result = await pool.query('SELECT NOW()');
    console.log('Database connection successful:', result.rows[0].now);
    
    // Set up periodic database keepalive for production environments
    if (process.env.NODE_ENV === 'production') {
      // Every 5 minutes, execute a simple query to keep connection alive
      setInterval(async () => {
        try {
          await pool.query('SELECT 1');
        } catch (err) {
          console.error('Database keepalive failed:', err);
          // Attempt to reconnect if needed, but don't crash the server
        }
      }, 300000); // 5 minutes
      
      console.log('Database keepalive check enabled for production');
    }
    
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    
    // Additional error logging for production
    if (process.env.NODE_ENV === 'production') {
      console.error('Database connection details (masked):', {
        host: process.env.PGHOST ? 'DEFINED' : 'UNDEFINED',
        port: process.env.PGPORT ? 'DEFINED' : 'UNDEFINED',
        user: process.env.PGUSER ? 'DEFINED' : 'UNDEFINED',
        database: process.env.PGDATABASE ? 'DEFINED' : 'UNDEFINED',
        ssl: process.env.DATABASE_URL?.includes('sslmode=require') ? 'ENABLED' : 'DISABLED'
      });
    }
    
    // Don't crash the server in production
    return false;
  }
}

// Run the test but don't await it (non-blocking)
testDatabaseConnection();
