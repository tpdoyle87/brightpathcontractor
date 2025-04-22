/**
 * Extremely basic keep-alive script to prevent the Node process from exiting
 * 
 * HOW THIS WORKS:
 * - In Node.js, the event loop stays active as long as there are pending operations
 * - This script creates a never-resolving Promise and an eternal interval timer
 * - This forces the event loop to stay active indefinitely
 * - No fancy checks, no health monitoring, just pure persistence
 */

// Keep stdin open to prevent the program from exiting
process.stdin.resume();

// Create a never-ending Promise
new Promise(() => {
  // This Promise intentionally never resolves
  // Creating a reference that's not stored anywhere
}).catch(() => {});

// Create a minimal interval that runs forever
setInterval(() => {
  // Do absolutely nothing
  // Just keep the event loop active
}, 60000);

// Make sure unhandled exceptions don't crash the server
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception, but we will NOT exit:', error);
});

// Create handler for SIGINT and SIGTERM
['SIGINT', 'SIGTERM'].forEach((signal) => {
  process.on(signal, () => {
    console.log(`Received ${signal}, but ignoring it to keep server alive`);
  });
});

console.log('Keep-alive script active - server should not exit automatically');