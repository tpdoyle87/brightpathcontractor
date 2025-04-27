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
 * Creates a custom 404 error page handler
 */
export function setup404Handler(app: any) {
  // This needs to be the last middleware registered
  app.use((req: Request, res: Response) => {
    // Default 404 page
    res.status(404).send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Page Not Found - BrightPath Contractor</title>
        <style>
          body {
            font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 650px;
            margin: 0 auto;
            padding: 20px;
            text-align: center;
          }
          h1 { color: #2563eb; margin-top: 40px; }
          .links { margin-top: 40px; }
          .links a {
            display: inline-block;
            margin: 0 10px;
            color: #2563eb;
            text-decoration: none;
          }
          .links a:hover { text-decoration: underline; }
        </style>
      </head>
      <body>
        <h1>Page Not Found</h1>
        <p>Sorry, we couldn't find the page you're looking for.</p>
        <p>The link you followed may be incorrect or the page may have been removed.</p>
        <div class="links">
          <a href="/">Home</a>
          <a href="/directory">Directory</a>
          <a href="/all-contractors">All Contractors</a>
          <a href="/contact">Contact Us</a>
        </div>
      </body>
      </html>
    `);
  });
}