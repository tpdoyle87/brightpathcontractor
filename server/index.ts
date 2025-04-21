import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { setupAdmin } from "../scripts/setup-admin";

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

    // Start listening on the port
    const port = 5000;
    server.listen({
      port,
      host: "0.0.0.0",
      reusePort: true,
    }, () => {
      log(`Server running and listening on port ${port}`);
      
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
      
      // Add unref to any other timers in the system
      process._getActiveHandles().forEach((handle: any) => {
        if (handle && typeof handle.unref === 'function') {
          handle.unref();
        }
      });
      
      log('Production mode: Server keepalive and graceful shutdown handlers enabled');
    }
  } catch (error) {
    console.error('Server startup error:', error);
  }
})();
