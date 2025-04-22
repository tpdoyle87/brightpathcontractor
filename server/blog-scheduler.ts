/**
 * Blog post scheduler service
 * Checks for scheduled posts and publishes them when their scheduled time arrives
 */

import { storage } from './storage';
import { log } from './vite';

// Interval in milliseconds to check for scheduled posts
const SCHEDULER_INTERVAL = 60000; // Check every minute

/**
 * Initialize the blog post scheduler
 * This will periodically check for scheduled posts and publish them when their time arrives
 */
export function initializeBlogScheduler() {
  log('Blog post scheduler initialized', 'blog-scheduler');
  
  // First run immediately 
  checkAndPublishScheduledPosts();
  
  // Then set up interval
  const intervalId = setInterval(checkAndPublishScheduledPosts, SCHEDULER_INTERVAL);
  
  // Keep a reference to the interval ID for cleanup
  if (typeof global !== 'undefined') {
    global._blogSchedulerIntervalId = intervalId;
  }
  
  return intervalId;
}

/**
 * Check for scheduled blog posts and publish them if it's time
 */
async function checkAndPublishScheduledPosts() {
  try {
    // Get all scheduled posts that are due to be published
    const publishedCount = await storage.publishScheduledPosts();
    
    if (publishedCount > 0) {
      log(`Published ${publishedCount} scheduled blog post(s)`, 'blog-scheduler');
    }
  } catch (error) {
    console.error('Error publishing scheduled blog posts:', error);
  }
}

/**
 * Stop the blog post scheduler
 */
export function stopBlogScheduler() {
  if (typeof global !== 'undefined' && global._blogSchedulerIntervalId) {
    clearInterval(global._blogSchedulerIntervalId);
    log('Blog post scheduler stopped', 'blog-scheduler');
  }
}

// Add typings for global object
declare global {
  var _blogSchedulerIntervalId: NodeJS.Timeout;
}