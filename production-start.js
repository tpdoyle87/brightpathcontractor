/**
 * Extremely minimal production startup script
 * that focuses on one thing: keeping the server running forever
 * despite any errors, cycles, or shutdowns
 */

// STEP 1: Start the daemon process FIRST
require('./daemon');

// Wait for daemon to initialize
setTimeout(() => {
  console.log('Starting main application after daemon initialization');
  
  // STEP 2: Start the main application and catch any errors
  try {
    require('./dist/index.js');
  } catch (e) {
    console.error('Error starting main application:', e);
    
    // Even if the main application fails, the daemon will keep running
    console.log('Server process will continue running thanks to the daemon');
  }
}, 1000);