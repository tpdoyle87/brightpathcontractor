/**
 * Sitemap generator for improved SEO
 * Generates XML sitemaps for all important pages on the site
 */
import { SitemapStream, streamToPromise } from 'sitemap';
import { Readable } from 'stream';
import fs from 'fs';
import path from 'path';
import { storage } from './storage';
import { db } from './db';
import { Express } from 'express';

// Define sitemap priority levels
const PRIORITY = {
  HOME: 1.0,
  CATEGORY: 0.9,
  CATEGORY_LOCATION: 0.8,
  CONTRACTOR: 0.7,
  BLOG: 0.8,
  STATIC: 0.5
};

// Define sitemap change frequency
const CHANGEFREQ = {
  HOME: 'daily',
  CATEGORY: 'weekly', 
  CATEGORY_LOCATION: 'weekly',
  CONTRACTOR: 'weekly',
  BLOG: 'weekly',
  STATIC: 'monthly'
};

/**
 * Generate and save a simplified sitemap with just the main pages
 */
export async function generateSitemaps() {
  try {
    console.log('Generating simplified sitemap...');
    
    // Create a simple array of main links
    const links = [
      {
        url: '/',
        changefreq: 'daily',
        priority: 1.0
      },
      {
        url: '/directory',
        changefreq: 'weekly',
        priority: 0.9
      },
      {
        url: '/all-contractors',
        changefreq: 'weekly',
        priority: 0.9
      },
      {
        url: '/all-cities',
        changefreq: 'weekly',
        priority: 0.9
      },
      {
        url: '/blog',
        changefreq: 'weekly',
        priority: 0.8
      },
      {
        url: '/contact',
        changefreq: 'monthly',
        priority: 0.7
      },
      {
        url: '/auth',
        changefreq: 'monthly',
        priority: 0.6
      },
      {
        url: '/privacy-policy',
        changefreq: 'yearly',
        priority: 0.5
      },
      {
        url: '/terms-of-service',
        changefreq: 'yearly',
        priority: 0.5
      },
      {
        url: '/cookie-policy',
        changefreq: 'yearly',
        priority: 0.5
      },
    ];
    
    // Create stream
    const stream = new SitemapStream({ hostname: process.env.SITE_URL || 'https://brightpathcontractor.com' });
    
    // Create a single simple sitemap
    const sitemap = await streamToPromise(
      Readable.from(links).pipe(stream)
    );
    
    fs.writeFileSync(path.join(process.cwd(), 'public', 'sitemap.xml'), sitemap);
    
    console.log(`Simplified sitemap generated successfully (${links.length} URLs).`);
    return { success: true, urlCount: links.length };
  } catch (error) {
    console.error('Error generating sitemap:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return { success: false, error: errorMessage };
  }
}

/**
 * Set up routes for sitemap generation and access
 */
export function setupSitemapRoutes(app: Express) {
  // Route to manually regenerate sitemaps (admin only)
  app.post('/api/admin/generate-sitemaps', async (req, res) => {
    if (!req.isAuthenticated() || !req.user.isAdmin) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    
    try {
      const result = await generateSitemaps();
      res.json(result);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({ success: false, error: errorMessage });
    }
  });
  
  // Route to serve sitemap.xml
  app.get('/sitemap.xml', (req, res) => {
    try {
      const sitemap = fs.readFileSync(path.join(process.cwd(), 'public', 'sitemap.xml'));
      res.header('Content-Type', 'application/xml');
      res.send(sitemap);
    } catch (error) {
      res.status(404).send('Sitemap not found');
    }
  });
}

// Sitemap generation scheduler 
export function scheduleSitemapGeneration() {
  // Generate immediately on startup
  generateSitemaps();
  
  // Then schedule weekly generation
  const ONE_WEEK = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds
  setInterval(generateSitemaps, ONE_WEEK);
}