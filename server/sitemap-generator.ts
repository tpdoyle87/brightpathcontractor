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
 * Generate and save sitemaps for the entire site
 */
export async function generateSitemaps() {
  try {
    console.log('Generating sitemaps...');
    
    // Get all data needed for sitemaps
    const categories = await storage.getCategories();
    const contractors = await storage.getContractors();
    const blogPosts = await storage.getPublishedBlogPosts();
    
    // Extract unique locations from contractors
    const locations = new Set(contractors.map(c => c.city).filter(Boolean));
    
    // Create and organize links
    const links = [];
    
    // Home page
    links.push({
      url: '/',
      changefreq: CHANGEFREQ.HOME,
      priority: PRIORITY.HOME
    });
    
    // Directory page
    links.push({
      url: '/directory',
      changefreq: CHANGEFREQ.CATEGORY,
      priority: PRIORITY.CATEGORY
    });
    
    // Categories - REMOVED from sitemap due to noindex tag on all filtered search results
    // This includes both /directory?params pages and category-near-me pages
    
    // Categories + Locations (REMOVED)
    // We previously included all category-near-me URLs, but we've now added noindex meta tags to these pages
    // to prevent duplicate content issues with the main directory page.
    // By removing these URLs from the sitemap, we're being consistent with our noindex directives.
    
    // Contractors
    for (const contractor of contractors) {
      // Generate SEO-friendly URL: category-municipality/business-name-with-hyphens
      const category = categories.find(c => c.id === contractor.categoryId);
      const categorySlug = category?.slug || 'general';
      const citySlug = contractor.city?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'unknown';
      const nameSlug = contractor.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const url = `/contractor/${categorySlug}-${citySlug}/${nameSlug}`;
      
      // Add the direct contractor page URL to the sitemap
      links.push({
        url,
        changefreq: CHANGEFREQ.CONTRACTOR,
        priority: PRIORITY.CONTRACTOR,
        lastmod: contractor.createdAt ? new Date(contractor.createdAt).toISOString() : undefined
      });
      
      // Make sure each contractor page is also accessible via the all-contractors paginated listing
      // This creates a direct crawl path from home → all-contractors → individual contractor
      const pageNum = Math.ceil((contractors.indexOf(contractor) + 1) / 24);
      if (pageNum > 1) {
        links.push({
          url: `/all-contractors?page=${pageNum}#contractor-${contractor.id}`,
          changefreq: CHANGEFREQ.CONTRACTOR,
          priority: PRIORITY.CONTRACTOR * 0.9,
        });
      }
    }
    
    // Blog posts
    links.push({
      url: '/blog',
      changefreq: CHANGEFREQ.BLOG,
      priority: PRIORITY.BLOG
    });
    
    for (const post of blogPosts) {
      // Use the slug from the post or generate one from the title
      const postSlug = post.slug || 
        (post.title ? post.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : 
        `post-${post.id}`);
          
      links.push({
        url: `/blog/${postSlug}`,
        changefreq: CHANGEFREQ.BLOG,
        priority: PRIORITY.BLOG,
        lastmod: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined
      });
    }
    
    // Locations page
    links.push({
      url: '/locations',
      changefreq: CHANGEFREQ.CATEGORY,
      priority: PRIORITY.CATEGORY
    });
    
    // Add directory pages for all cities and all contractors with pagination
    // These pages address the orphaned pages issue by providing crawlable links to all content
    links.push({
      url: '/all-cities',
      changefreq: CHANGEFREQ.CATEGORY,
      priority: PRIORITY.CATEGORY
    });
    
    links.push({
      url: '/all-contractors',
      changefreq: CHANGEFREQ.CATEGORY,
      priority: PRIORITY.CATEGORY
    });
    
    // Add paginated links for all contractors (first 10 pages)
    const totalContractorPages = Math.ceil(contractors.length / 24); // 24 per page
    const maxPagesToInclude = Math.min(totalContractorPages, 20);
    
    for (let i = 2; i <= maxPagesToInclude; i++) {
      links.push({
        url: `/all-contractors?page=${i}`,
        changefreq: CHANGEFREQ.CONTRACTOR,
        priority: PRIORITY.CONTRACTOR * 0.9 // Slightly lower priority for pagination pages
      });
    }
    
    // Calculate total cities from contractors
    const cityMap = new Map();
    contractors.forEach(contractor => {
      if (contractor.city && contractor.state) {
        const key = `${contractor.city.toLowerCase()}-${contractor.state.toLowerCase()}`;
        cityMap.set(key, true);
      }
    });
    
    // Add paginated links for all cities (first 10 pages)
    const totalCityPages = Math.ceil(cityMap.size / 50); // 50 cities per page
    const maxCityPagesToInclude = Math.min(totalCityPages, 20);
    
    for (let i = 2; i <= maxCityPagesToInclude; i++) {
      links.push({
        url: `/all-cities?page=${i}`,
        changefreq: CHANGEFREQ.CATEGORY,
        priority: PRIORITY.CATEGORY * 0.9 // Slightly lower priority for pagination pages
      });
    }
    
    // Add our sitemap page for better crawl guidance
    links.push({
      url: '/sitemap',
      changefreq: CHANGEFREQ.STATIC,
      priority: PRIORITY.CATEGORY // Higher priority for the sitemap page as it's a primary navigation hub
    });
    
    // Static pages
    const staticPages = [
      '/contact',
      '/privacy-policy',
      '/terms-of-service',
      '/cookie-policy'
    ];
    
    for (const page of staticPages) {
      links.push({
        url: page,
        changefreq: CHANGEFREQ.STATIC,
        priority: PRIORITY.STATIC
      });
    }
    
    // Create stream
    const stream = new SitemapStream({ hostname: process.env.SITE_URL || 'https://brightpathcontractor.com' });
    
    // Split sitemaps if needed (50,000 URLs per sitemap is the limit)
    const URLS_PER_SITEMAP = 40000;
    const totalSitemaps = Math.ceil(links.length / URLS_PER_SITEMAP);
    
    if (totalSitemaps > 1) {
      // Create sitemap index
      const sitemapIndex = [];
      
      // Generate multiple sitemaps
      for (let i = 0; i < totalSitemaps; i++) {
        const startIdx = i * URLS_PER_SITEMAP;
        const endIdx = Math.min(startIdx + URLS_PER_SITEMAP, links.length);
        const sitemapLinks = links.slice(startIdx, endIdx);
        
        const partialStream = new SitemapStream({ hostname: process.env.SITE_URL || 'https://brightpathcontractor.com' });
        const sitemapData = await streamToPromise(
          Readable.from(sitemapLinks).pipe(partialStream)
        );
        
        const filename = `sitemap-${i + 1}.xml`;
        fs.writeFileSync(path.join(process.cwd(), 'public', filename), sitemapData);
        
        sitemapIndex.push(`${process.env.SITE_URL || 'https://brightpathcontractor.com'}/${filename}`);
      }
      
      // Create sitemap index file
      const indexContent = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapIndex.map(url => `  <sitemap>
    <loc>${url}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
  </sitemap>`).join('\n')}
</sitemapindex>`;
      
      fs.writeFileSync(path.join(process.cwd(), 'public', 'sitemap.xml'), indexContent);
    } else {
      // Create a single sitemap
      const sitemap = await streamToPromise(
        Readable.from(links).pipe(stream)
      );
      
      fs.writeFileSync(path.join(process.cwd(), 'public', 'sitemap.xml'), sitemap);
    }
    
    console.log(`Sitemaps generated successfully (${links.length} URLs).`);
    return { success: true, urlCount: links.length };
  } catch (error) {
    console.error('Error generating sitemaps:', error);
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
  
  // Route to serve partial sitemaps
  app.get('/sitemap-:id.xml', (req, res) => {
    try {
      const sitemap = fs.readFileSync(path.join(process.cwd(), 'public', `sitemap-${req.params.id}.xml`));
      res.header('Content-Type', 'application/xml');
      res.send(sitemap);
    } catch (error) {
      res.status(404).send('Sitemap not found');
    }
  });
}

// Enable scheduled sitemap generation (weekly)
export function scheduleSitemapGeneration() {
  // Generate immediately on startup
  generateSitemaps();
  
  // Then schedule weekly generation
  const ONE_WEEK = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds
  setInterval(generateSitemaps, ONE_WEEK);
}