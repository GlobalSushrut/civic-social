import { Injectable } from '@nestjs/common';

/**
 * Usage Tracking Service
 * Tracks API calls, storage, and feature usage for billing and analytics
 */

export interface UsageMetrics {
  groupId: string;
  period: {
    start: Date;
    end: Date;
  };
  apiCalls: number;
  storage: number; // bytes
  members: number;
  features: {
    [key: string]: number; // feature usage count
  };
}

export interface UsageLimit {
  apiCalls: number;
  storage: number; // GB
  members: number;
}

@Injectable()
export class UsageTrackingService {
  private usageCache: Map<string, UsageMetrics> = new Map();
  private limits: Map<string, UsageLimit> = new Map();

  /**
   * Track API call
   */
  async trackAPICall(groupId: string, endpoint: string): Promise<void> {
    const usage = this.getOrCreateUsage(groupId);
    usage.apiCalls++;
    
    if (!usage.features[endpoint]) {
      usage.features[endpoint] = 0;
    }
    usage.features[endpoint]++;

    this.usageCache.set(groupId, usage);

    // Check if limit exceeded
    await this.checkAPILimit(groupId);
  }

  /**
   * Track storage usage
   */
  async trackStorage(groupId: string, bytes: number): Promise<void> {
    const usage = this.getOrCreateUsage(groupId);
    usage.storage += bytes;

    this.usageCache.set(groupId, usage);

    // Check if limit exceeded
    await this.checkStorageLimit(groupId);
  }

  /**
   * Track member count
   */
  async trackMembers(groupId: string, count: number): Promise<void> {
    const usage = this.getOrCreateUsage(groupId);
    usage.members = count;

    this.usageCache.set(groupId, usage);
  }

  /**
   * Track feature usage
   */
  async trackFeature(groupId: string, feature: string): Promise<void> {
    const usage = this.getOrCreateUsage(groupId);
    
    if (!usage.features[feature]) {
      usage.features[feature] = 0;
    }
    usage.features[feature]++;

    this.usageCache.set(groupId, usage);
  }

  /**
   * Get usage metrics
   */
  async getUsage(groupId: string): Promise<UsageMetrics> {
    return this.getOrCreateUsage(groupId);
  }

  /**
   * Get usage percentage
   */
  async getUsagePercentage(groupId: string): Promise<{
    apiCalls: number;
    storage: number;
    members: number;
  }> {
    const usage = this.getOrCreateUsage(groupId);
    const limits = this.limits.get(groupId) || {
      apiCalls: 1000,
      storage: 5,
      members: -1,
    };

    return {
      apiCalls: limits.apiCalls > 0 ? (usage.apiCalls / limits.apiCalls) * 100 : 0,
      storage: limits.storage > 0 ? (usage.storage / (limits.storage * 1024 * 1024 * 1024)) * 100 : 0,
      members: limits.members > 0 ? (usage.members / limits.members) * 100 : 0,
    };
  }

  /**
   * Check if API limit exceeded
   */
  async checkAPILimit(groupId: string): Promise<boolean> {
    const usage = this.getOrCreateUsage(groupId);
    const limits = this.limits.get(groupId) || { apiCalls: 1000, storage: 5, members: -1 };

    if (limits.apiCalls > 0 && usage.apiCalls >= limits.apiCalls) {
      // Send alert
      console.log(`API limit exceeded for group ${groupId}`);
      return true;
    }

    // Send warning at 80%
    if (limits.apiCalls > 0 && usage.apiCalls >= limits.apiCalls * 0.8) {
      console.log(`API limit warning for group ${groupId}: ${usage.apiCalls}/${limits.apiCalls}`);
    }

    return false;
  }

