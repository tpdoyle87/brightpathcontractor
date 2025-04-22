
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

// Create connection pool with better production settings and retry logic
export const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 5000, // Return an error after 5 seconds if connection could not be established
  retryInterval: 1000, // Retry connection every second
  maxRetries: 5 // Maximum number of retries
});

// Add error handling for the connection pool with reconnection logic
pool.on('error', async (err) => {
  console.error('Database pool error:', err);
  if (err.code === '57P01') {
    console.log('Database connection terminated, attempting to reconnect...');
    try {
      await pool.connect();
      console.log('Database reconnection successful');
    } catch (reconnectError) {
      console.error('Database reconnection failed:', reconnectError);
    }
  }
});

// Create Drizzle ORM instance with the connection pool
export const db = drizzle({ client: pool, schema });

// Simple database connection test
async function testDatabaseConnection() {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch (error) {
    console.error('Database connection failed');
    return false;
  }
}

// Run the test immediately without awaiting
const dbConnectionPromise = testDatabaseConnection();

// Very simple and minimal keep-alive mechanism with no logging
// This is just to keep the database connection active
const keepAlivePromise = new Promise(() => {
  // This promise never resolves - critical for keeping the process alive
  if (process.env.NODE_ENV === 'production') {
    setInterval(() => {
      // Nothing to do here, just keep the event loop active
    }, 120000);
  }
});

// Export the keepalive promise for production
export const _keepAlivePromise = keepAlivePromise;
