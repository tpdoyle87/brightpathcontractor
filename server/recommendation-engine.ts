import { storage } from "./storage";
import type { Contractor } from "@shared/schema";

export interface RecommendationRequest {
  userId?: number;
  location?: string;
  categoryId?: number;
  projectBudget?: 'low' | 'medium' | 'high';
  urgency?: 'low' | 'medium' | 'high';
  preferredExperience?: 'any' | 'experienced' | 'veteran';
  previousContractors?: number[]; // IDs of contractors user has worked with
  searchHistory?: { categoryId: number; location: string; timestamp: Date }[];
}

export interface RecommendationScore {
  contractorId: number;
  score: number;
  reasons: string[];
}

export interface PersonalizedRecommendation {
  contractor: Contractor;
  score: number;
  reasons: string[];
  matchPercentage: number;
}

export class RecommendationEngine {
  private static instance: RecommendationEngine;

  public static getInstance(): RecommendationEngine {
    if (!RecommendationEngine.instance) {
      RecommendationEngine.instance = new RecommendationEngine();
    }
    return RecommendationEngine.instance;
  }

  /**
   * Generate personalized contractor recommendations
   */
  async generateRecommendations(
    request: RecommendationRequest,
    limit: number = 10
  ): Promise<PersonalizedRecommendation[]> {
    try {
      // Get base contractors based on category and location
      let contractors: Contractor[] = [];
      
      if (request.categoryId && request.location) {
        contractors = await storage.searchContractorsByCategoryAndLocation(
          request.categoryId,
          request.location
        );
      } else if (request.categoryId) {
        contractors = await storage.getContractorsByCategory(request.categoryId);
      } else if (request.location) {
        contractors = await storage.searchContractorsByLocation(request.location);
      } else {
        // Get all contractors if no specific filters
        contractors = await storage.getContractors();
      }

      // Filter active contractors only
      contractors = contractors.filter(c => c.hasActiveSubscription);

      // Calculate recommendation scores for each contractor
      const scoredRecommendations = await Promise.all(
        contractors.map(async (contractor) => {
          const score = await this.calculateRecommendationScore(contractor, request);
          return {
            contractor,
            score: score.score,
            reasons: score.reasons,
            matchPercentage: Math.min(100, Math.round(score.score * 10))
          };
        })
      );

      // Sort by score and return top recommendations
      return scoredRecommendations
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

    } catch (error) {
      console.error("Error generating recommendations:", error);
      return [];
    }
  }

  /**
   * Calculate recommendation score for a contractor
   */
  private async calculateRecommendationScore(
    contractor: Contractor,
    request: RecommendationRequest
  ): Promise<RecommendationScore> {
    let score = 0;
    const reasons: string[] = [];

    // Base score for having an active subscription (ensures they appear)
    score += 1;

    // Location proximity scoring (higher weight)
    if (request.location && contractor.city && contractor.state) {
      const locationMatch = this.calculateLocationMatch(
        request.location,
        `${contractor.city}, ${contractor.state}`
      );
      score += locationMatch * 3;
      if (locationMatch > 0.7) {
        reasons.push("Located in your area");
      }
    }

    // Category match scoring
    if (request.categoryId && contractor.categoryId === request.categoryId) {
      score += 2;
      reasons.push("Specializes in your project type");
    }

    // Rating and review scoring
    if (contractor.rating) {
      const ratingScore = (contractor.rating / 5) * 2;
      score += ratingScore;
      if (contractor.rating >= 4.5) {
        reasons.push("Highly rated by customers");
      }
    }

    // Experience level scoring
    if (request.preferredExperience && contractor.yearsInBusiness) {
      const experienceScore = this.calculateExperienceScore(
        contractor.yearsInBusiness,
        request.preferredExperience
      );
      score += experienceScore;
      if (experienceScore > 1) {
        reasons.push("Matches your experience preference");
      }
    }

    // Previous contractor relationship (avoid recommending same contractors)
    if (request.previousContractors?.includes(contractor.id)) {
      score -= 0.5;
      reasons.push("You've worked together before");
    }

    // License and insurance bonus
    if (contractor.licenseNumber) {
      score += 0.5;
      reasons.push("Licensed professional");
    }
    if (contractor.insuranceInfo) {
      score += 0.5;
      reasons.push("Fully insured");
    }

    // Search history relevance
    if (request.searchHistory) {
      const historyScore = this.calculateSearchHistoryRelevance(
        contractor,
        request.searchHistory
      );
      score += historyScore;
      if (historyScore > 0.5) {
        reasons.push("Based on your recent searches");
      }
    }

    // Business completeness bonus (complete profiles rank higher)
    const completenessScore = this.calculateProfileCompleteness(contractor);
    score += completenessScore;
    if (completenessScore > 0.8) {
      reasons.push("Complete business profile");
    }

    return { contractorId: contractor.id, score, reasons };
  }