  /**
   * Check if storage limit exceeded
   */
  async checkStorageLimit(groupId: string): Promise<boolean> {
    const usage = this.getOrCreateUsage(groupId);
    const limits = this.limits.get(groupId) || { apiCalls: 1000, storage: 5, members: -1 };

    const storageGB = usage.storage / (1024 * 1024 * 1024);

    if (limits.storage > 0 && storageGB >= limits.storage) {
      console.log(`Storage limit exceeded for group ${groupId}`);
      return true;
    }

    // Send warning at 80%
    if (limits.storage > 0 && storageGB >= limits.storage * 0.8) {
      console.log(`Storage limit warning for group ${groupId}: ${storageGB.toFixed(2)}GB/${limits.storage}GB`);
    }

    return false;
  }

  /**
   * Set usage limits
   */
  async setLimits(groupId: string, limits: UsageLimit): Promise<void> {
    this.limits.set(groupId, limits);
  }

  /**
   * Reset usage for new period
   */
  async resetUsage(groupId: string): Promise<void> {
    const now = new Date();
    const usage: UsageMetrics = {
      groupId,
      period: {
        start: now,
        end: new Date(now.getFullYear(), now.getMonth() + 1, 0),
      },
      apiCalls: 0,
      storage: 0,
      members: 0,
      features: {},
    };

    this.usageCache.set(groupId, usage);
  }

  /**
   * Get analytics data
   */
  async getAnalytics(groupId: string, days = 30): Promise<{
    apiCalls: { date: string; count: number }[];
    storage: { date: string; bytes: number }[];
    topEndpoints: { endpoint: string; count: number }[];
    topFeatures: { feature: string; count: number }[];
  }> {
    const usage = this.getOrCreateUsage(groupId);

    // In production, fetch from time-series database
    // For now, return current period data
    return {
      apiCalls: [
        { date: new Date().toISOString().split('T')[0], count: usage.apiCalls },
      ],
      storage: [
        { date: new Date().toISOString().split('T')[0], bytes: usage.storage },
      ],
      topEndpoints: Object.entries(usage.features)
        .map(([endpoint, count]) => ({ endpoint, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10),
      topFeatures: Object.entries(usage.features)
        .map(([feature, count]) => ({ feature, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10),
    };
  }

  /**
   * Export usage data
   */
  async exportUsage(groupId: string, format: 'json' | 'csv'): Promise<string> {
    const usage = this.getOrCreateUsage(groupId);

    if (format === 'json') {
      return JSON.stringify(usage, null, 2);
    }

    // CSV format
    const lines = [
      'Metric,Value',
      `API Calls,${usage.apiCalls}`,
      `Storage (GB),${(usage.storage / (1024 * 1024 * 1024)).toFixed(2)}`,
      `Members,${usage.members}`,
      '',
      'Feature,Usage Count',
      ...Object.entries(usage.features).map(([feature, count]) => `${feature},${count}`),
    ];

    return lines.join('\n');
  }

  /**
   * Get or create usage metrics
   */
  private getOrCreateUsage(groupId: string): UsageMetrics {
    let usage = this.usageCache.get(groupId);

    if (!usage) {
      const now = new Date();
      usage = {
        groupId,
        period: {
          start: now,
          end: new Date(now.getFullYear(), now.getMonth() + 1, 0),
        },
        apiCalls: 0,
        storage: 0,
        members: 0,
        features: {},
      };
      this.usageCache.set(groupId, usage);
    }

    return usage;
  }

  /**
   * Calculate overage charges
   */
  async calculateOverage(groupId: string): Promise<{
    apiCallsOverage: number;
    storageOverage: number;
    totalOverageCharge: number;
  }> {
    const usage = this.getOrCreateUsage(groupId);
    const limits = this.limits.get(groupId) || { apiCalls: 1000, storage: 5, members: -1 };

    // Pricing per unit over limit
    const apiCallPrice = 0.001; // $0.001 per call
    const storagePrice = 5; // $5 per GB

    const apiCallsOverage = Math.max(0, usage.apiCalls - limits.apiCalls);
    const storageGB = usage.storage / (1024 * 1024 * 1024);
    const storageOverage = Math.max(0, storageGB - limits.storage);

    const totalOverageCharge =
      apiCallsOverage * apiCallPrice + storageOverage * storagePrice;

    return {
      apiCallsOverage,
      storageOverage,
      totalOverageCharge,
    };
  }
}
