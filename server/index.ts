import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { setupAdmin } from "../scripts/setup-admin";

const app = express();

// CRITICAL: Special handler for root path health checks
// This ensures Replit autoscale deployment health checks work properly
app.get("/", (req, res, next) => {
  const userAgent = req.headers['user-agent'] || '';
  
  // If this looks like a health check request
  if (userAgent.includes('HealthCheck') || 
      userAgent.includes('kube-probe') || 
      req.headers['x-health-check']) {
    // Respond with a simple 200 OK and small text response
    return res.status(200).send("OK");
  }
  
  // Otherwise, proceed with normal handling (serving the React app)
  next();
});

// Additional health check endpoints
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "Health check passed" });
});

app.get("/healthz", (req, res) => {
  res.status(200).send("OK");
});

// Standard middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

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

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = 5000;
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
    
    // After server is listening, run the admin setup as a background task
    // so it doesn't block health checks or initial page loads
    setTimeout(async () => {
      try {
        await setupAdmin();
        log('Admin user check completed');
      } catch (error) {
        log('Failed to set up admin user: ' + error);
      }
    }, 2000); // Wait 2 seconds after server start to run admin setup
  });
})();
