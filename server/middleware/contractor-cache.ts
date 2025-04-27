import { Contractor } from "@shared/schema";

// A simple in-memory cache for contractor data
interface ContractorCacheItem {
  data: Contractor;
  expires: number;
}

class ContractorCache {
  private cache: Map<string, ContractorCacheItem> = new Map();
  private idCache: Map<number, ContractorCacheItem> = new Map();
  private readonly TTL: number = 10 * 60 * 1000; // 10 minutes by default
  
  /**
   * Get a contractor by slug (URL pattern)
   */
  getBySlug(slug: string): Contractor | null {
    const cacheItem = this.cache.get(slug);
    if (!cacheItem) return null;
    
    // Check if cache entry has expired
    if (Date.now() > cacheItem.expires) {
      this.cache.delete(slug);
      return null;
    }
    
    return cacheItem.data;
  }
  
  /**
   * Get a contractor by ID
   */
  getById(id: number): Contractor | null {
    const cacheItem = this.idCache.get(id);
    if (!cacheItem) return null;
    
    // Check if cache entry has expired
    if (Date.now() > cacheItem.expires) {
      this.idCache.delete(id);
      return null;
    }
    
    return cacheItem.data;
  }
  
  /**
   * Store a contractor in the cache
   */
  set(contractor: Contractor, slug: string): void {
    const expires = Date.now() + this.TTL;
    
    // Store by slug
    this.cache.set(slug, {
      data: contractor,
      expires
    });
    
    // Also store by ID for faster lookups
    this.idCache.set(contractor.id, {
      data: contractor,
      expires
    });
  }
  
  /**
   * Clear expired entries from the cache
   */
  cleanup(): void {
    const now = Date.now();
    
    // Clean slug cache
    for (const [key, value] of this.cache.entries()) {
      if (now > value.expires) {
        this.cache.delete(key);
      }
    }
    
    // Clean ID cache
    for (const [key, value] of this.idCache.entries()) {
      if (now > value.expires) {
        this.idCache.delete(key);
      }
    }
  }
}

// Create singleton instance
export const contractorCache = new ContractorCache();

// Periodically clean up the cache
setInterval(() => {
  contractorCache.cleanup();
}, 60 * 60 * 1000); // Cleanup every hour