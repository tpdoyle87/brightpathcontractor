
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

    // Set up enhanced keepalive mechanisms for production environments
    if (process.env.NODE_ENV === 'production') {
      // Simple database health check in production that runs every 5 minutes
      // This is less aggressive than the previous implementation
      const poolHealthCheck = setInterval(async () => {
        try {
          await pool.query('SELECT 1');
          // Only log every 5 minutes to reduce noise
          console.log(`Database health check: ${new Date().toISOString()}`);
        } catch (err) {
          console.error('Database health check failed:', err);
          // Log the error but don't crash the server
        }
      }, 300000); // Every 5 minutes

      // Store the interval reference to prevent garbage collection
      // @ts-ignore
      global._poolHealthCheckInterval = poolHealthCheck;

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

// Run the test immediately without awaiting
const dbConnectionPromise = testDatabaseConnection();

// Create a keepalive promise that never resolves
const keepAlivePromise = new Promise(() => {
  setInterval(() => {
    // Only log in production mode
    if (process.env.NODE_ENV === 'production') {
      console.log(`Database keepalive: ${new Date().toISOString()}`);
    }
  }, 60000);
});

// Export the keepalive promise for production
export const _keepAlivePromise = keepAlivePromise;
