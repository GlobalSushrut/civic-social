import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';

/**
 * Enterprise API Access Service
 * Manage API keys, webhooks, and integrations for business groups
 */

export interface APIKey {
  id: string;
  groupId: string;
  name: string;
  key: string;
  secret: string;
  scopes: string[];
  rateLimit: number; // requests per hour
  status: 'active' | 'revoked' | 'expired';
  lastUsed?: Date;
  usageCount: number;
  createdAt: Date;
  expiresAt?: Date;
}

export interface Webhook {
  id: string;
  groupId: string;
  url: string;
  events: string[];
  secret: string;
  status: 'active' | 'paused' | 'failed';
  retryPolicy: {
    maxRetries: number;
    backoffMultiplier: number;
  };
  lastTriggered?: Date;
  successCount: number;
  failureCount: number;
  createdAt: Date;
}

export interface WebhookLog {
  id: string;
  webhookId: string;
  event: string;
  payload: Record<string, any>;
  response?: {
    status: number;
    body: string;
  };
  success: boolean;
  attempts: number;
  timestamp: Date;
}

@Injectable()
export class APIAccessService {
  private apiKeys: Map<string, APIKey> = new Map();
  private webhooks: Map<string, Webhook> = new Map();
  private webhookLogs: WebhookLog[] = [];

  /**
   * Generate API key
   */
  async generateAPIKey(data: {
    groupId: string;
    name: string;
    scopes: string[];
    rateLimit?: number;
    expiresIn?: number; // days
  }): Promise<APIKey> {
    const keyId = this.generateId();
    const key = this.generateKey('pk');
    const secret = this.generateKey('sk');

    const apiKey: APIKey = {
      id: keyId,
      groupId: data.groupId,
      name: data.name,
      key,
      secret,
      scopes: data.scopes,
      rateLimit: data.rateLimit || 1000,
      status: 'active',
      usageCount: 0,
      createdAt: new Date(),
      expiresAt: data.expiresIn
        ? new Date(Date.now() + data.expiresIn * 24 * 60 * 60 * 1000)
        : undefined,
    };

    this.apiKeys.set(keyId, apiKey);

    return apiKey;
  }

  /**
   * Revoke API key
   */
  async revokeAPIKey(keyId: string): Promise<void> {
    const apiKey = this.apiKeys.get(keyId);
    if (apiKey) {
      apiKey.status = 'revoked';
      this.apiKeys.set(keyId, apiKey);
    }
  }

  /**
   * List API keys
   */
  async listAPIKeys(groupId: string): Promise<APIKey[]> {
    return Array.from(this.apiKeys.values()).filter(
      (key) => key.groupId === groupId,
    );
  }

  /**
   * Validate API key
   */
  async validateAPIKey(key: string, secret: string): Promise<APIKey | null> {
    const apiKey = Array.from(this.apiKeys.values()).find(
      (k) => k.key === key && k.secret === secret && k.status === 'active',
    );

    if (!apiKey) {
      return null;
    }

    // Check expiration
    if (apiKey.expiresAt && apiKey.expiresAt < new Date()) {
      apiKey.status = 'expired';
      return null;
    }

    // Update usage
    apiKey.lastUsed = new Date();
    apiKey.usageCount++;
    this.apiKeys.set(apiKey.id, apiKey);

    return apiKey;
  }

  /**
   * Check rate limit
   */
  async checkRateLimit(keyId: string): Promise<{
    allowed: boolean;
    limit: number;
    remaining: number;
    resetAt: Date;
  }> {
    const apiKey = this.apiKeys.get(keyId);
    if (!apiKey) {
      return { allowed: false, limit: 0, remaining: 0, resetAt: new Date() };
    }

    // In production, use Redis for rate limiting
    const hourlyUsage = 0; // Query from Redis
    const remaining = apiKey.rateLimit - hourlyUsage;

    return {
      allowed: remaining > 0,
      limit: apiKey.rateLimit,
      remaining: Math.max(0, remaining),
      resetAt: new Date(Date.now() + 60 * 60 * 1000), // Next hour
    };
  }

  /**
   * Get API usage statistics
   */
  async getAPIUsage(data: {
    groupId: string;
    startDate: Date;
    endDate: Date;
  }): Promise<{
    totalRequests: number;
    requestsByEndpoint: { endpoint: string; count: number }[];
    requestsByKey: { keyName: string; count: number }[];
    errorRate: number;
    avgResponseTime: number;
  }> {
    // In production, query from analytics
    return {
      totalRequests: 45680,
      requestsByEndpoint: [
        { endpoint: '/api/groups', count: 12500 },
        { endpoint: '/api/members', count: 10200 },
        { endpoint: '/api/posts', count: 8900 },
        { endpoint: '/api/analytics', count: 6500 },
        { endpoint: '/api/webhooks', count: 7580 },
      ],
      requestsByKey: [
        { keyName: 'Production Key', count: 35000 },
        { keyName: 'Development Key', count: 8000 },
        { keyName: 'Testing Key', count: 2680 },
      ],
      errorRate: 1.2,
      avgResponseTime: 145,
    };
  }

