/**
 * Production startup script that handles compilation and execution
 * with maximum stability for deployment environments
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

try {
  console.log('Starting production build process...');
  
  // First, make sure the dist directory exists
  if (!fs.existsSync('dist')) {
    fs.mkdirSync('dist');
  }
  
  // Compile the TypeScript files to JavaScript
  console.log('Compiling server code...');
  execSync('esbuild server/index.ts --platform=node --packages=external --bundle --format=cjs --outfile=dist/index.js', 
    { stdio: 'inherit' });
  
  // Copy the keepalive script
  console.log('Copying keepalive script...');
  fs.copyFileSync('server/keepalive.js', 'dist/keepalive.js');
  
  // Start the server with maximum stability flags
  console.log('Starting server in production mode...');
  
  // Additional stability flags:
  // --max-old-space-size=512 - Limit memory usage
  // --unhandled-rejections=strict - Make unhandled promise rejections visible but non-fatal
  // NODE_ENV=production - Run in production mode
  execSync('NODE_ENV=production node --max-old-space-size=512 --unhandled-rejections=strict dist/index.js', 
    { stdio: 'inherit' });
} catch (error) {
  console.error('Error in production startup script:', error);
  
  // Critical: even if compilation fails, try to start the server anyway
  // This ensures maximum uptime even if there are build issues
  try {
    console.log('Attempting to start server directly despite build error...');
    execSync('NODE_ENV=production node --max-old-space-size=512 dist/index.js', 
      { stdio: 'inherit' });
  } catch (fallbackError) {
    console.error('Fatal error, server could not be started:', fallbackError);
    process.exit(1);
  }
}