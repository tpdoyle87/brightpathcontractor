/**
 * Heavy-duty keep-alive script that uses multiple approaches to guarantee
 * the Node process NEVER exits under any circumstances
 */

// Import our primary daemon process for maximum redundancy
try {
  require('../daemon');
} catch (e) {
  console.log('Could not load daemon.js, using built-in keepalive only');
}

// Multiple redundant approaches to keeping the process alive

// Approach 1: Keep stdin open
process.stdin.resume();

// Approach 2: Create multiple never-ending Promises 
for (let i = 0; i < 3; i++) {
  new Promise(() => {
    // These Promises intentionally never resolve
  }).catch(() => {});
}

// Approach 3: Create multiple intervals with different timings
setInterval(() => {}, 10000); // 10 seconds
setInterval(() => {}, 60000); // 1 minute
setInterval(() => {}, 300000); // 5 minutes

// Approach 4: Block all exit attempts
process.on('beforeExit', () => {
  console.log('Preventing exit...');
  setImmediate(() => {}); // Create a new immediate timer
  setTimeout(() => {}, 60000); // Create a new timeout
});

// Approach 5: Handle all possible signal types
['SIGINT', 'SIGTERM', 'SIGQUIT', 'SIGHUP', 'SIGBREAK'].forEach((signal) => {
  process.on(signal, () => {
    console.log(`Received ${signal}, but ignoring it to keep server alive`);
  });
});

// Approach 6: Catch all errors
process.on('uncaughtException', (error) => {
  console.error('Caught exception, but continuing execution:', error);
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection, but continuing execution:', reason);
});

// Approach 7: Create a file watcher to maintain event loop
try {
  const fs = require('fs');
  fs.watch('.', () => {}); // Watch the current directory 
} catch (e) {
  // Ignore errors
}

// Activate a high-priority timer that repeats
setInterval(() => {
  console.log('Keepalive heartbeat - process is still running');
}, 3600000); // Log once per hour

console.log('Enhanced keep-alive activated with multiple redundant strategies');