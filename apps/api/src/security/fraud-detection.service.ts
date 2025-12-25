import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfirmationEntity } from '../entities/confirmation.entity';
import { IssueEntity } from '../entities/issue.entity';
import { UserEntity } from '../entities/user.entity';
import { LocationService } from '../location/location.service';

export interface FraudScore {
  score: number; // 0-100 (0 = clean, 100 = definitely fraud)
  reasons: string[];
  blocked: boolean;
}

@Injectable()
export class FraudDetectionService {
  constructor(
    @InjectRepository(ConfirmationEntity) private confirmRepo: Repository<ConfirmationEntity>,
    @InjectRepository(IssueEntity) private issueRepo: Repository<IssueEntity>,
    @InjectRepository(UserEntity) private userRepo: Repository<UserEntity>,
    private locationService: LocationService,
  ) {}

  /**
   * Detect fake confirmations
   */
  async detectFakeConfirmation(data: {
    issueId: string;
    confirmerDid: string;
    confirmerLat: number;
    confirmerLon: number;
    confirmTimestamp: number;
    confirmerDeviceId: string;
  }): Promise<FraudScore> {
    const reasons: string[] = [];
    let score = 0;

    // 1. Check if user confirms too many issues too quickly
    const recentConfirms = await this.confirmRepo.count({
      where: {
        confirmerDid: data.confirmerDid,
        createdAt: new Date(Date.now() - 3600000), // Last hour
      },
    });

    if (recentConfirms > 50) {
      score += 30;
      reasons.push('Too many confirmations in short time');
    }

    // 2. Check if user is too far from issue
    const issue = await this.issueRepo.findOne({ where: { id: data.issueId } });
    if (issue?.latitude && issue?.longitude) {
      const distance = this.locationService.calculateDistance(
        data.confirmerLat,
        data.confirmerLon,
        issue.latitude,
        issue.longitude,
      );

      if (distance > 10000) {
        // >10km
        score += 40;
        reasons.push('Confirmer too far from issue location');
      }
    }

    // 3. Check if same device confirms multiple times
    const sameDeviceConfirms = await this.confirmRepo.count({
      where: {
        issueId: data.issueId,
        confirmerDeviceId: data.confirmerDeviceId,
      },
    });

    if (sameDeviceConfirms > 0) {
      score += 50;
      reasons.push('Same device already confirmed');
    }

    // 4. Check if user has low reputation
    const user = await this.userRepo.findOne({ where: { id: data.confirmerDid } });
    if (user && user.reputationScore < 20) {
      score += 20;
      reasons.push('Low reputation user');
    }

    // 5. Check timestamp anomaly
    const timeDiff = Math.abs(Date.now() - data.confirmTimestamp);
    if (timeDiff > 3600000) {
      // >1 hour old
      score += 25;
      reasons.push('Timestamp too old');
    }

    return {
      score,
      reasons,
      blocked: score >= 70, // Block if score >= 70
    };
  }

  /**
   * Detect spam issues
   */
  async detectSpamIssue(data: {
    reporterDid: string;
    title: string;
    description: string;
    groupId: string;
  }): Promise<FraudScore> {
    const reasons: string[] = [];
    let score = 0;

    // 1. Check if user creates too many issues
    const recentIssues = await this.issueRepo.count({
      where: {
        reporterDid: data.reporterDid,
        createdAt: new Date(Date.now() - 3600000),
      },
    });

    if (recentIssues > 10) {
      score += 30;
      reasons.push('Too many issues created');
    }

    // 2. Check for duplicate content
    const similarIssues = await this.issueRepo
      .createQueryBuilder('issue')
      .where('issue.groupId = :groupId', { groupId: data.groupId })
      .andWhere('issue.title ILIKE :title', { title: `%${data.title}%` })
      .andWhere('issue.createdAt > :since', { since: new Date(Date.now() - 86400000) })
      .getCount();

    if (similarIssues > 0) {
      score += 40;
      reasons.push('Similar issue already exists');
    }

    // 3. Check for spam keywords
    const spamKeywords = ['click here', 'buy now', 'free money', 'winner', 'congratulations'];
    const content = `${data.title} ${data.description}`.toLowerCase();
    const hasSpam = spamKeywords.some((keyword) => content.includes(keyword));

    if (hasSpam) {
      score += 50;
      reasons.push('Contains spam keywords');
    }

    // 4. Check user reputation
    const user = await this.userRepo.findOne({ where: { id: data.reporterDid } });
    if (user && user.reputationScore < 20) {
      score += 20;
      reasons.push('Low reputation user');
    }

    // 5. Check if title/description too short
    if (data.title.length < 10 || data.description.length < 20) {
      score += 15;
      reasons.push('Content too short');
    }

    return {
      score,
      reasons,
      blocked: score >= 70,
    };
  }

