import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../entities/user.entity';

@Injectable()
export class ReputationService {
  constructor(
    @InjectRepository(UserEntity) private userRepo: Repository<UserEntity>,
  ) {}

  async calculateReputation(userId: string): Promise<number> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) return 0;

    let score = 0;

    // Issues reported (1 point each, max 20)
    score += Math.min(user.issuesReported, 20);

    // Issues resolved (5 points each, max 50)
    score += Math.min(user.issuesResolved * 5, 50);

    // Confirms given (0.5 points each, max 15)
    score += Math.min(user.confirmsGiven * 0.5, 15);

    // Volunteer hours (2 points per hour, max 20)
    score += Math.min(user.volunteerHours * 2, 20);

    // Verification level bonus
    if (user.verificationLevel === 'phone_verified') score += 5;
    if (user.verificationLevel === 'id_verified') score += 10;
    if (user.verificationLevel === 'org_verified') score += 15;
    if (user.verificationLevel === 'authority_verified') score += 20;

    // Account age bonus (1 point per month, max 10)
    const accountAgeMonths = Math.floor(
      (Date.now() - user.createdAt.getTime()) / (30 * 24 * 60 * 60 * 1000),
    );
    score += Math.min(accountAgeMonths, 10);

    // Activity decay (reduce score if inactive)
    if (user.lastSeenAt) {
      const daysSinceActive = Math.floor(
        (Date.now() - user.lastSeenAt.getTime()) / (24 * 60 * 60 * 1000),
      );
      if (daysSinceActive > 30) {
        score *= 0.9; // 10% penalty after 30 days
      }
      if (daysSinceActive > 90) {
        score *= 0.8; // Additional 20% penalty after 90 days
      }
    }

    return Math.min(Math.round(score), 100);
  }

  async updateReputation(userId: string): Promise<void> {
    const score = await this.calculateReputation(userId);
    const level = this.getReputationLevel(score);

    await this.userRepo.update(userId, {
      reputationScore: score,
      reputationLevel: level,
    });
  }

  private getReputationLevel(score: number): string {
    if (score >= 80) return 'authority';
    if (score >= 60) return 'leader';
    if (score >= 30) return 'trusted';
    return 'new';
  }

  async awardBadge(userId: string, badge: string): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) return;

    if (!user.badges.includes(badge)) {
      user.badges.push(badge);
      await this.userRepo.save(user);
    }
  }

  async checkAndAwardBadges(userId: string): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) return;

    // Verification badges
    if (user.verificationLevel === 'phone_verified') {
      await this.awardBadge(userId, 'phone_verified');
    }
    if (user.verificationLevel === 'id_verified') {
      await this.awardBadge(userId, 'id_verified');
    }
    if (user.verificationLevel === 'org_verified') {
      await this.awardBadge(userId, 'org_verified');
    }

    // Activity badges
    if (user.issuesReported >= 10) {
      await this.awardBadge(userId, 'reporter_10');
    }
    if (user.issuesReported >= 50) {
      await this.awardBadge(userId, 'reporter_50');
    }
    if (user.issuesReported >= 100) {
      await this.awardBadge(userId, 'reporter_100');
    }

    if (user.issuesResolved >= 10) {
      await this.awardBadge(userId, 'resolver_10');
    }
    if (user.issuesResolved >= 50) {
      await this.awardBadge(userId, 'resolver_50');
    }

    if (user.confirmsGiven >= 50) {
      await this.awardBadge(userId, 'validator_50');
    }
    if (user.confirmsGiven >= 100) {
      await this.awardBadge(userId, 'validator_100');
    }

    if (user.volunteerHours >= 10) {
      await this.awardBadge(userId, 'volunteer_10h');
    }
    if (user.volunteerHours >= 50) {
      await this.awardBadge(userId, 'volunteer_50h');
    }
    if (user.volunteerHours >= 100) {
      await this.awardBadge(userId, 'volunteer_100h');
    }

    // Reputation badges
    if (user.reputationScore >= 50) {
      await this.awardBadge(userId, 'trusted_member');
    }
    if (user.reputationScore >= 75) {
      await this.awardBadge(userId, 'community_leader');
    }
    if (user.reputationScore >= 90) {
      await this.awardBadge(userId, 'top_contributor');
    }
  }
}
