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
      // CRITICAL FIX: This mechanism prevents the Node.js process from exiting
      
      // 1. Keep a dedicated database client connection open that never closes
      // This creates a permanent socket connection that Node.js will maintain
      try {
        const dedicatedClient = await pool.connect();
        
        // Store reference to prevent garbage collection
        // @ts-ignore
        global._dedicatedDbClient = dedicatedClient;
        
        console.log('Established dedicated database connection to prevent server shutdown');
        
        // Never release this client - this is intentional to keep Node.js alive
        
        // Set up a recurring health check on the dedicated connection
        // Much more frequent health check (every 10 seconds)
        const healthCheckInterval = setInterval(async () => {
          try {
            const healthResult = await dedicatedClient.query('SELECT 1 as health_check');
            if (healthResult.rows[0].health_check === 1) {
              // Connection is still working
              console.log(`Database dedicated connection health check passed: ${new Date().toISOString()}`);
            }
          } catch (err) {
            console.error('Dedicated database connection health check failed:', err);
            
            // If the dedicated connection fails, try to establish a new one
            try {
              // First clean up any existing connections
              if (global && 'dedicatedDbClient' in global && global._dedicatedDbClient) {
                try {
                  // @ts-ignore - We've already checked the property exists
                  global._dedicatedDbClient.release();
                } catch (releaseErr) {
                  // Ignore release errors
                }
              }
              
              // Establish a new connection
              const newDedicatedClient = await pool.connect();
              
              // Update the global reference
              // @ts-ignore
              global._dedicatedDbClient = newDedicatedClient;
              
              console.log('Re-established dedicated database connection');
            } catch (reconnectErr) {
              console.error('Failed to re-establish dedicated database connection:', reconnectErr);
            }
          }
        }, 10000); // Every 10 seconds
        
        // Store the interval reference to prevent garbage collection
        // @ts-ignore
        global._dbHealthCheckInterval = healthCheckInterval;
      } catch (err) {
        console.error('Failed to establish dedicated database connection:', err);
      }
      
      // 2. Standard pool health check (keeps running but more infrequent)
      // Every 5 minutes, execute a simple query to keep connection alive
      const poolHealthCheck = setInterval(async () => {
        try {
          await pool.query('SELECT 1');
          console.log(`Database pool health check passed: ${new Date().toISOString()}`);
        } catch (err) {
          console.error('Database pool health check failed:', err);
          // Attempt to reconnect if needed, but don't crash the server
        }
      }, 300000); // 5 minutes
      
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

// EXTREMELY IMPORTANT: In production, we want to make sure the main thread remains active
// We create a perpetual promise chain that never resolves
if (process.env.NODE_ENV === 'production') {
  // This creates an endless Promise chain that keeps the Node.js event loop busy
  const keepAlivePromise = new Promise(resolve => {
    // This interval never resolves the promise
    setInterval(() => {
      console.log(`DB module keepalive: ${new Date().toISOString()}`);
    }, 60000); // Every minute
  });
  
  });

  // Create a keepalive promise that never resolves
  const keepAlivePromise = new Promise(() => {
    setInterval(() => {
      console.log(`Database keepalive: ${new Date().toISOString()}`);
    }, 60000);
  });

  // Export the keepalive promise
  export const _keepAlivePromise = keepAlivePromise;
}