  /**
   * Create webhook
   */
  async createWebhook(data: {
    groupId: string;
    url: string;
    events: string[];
    secret?: string;
  }): Promise<Webhook> {
    const webhookId = this.generateId();
    const secret = data.secret || this.generateKey('whsec');

    const webhook: Webhook = {
      id: webhookId,
      groupId: data.groupId,
      url: data.url,
      events: data.events,
      secret,
      status: 'active',
      retryPolicy: {
        maxRetries: 3,
        backoffMultiplier: 2,
      },
      successCount: 0,
      failureCount: 0,
      createdAt: new Date(),
    };

    this.webhooks.set(webhookId, webhook);

    return webhook;
  }

  /**
   * Update webhook
   */
  async updateWebhook(
    webhookId: string,
    data: {
      url?: string;
      events?: string[];
      status?: 'active' | 'paused';
    },
  ): Promise<Webhook> {
    const webhook = this.webhooks.get(webhookId);
    if (!webhook) {
      throw new Error('Webhook not found');
    }

    if (data.url) webhook.url = data.url;
    if (data.events) webhook.events = data.events;
    if (data.status) webhook.status = data.status;

    this.webhooks.set(webhookId, webhook);

    return webhook;
  }

  /**
   * Delete webhook
   */
  async deleteWebhook(webhookId: string): Promise<void> {
    this.webhooks.delete(webhookId);
  }

  /**
   * List webhooks
   */
  async listWebhooks(groupId: string): Promise<Webhook[]> {
    return Array.from(this.webhooks.values()).filter(
      (webhook) => webhook.groupId === groupId,
    );
  }

  /**
   * Trigger webhook
   */
  async triggerWebhook(data: {
    webhookId: string;
    event: string;
    payload: Record<string, any>;
  }): Promise<void> {
    const webhook = this.webhooks.get(data.webhookId);
    if (!webhook || webhook.status !== 'active') {
      return;
    }

    if (!webhook.events.includes(data.event)) {
      return;
    }

    // Send webhook with retry logic
    await this.sendWebhook(webhook, data.event, data.payload);
  }

  /**
   * Send webhook with retry
   */
  private async sendWebhook(
    webhook: Webhook,
    event: string,
    payload: Record<string, any>,
    attempt = 1,
  ): Promise<void> {
    const logId = this.generateId();
    
    try {
      // Generate signature
      const signature = this.generateWebhookSignature(webhook.secret, payload);

      // Send HTTP request
      const response = await fetch(webhook.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Signature': signature,
          'X-Webhook-Event': event,
        },
        body: JSON.stringify(payload),
      });

      const success = response.ok;

      // Log webhook
      this.webhookLogs.push({
        id: logId,
        webhookId: webhook.id,
        event,
        payload,
        response: {
          status: response.status,
          body: await response.text(),
        },
        success,
        attempts: attempt,
        timestamp: new Date(),
      });

      if (success) {
        webhook.successCount++;
        webhook.lastTriggered = new Date();
      } else {
        webhook.failureCount++;
        
        // Retry if needed
        if (attempt < webhook.retryPolicy.maxRetries) {
          const delay = Math.pow(webhook.retryPolicy.backoffMultiplier, attempt) * 1000;
          setTimeout(() => {
            this.sendWebhook(webhook, event, payload, attempt + 1);
          }, delay);
        } else {
          webhook.status = 'failed';
        }
      }

      this.webhooks.set(webhook.id, webhook);
    } catch (error) {
      // Log error
      this.webhookLogs.push({
        id: logId,
        webhookId: webhook.id,
        event,
        payload,
        success: false,
        attempts: attempt,
        timestamp: new Date(),
      });

      webhook.failureCount++;
      
      // Retry
      if (attempt < webhook.retryPolicy.maxRetries) {
        const delay = Math.pow(webhook.retryPolicy.backoffMultiplier, attempt) * 1000;
        setTimeout(() => {
          this.sendWebhook(webhook, event, payload, attempt + 1);
        }, delay);
      } else {
        webhook.status = 'failed';
      }

      this.webhooks.set(webhook.id, webhook);
    }
  }

  /**
   * Get webhook logs
   */
  async getWebhookLogs(data: {
    webhookId: string;
    limit?: number;
  }): Promise<WebhookLog[]> {
    return this.webhookLogs
      .filter((log) => log.webhookId === data.webhookId)
      .slice(0, data.limit || 100);
  }

  /**
   * Test webhook
   */
  async testWebhook(webhookId: string): Promise<{
    success: boolean;
    response?: any;
    error?: string;
  }> {
    const webhook = this.webhooks.get(webhookId);
    if (!webhook) {
      return { success: false, error: 'Webhook not found' };
    }

    try {
      const testPayload = {
        event: 'webhook.test',
        timestamp: new Date().toISOString(),
        data: { message: 'This is a test webhook' },
      };

      const signature = this.generateWebhookSignature(webhook.secret, testPayload);

      const response = await fetch(webhook.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Signature': signature,
          'X-Webhook-Event': 'webhook.test',
        },
        body: JSON.stringify(testPayload),
      });

      return {
        success: response.ok,
        response: {
          status: response.status,
          body: await response.text(),
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Helper methods
   */
  private generateKey(prefix: string): string {
    const random = crypto.randomBytes(32).toString('hex');
    return `${prefix}_${random}`;
  }

  private generateWebhookSignature(secret: string, payload: any): string {
    const hmac = crypto.createHmac('sha256', secret);
    hmac.update(JSON.stringify(payload));
    return hmac.digest('hex');
  }

  private generateId(): string {
    return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
