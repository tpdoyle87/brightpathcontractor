import { Request, Response, NextFunction } from 'express';

/**
 * Handles URL patterns that might cause 404/429 errors and tries to fix them
 */
export function urlPatternHandler(req: Request, res: Response, next: NextFunction) {
  const path = req.path;
  
  // Check for patterns like /contractor/plumbers-/some-name (missing city)
  if (path.includes('/contractor/') && path.includes('-/')) {
    // Handle patterns like /contractor/plumbers-/service-name
    const parts = path.split('/');
    if (parts.length >= 3) {
      const missingCityPattern = parts[2];
      
      // If it has a dash followed by a slash, it's likely missing city info
      if (missingCityPattern.includes('-/')) {
        const [category, serviceName] = missingCityPattern.split('-/');
        
        // Redirect to search with the service name as a query
        return res.redirect(`/search?q=${serviceName || ''}&category=${category || ''}`);
      }
    }
  }
  
  // Handle numeric IDs with appropriate caching
  if (path.match(/\/contractor\/\d+$/)) {
    // This path is handled by our enhanced lookup - just pass through
    return next();
  }
  
  // Continue processing for other URL patterns
  next();
}

/**
 * Creates a custom 404 error page handler for API routes only
 * We need to be careful not to handle frontend routes which should be handled by React
 */
export function setup404Handler(app: any) {
  // This needs to be the last middleware registered before the frontend handler
  // The goal is to handle only API 404s, as React router handles frontend routes
  app.use('/api/*', (req: Request, res: Response, next: NextFunction) => {
    // Only handle API 404s, let frontend handle its own routes
    res.status(404).json({ error: "API endpoint not found" });
  });
  
  // Don't add a catch-all 404 handler here, as it would interfere with React routing
  // The frontend will handle any non-API 404s with its own not found page
}