  /**
   * Calculate location match score
   */
  private calculateLocationMatch(requestLocation: string, contractorLocation: string): number {
    const normalize = (str: string) => str.toLowerCase().trim();
    const reqLoc = normalize(requestLocation);
    const conLoc = normalize(contractorLocation);

    // Exact match
    if (reqLoc === conLoc) return 1;

    // Check if contractor location contains request location
    if (conLoc.includes(reqLoc)) return 0.8;

    // Check if request location contains contractor location
    if (reqLoc.includes(conLoc)) return 0.8;

    // Extract city/state components for partial matching
    const reqParts = reqLoc.split(/[,\s]+/).filter(p => p.length > 0);
    const conParts = conLoc.split(/[,\s]+/).filter(p => p.length > 0);

    let matchCount = 0;
    for (const reqPart of reqParts) {
      if (conParts.some(conPart => conPart.includes(reqPart) || reqPart.includes(conPart))) {
        matchCount++;
      }
    }

    return matchCount / Math.max(reqParts.length, conParts.length);
  }

  /**
   * Calculate experience level match score
   */
  private calculateExperienceScore(yearsInBusiness: number, preferredExperience: string): number {
    switch (preferredExperience) {
      case 'any':
        return 0.5;
      case 'experienced':
        return yearsInBusiness >= 5 ? 1.5 : yearsInBusiness >= 2 ? 1 : 0.5;
      case 'veteran':
        return yearsInBusiness >= 10 ? 2 : yearsInBusiness >= 5 ? 1 : 0;
      default:
        return 0;
    }
  }

  /**
   * Calculate search history relevance
   */
  private calculateSearchHistoryRelevance(
    contractor: Contractor,
    searchHistory: { categoryId: number; location: string; timestamp: Date }[]
  ): number {
    let relevanceScore = 0;
    const recentSearches = searchHistory
      .filter(search => {
        const daysSince = (Date.now() - search.timestamp.getTime()) / (1000 * 60 * 60 * 24);
        return daysSince <= 30; // Only consider searches from last 30 days
      })
      .slice(0, 10); // Consider last 10 searches

    for (const search of recentSearches) {
      // Category match
      if (search.categoryId === contractor.categoryId) {
        relevanceScore += 0.3;
      }
      
      // Location match
      const locationMatch = this.calculateLocationMatch(
        search.location,
        `${contractor.city}, ${contractor.state}`
      );
      relevanceScore += locationMatch * 0.2;
    }

    return Math.min(relevanceScore, 1); // Cap at 1
  }

  /**
   * Calculate profile completeness score
   */
  private calculateProfileCompleteness(contractor: Contractor): number {
    let completeness = 0;
    const fields = [
      contractor.name,
      contractor.email,
      contractor.phone,
      contractor.address,
      contractor.city,
      contractor.state,
      contractor.zipcode,
      contractor.description,
      contractor.servicesOffered
    ];

    // Basic required fields
    completeness += fields.filter(field => field && field.trim().length > 0).length * 0.08;

    // Optional but valuable fields
    if (contractor.website) completeness += 0.1;
    if (contractor.licenseNumber) completeness += 0.1;
    if (contractor.insuranceInfo) completeness += 0.1;
    if (contractor.yearsInBusiness && contractor.yearsInBusiness > 0) completeness += 0.1;

    return Math.min(completeness, 1);
  }

  /**
   * Get trending contractors based on recent search patterns
   */
  async getTrendingContractors(location?: string, limit: number = 5): Promise<PersonalizedRecommendation[]> {
    try {
      const contractors = location 
        ? await storage.searchContractorsByLocation(location)
        : await storage.getContractors();

      // Filter active contractors
      const activeContractors = contractors.filter(c => c.hasActiveSubscription);

      // Calculate trending score based on rating and completeness
      const trendingScores = activeContractors.map(contractor => {
        let trendingScore = 0;
        const reasons: string[] = [];

        // High rating contractors
        if (contractor.rating && contractor.rating >= 4.5) {
          trendingScore += 3;
          reasons.push("Top-rated contractor");
        }

        // Recently joined contractors (if we had join date)
        trendingScore += 1;

        // Complete profiles
        const completeness = this.calculateProfileCompleteness(contractor);
        trendingScore += completeness * 2;
        if (completeness > 0.8) {
          reasons.push("Complete professional profile");
        }

        // Licensed and insured
        if (contractor.licenseNumber && contractor.insuranceInfo) {
          trendingScore += 1;
          reasons.push("Licensed and insured");
        }

        return {
          contractor,
          score: trendingScore,
          reasons,
          matchPercentage: Math.min(100, Math.round(trendingScore * 10))
        };
      });

      return trendingScores
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

    } catch (error) {
      console.error("Error getting trending contractors:", error);
      return [];
    }
  }
}

export const recommendationEngine = RecommendationEngine.getInstance();