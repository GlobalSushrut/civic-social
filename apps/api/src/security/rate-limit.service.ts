import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { EventLogEntity } from '../entities/event-log.entity';

interface RateLimitConfig {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Max requests in window
}

@Injectable()
export class RateLimitService {
  private readonly limits: Record<string, RateLimitConfig> = {
    // Per-user limits
    'issue:create': { windowMs: 3600000, maxRequests: 10 }, // 10 issues per hour
    'issue:confirm': { windowMs: 3600000, maxRequests: 100 }, // 100 confirms per hour
    'discussion:create': { windowMs: 3600000, maxRequests: 50 }, // 50 posts per hour
    'question:ask': { windowMs: 3600000, maxRequests: 20 }, // 20 questions per hour
    'vote:cast': { windowMs: 3600000, maxRequests: 50 }, // 50 votes per hour
    
    // Per-IP limits (stricter)
    'auth:login': { windowMs: 900000, maxRequests: 5 }, // 5 login attempts per 15 min
    'auth:register': { windowMs: 3600000, maxRequests: 3 }, // 3 registrations per hour
    'otp:send': { windowMs: 3600000, maxRequests: 3 }, // 3 OTPs per hour
  };

  constructor(
    @InjectRepository(EventLogEntity) private eventRepo: Repository<EventLogEntity>,
  ) {}

  /**
   * Check rate limit for user action
   */
  async checkUserLimit(userId: string, action: string): Promise<void> {
    const config = this.limits[action];
    if (!config) return; // No limit configured

    const windowStart = new Date(Date.now() - config.windowMs);
    
    const count = await this.eventRepo.count({
      where: {
        actor: userId,
        kind: action,
        createdAt: MoreThan(windowStart),
      },
    });

    if (count >= config.maxRequests) {
      const resetTime = Math.ceil(config.windowMs / 60000); // minutes
      throw new HttpException(
        `Rate limit exceeded. Try again in ${resetTime} minutes.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  /**
   * Check rate limit for IP address
   */
  async checkIpLimit(ipAddress: string, action: string): Promise<void> {
    const config = this.limits[action];
    if (!config) return;

    // For IP-based limits, we'd use Redis or similar
    // For now, simplified version using event log
    const windowStart = new Date(Date.now() - config.windowMs);
    
    const count = await this.eventRepo
      .createQueryBuilder('event')
      .where('event.kind = :action', { action })
      .andWhere('event.createdAt > :windowStart', { windowStart })
      .andWhere("event.payload::jsonb->>'ipAddress' = :ipAddress", { ipAddress })
      .getCount();

    if (count >= config.maxRequests) {
      throw new HttpException(
        'Too many requests from this IP. Please try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  /**
   * Adaptive rate limiting based on user reputation
   */
  async checkAdaptiveLimit(
    userId: string,
    action: string,
    reputationScore: number,
  ): Promise<void> {
    const config = this.limits[action];
    if (!config) return;

    // Increase limits for trusted users
    let multiplier = 1;
    if (reputationScore >= 90) multiplier = 3; // 3x for highly trusted
    else if (reputationScore >= 70) multiplier = 2; // 2x for trusted
    else if (reputationScore < 30) multiplier = 0.5; // 0.5x for low reputation

    const adjustedMax = Math.floor(config.maxRequests * multiplier);

    const windowStart = new Date(Date.now() - config.windowMs);
    const count = await this.eventRepo.count({
      where: {
        actor: userId,
        kind: action,
        createdAt: MoreThan(windowStart),
      },
    });

    if (count >= adjustedMax) {
      throw new HttpException(
        `Rate limit exceeded. Try again later.`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  /**
   * Get remaining requests for user
   */
  async getRemainingRequests(userId: string, action: string): Promise<number> {
    const config = this.limits[action];
    if (!config) return Infinity;

    const windowStart = new Date(Date.now() - config.windowMs);
    const count = await this.eventRepo.count({
      where: {
        actor: userId,
        kind: action,
        createdAt: MoreThan(windowStart),
      },
    });

    return Math.max(0, config.maxRequests - count);
  }
}