  /**
   * Detect bot activity
   */
  async detectBotActivity(data: {
    userId: string;
    actions: string[];
    timestamps: number[];
    deviceId: string;
  }): Promise<FraudScore> {
    const reasons: string[] = [];
    let score = 0;

    // 1. Check if actions are too regular (bot-like timing)
    if (data.timestamps.length >= 3) {
      const intervals = [];
      for (let i = 1; i < data.timestamps.length; i++) {
        intervals.push(data.timestamps[i] - data.timestamps[i - 1]);
      }

      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const variance = intervals.reduce((sum, interval) => sum + Math.pow(interval - avgInterval, 2), 0) / intervals.length;

      // If variance is very low, actions are too regular (bot-like)
      if (variance < 1000) {
        // Less than 1 second variance
        score += 40;
        reasons.push('Actions too regular (bot-like timing)');
      }
    }

    // 2. Check if too many actions in short time
    if (data.actions.length > 100) {
      score += 30;
      reasons.push('Too many actions');
    }

    // 3. Check if same action repeated
    const actionCounts = data.actions.reduce((acc, action) => {
      acc[action] = (acc[action] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const maxRepeats = Math.max(...Object.values(actionCounts));
    if (maxRepeats > 50) {
      score += 35;
      reasons.push('Same action repeated too many times');
    }

    return {
      score,
      reasons,
      blocked: score >= 70,
    };
  }

  /**
   * Check IP reputation
   */
  async checkIpReputation(ipAddress: string): Promise<FraudScore> {
    const reasons: string[] = [];
    let score = 0;

    // TODO: Integrate with IP reputation services (e.g., IPQualityScore, AbuseIPDB)
    // For now, basic checks

    // 1. Check if IP is from known VPN/proxy ranges
    const vpnRanges = ['10.', '172.16.', '192.168.']; // Private IPs (simplified)
    if (vpnRanges.some((range) => ipAddress.startsWith(range))) {
      score += 20;
      reasons.push('Private/VPN IP address');
    }

    // 2. Check if too many accounts from same IP
    // This would require tracking in database
    // Placeholder for now

    return {
      score,
      reasons,
      blocked: score >= 80,
    };
  }

  /**
   * Analyze user behavior pattern
   */
  async analyzeBehaviorPattern(userId: string): Promise<FraudScore> {
    const reasons: string[] = [];
    let score = 0;

    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      return { score: 100, reasons: ['User not found'], blocked: true };
    }

    // 1. Check account age
    const accountAge = Date.now() - user.createdAt.getTime();
    if (accountAge < 86400000) {
      // <24 hours
      score += 15;
      reasons.push('New account');
    }

    // 2. Check reputation
    if (user.reputationScore < 10) {
      score += 25;
      reasons.push('Very low reputation');
    }

    // 3. Check verification level
    if (user.verificationLevel === 'unverified') {
      score += 20;
      reasons.push('Unverified account');
    }

    // 4. Check activity ratio (issues vs confirmations)
    // TODO: Add issuesReported and issuesConfirmed to UserEntity
    // For now, skip this check
    // const issueCount = user.issuesReported || 0;
    // const confirmCount = user.issuesConfirmed || 0;
    // if (confirmCount > issueCount * 10 && issueCount < 3) {
    //   score += 30;
    //   reasons.push('Suspicious activity ratio');
    // }

    return {
      score,
      reasons,
      blocked: score >= 70,
    };
  }
}
