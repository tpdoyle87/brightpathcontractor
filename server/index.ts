import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { setupAdmin } from "../scripts/setup-admin";

// Add global type declarations
declare global {
  namespace NodeJS {
    interface Global {
      PORT: number;
      _keepAliveTimerRef: NodeJS.Timeout;
      _keepAliveServerRef: any;
    }
  }
}

// Global reference to keep the process running in production
// This MUST be declared at the top level to prevent garbage collection
let _keepAliveTimer: NodeJS.Timeout;
let _keepAliveServer: any;

// Handle unhandled promise rejections to prevent server crashes
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // In production, we should log these errors but not crash the server
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  // In production, we should log these errors but not crash the server
});

// Production-specific checks and optimizations
if (process.env.NODE_ENV === 'production') {
  console.log('Starting server in PRODUCTION mode');
  
  // CRITICAL: In production, we need multiple strategies to keep the Node.js process alive
  // Strategy 1: Create a file that we can write to periodically
  const fs = require('fs');
  const os = require('os');
  const path = require('path');
  
  // Create a heartbeat file to track server activity
  const heartbeatFile = path.join(os.tmpdir(), 'server-heartbeat.txt');
  
  // Make sure process.env doesn't get optimized away
  process.env.SERVER_ALIVE = 'true';
  
  // Function to update heartbeat file
  const updateHeartbeat = () => {
    try {
      fs.writeFileSync(heartbeatFile, `Server alive at ${new Date().toISOString()}`);
      console.log(`Heartbeat updated at ${new Date().toISOString()}`);
    } catch (err) {
      console.error('Error updating heartbeat file:', err);
    }
  }
  
  // Initialize heartbeat file
  updateHeartbeat();
  
  // Strategy 2: Keep stdin open to prevent program from exiting
  process.stdin.resume();
  console.log('Process stdin resumed to prevent exit');
  
  // Strategy 3: Create a non-terminating promise to keep process running
  new Promise(() => {
    console.log('Created non-terminating promise to keep event loop active');
    // This promise never resolves, keeping the event loop active
  });
  
  // Strategy 4: Create a very frequent interval (every 5 seconds)
  // This is critical to keep the event loop from becoming empty
  setInterval(() => {
    updateHeartbeat();
  }, 5000);
  
  // Strategy 5: Create a recursive timeout as backup
  const keepAliveTimeout = () => {
    console.log(`Timeout keep-alive at ${new Date().toISOString()}`);
    setTimeout(keepAliveTimeout, 15000);
  };
  keepAliveTimeout();
  
  // Strategy 6: Handle the exit event to detect issues
  process.on('exit', (code) => {
    console.error(`Process is about to exit with code: ${code}`);
    // Try to write a final log before exiting
    fs.writeFileSync(heartbeatFile, `Server EXITING at ${new Date().toISOString()} with code ${code}`);
  });
  
  console.log('Multiple keep-alive strategies implemented for production');
}

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// Start the server and keep it running in production
(async () => {
  try {
    // Set up routes
    const server = await registerRoutes(app);

    // Global error handler - must be after routes are registered
    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";

      // Add more detailed error logging
      console.error("Server error:", {
        status,
        message,
        stack: err.stack,
        url: _req.originalUrl,
        method: _req.method,
        timestamp: new Date().toISOString()
      });
      
      // Check if it's an API request
      if (_req.originalUrl.startsWith('/api')) {
        res.status(status).json({ message });
      } else {
        // For non-API requests in production (likely static files), serve a friendly error page
        if (process.env.NODE_ENV === 'production') {
          res.status(status).send(`
            <html>
              <head>
                <title>BrightPath Contractors - Service Temporarily Unavailable</title>
                <style>
                  body { font-family: sans-serif; line-height: 1.6; max-width: 650px; margin: 0 auto; padding: 20px; }
                  h1 { color: #0d6efd; }
                  .button { display: inline-block; background: #ffc107; color: #000; padding: 10px 20px; 
                            text-decoration: none; border-radius: 4px; font-weight: bold; margin-top: 20px; }
                </style>
              </head>
              <body>
                <h1>Service Temporarily Unavailable</h1>
                <p>We're sorry, but the BrightPath Contractors service is temporarily unavailable due to maintenance.</p>
                <p>Please try again later or contact our support team if the problem persists.</p>
                <a href="/" class="button">Try Again</a>
              </body>
            </html>
          `);
        } else {
          // In development, respond with error details
          res.status(status).json({ message });
        }
      }
      // Don't throw, just log the error to prevent server crashes
    });

    // Set up Vite (in development) or static serving (in production)
    if (app.get("env") === "development") {
      await setupVite(app, server);
    } else {
      serveStatic(app);
    }

    // Start listening on the port, with fallback options
    // Try preferred port first, then fall back to alternate ports
    const preferredPort = process.env.PORT ? parseInt(process.env.PORT) : 5000;
    const alternatePorts = [5001, 5002, 5003, 3000, 3001, 8080, 8081];
    
    // Function to attempt binding to a port
    // Try to start the server with port fallbacks
    const startServer = (port: number, attempt = 0) => {
      server.on('error', (error: NodeJS.ErrnoException) => {
        if (error.code === 'EADDRINUSE' && attempt < alternatePorts.length) {
          // Current port is in use, try the next one
          const nextPort = alternatePorts[attempt];
          log(`Port ${port} is in use, trying port ${nextPort}...`);
          setTimeout(() => {
            startServer(nextPort, attempt + 1);
          }, 100);
        } else {
          // Either we've tried all ports or it's another kind of error
          console.error('Server error:', error);
        }
      });
      
      server.listen({
        port,
        host: "0.0.0.0",
      }, () => {
        log(`Server running and listening on port ${port}`);
        
        // Store the port for external reference
        // @ts-ignore - global port reference
        global.PORT = port;
      
        // Run admin setup after server is already listening
        setTimeout(async () => {
          try {
            await setupAdmin();
            log('Admin setup completed');
          } catch (error) {
            log('Failed to set up admin user: ' + error);
          }
        }, 3000);
      });
    };

    // Start the server with the preferred port
    startServer(preferredPort);

    // CRITICAL: In production, this prevents the Node.js process from exiting
    // by keeping the event loop active with this interval
    if (process.env.NODE_ENV === 'production') {
      // Store references globally to prevent garbage collection
      _keepAliveServer = server;
      
      // Immediate log to verify this section runs
      console.log('Setting up production keepalive mechanisms...');
      
      // Create a keep-alive interval that runs every 10 seconds (shorter for initial testing)
      _keepAliveTimer = setInterval(() => {
        log(`Server keepalive heartbeat at ${new Date().toISOString()}`);
      }, 10000);
      
      // Create a reference to the timer in the global scope
      // @ts-ignore - global reference to prevent process exit
      global._keepAliveTimerRef = _keepAliveTimer;
      // @ts-ignore - global reference to prevent process exit
      global._keepAliveServerRef = server;
      
      // Additional timer as fallback (using different approach)
      setTimeout(function keepAlive() {
        log(`Secondary keepalive at ${new Date().toISOString()}`);
        setTimeout(keepAlive, 30000);
      }, 30000);
      
      // Trap termination signals to exit cleanly
      ['SIGINT', 'SIGTERM', 'SIGQUIT'].forEach(signal => {
        process.on(signal, () => {
          log(`Received ${signal}, shutting down gracefully`);
          
          // Clear the interval to allow proper shutdown
          if (_keepAliveTimer) {
            clearInterval(_keepAliveTimer);
          }
          
          server.close(() => {
            log('Server closed, exiting process');
            process.exit(0);
          });
          
          // Force exit after 10 seconds if server doesn't close properly
          setTimeout(() => {
            log('Forcing exit after timeout');
            process.exit(1);
          }, 10000);
        });
      });
      
      // Print environment for debugging
      console.log(`NODE_ENV: ${process.env.NODE_ENV}`);
      console.log(`Process ID: ${process.pid}`);
      
      // No need to access internal Node.js APIs that might not be available in all environments
      
      log('Production mode: Server keepalive and graceful shutdown handlers enabled');
    }
  } catch (error) {
    console.error('Server startup error:', error);
  }
})();
