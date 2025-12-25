import { ThrottlerModuleOptions } from '@nestjs/throttler';

/**
 * Task 31: Rate Limiting Configuration
 * Prevents abuse and DDoS attacks
 */
export const rateLimitConfig: ThrottlerModuleOptions = {
  throttlers: [
    {
      name: 'default',
      ttl: 60000, // 1 minute
      limit: 100, // 100 requests per minute
    },
    {
      name: 'auth',
      ttl: 60000, // 1 minute
      limit: 10, // 10 auth requests per minute
    },
    {
      name: 'upload',
      ttl: 60000, // 1 minute
      limit: 20, // 20 uploads per minute
    },
  ],
};

/**
 * Custom rate limit configurations for specific endpoints
 */
export const customRateLimits = {
  // Authentication endpoints
  '/api/auth/register': { ttl: 3600000, limit: 3 }, // 3 per hour
  '/api/auth/login': { ttl: 60000, limit: 5 }, // 5 per minute
  '/api/auth/refresh': { ttl: 60000, limit: 10 }, // 10 per minute
  
  // Issue creation
  '/api/issues/create': { ttl: 60000, limit: 10 }, // 10 per minute
  
  // Marketplace
  '/api/marketplace/listings/create': { ttl: 60000, limit: 5 }, // 5 per minute
  
  // InMail
  '/api/inmail/threads/create': { ttl: 60000, limit: 20 }, // 20 per minute
  '/api/inmail/threads/:id/messages': { ttl: 60000, limit: 30 }, // 30 per minute
};
