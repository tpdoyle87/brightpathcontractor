import { Request, Response, NextFunction } from 'express';

// A simple in-memory request counter for rate limiting
const requestCounts: Map<string, { count: number, timestamp: number }> = new Map();

// Clean up old entries every few minutes
const CLEANUP_INTERVAL = 10 * 60 * 1000; // 10 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of requestCounts.entries()) {
    // Remove entries older than the window
    if (now - value.timestamp > 60 * 1000) {
      requestCounts.delete(key);
    }
  }
}, CLEANUP_INTERVAL);

/**
 * Rate limiting middleware to prevent 429 errors
 * 
 * @param maxRequests Maximum number of requests allowed in the time window
 * @param windowMs Time window in milliseconds
 * @param message Message to send when rate limit is exceeded
 */
export function rateLimiter(maxRequests = 60, windowMs = 60 * 1000, message = 'Too many requests, please try again later.') {
  return (req: Request, res: Response, next: NextFunction) => {
    // Skip rate limiting for static assets and non-contractor pages
    if (req.path.startsWith('/assets/') || req.path === '/' || req.path === '/directory') {
      return next();
    }
    
    // Generate a key based on the client's IP and request path
    // This allows different rate limits for different pages
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    let key = `${ip}:${req.path}`;
    
    // For contractor pages, use a broader key to limit overall contractor page access
    if (req.path.includes('/contractor/')) {
      key = `${ip}:contractor-pages`;
    } else if (req.path.includes('/category/')) {
      key = `${ip}:category-pages`;
    }
    
    const now = Date.now();
    
    // Get current count or initialize a new entry
    const current = requestCounts.get(key) || { count: 0, timestamp: now };
    
    // Reset count if the window has passed
    if (now - current.timestamp > windowMs) {
      current.count = 0;
      current.timestamp = now;
    }
    
    // Increment count
    current.count++;
    requestCounts.set(key, current);
    
    // Set rate limit headers
    res.setHeader('X-RateLimit-Limit', maxRequests);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, maxRequests - current.count));
    res.setHeader('X-RateLimit-Reset', Math.ceil((current.timestamp + windowMs) / 1000));
    
    // Check if rate limit exceeded
    if (current.count > maxRequests) {
      return res.status(429).json({
        error: message,
        retryAfter: Math.ceil((current.timestamp + windowMs - now) / 1000)
      });
    }
    
    next();
  };
}