import { Injectable } from '@nestjs/common';
import { ModerationReputationService } from './moderation-reputation.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IssueEntity } from '../entities/issue.entity';
import { DiscussionEntity } from '../entities/discussion.entity';
import { UserEntity } from '../entities/user.entity';

export interface ModerationAction {
  id: string;
  type: 'flag' | 'remove' | 'ban' | 'warn';
  targetType: 'issue' | 'discussion' | 'user';
  targetId: string;
  reason: string;
  moderatorId: string;
  createdAt: Date;
}

export interface ModerationQueue {
  flagged: any[];
  autoModerated: any[];
  reported: any[];
}

@Injectable()
export class ModerationService {
  // Spam keywords
  private readonly spamKeywords = [
    'click here',
    'buy now',
    'free money',
    'winner',
    'congratulations',
    'limited time',
    'act now',
    'call now',
    'viagra',
    'casino',
  ];

  // Abusive keywords
  private readonly abusiveKeywords = [
    // Add language-specific abusive words
    // This should be maintained in a database
  ];

  constructor(
    @InjectRepository(IssueEntity) private issueRepo: Repository<IssueEntity>,
    @InjectRepository(DiscussionEntity) private discussionRepo: Repository<DiscussionEntity>,
    @InjectRepository(UserEntity) private userRepo: Repository<UserEntity>,
    private readonly moderationReputationService: ModerationReputationService,
  ) {}

  /**
   * Auto-moderate content (spam, abuse detection)
   */
  async autoModerate(content: string, type: 'issue' | 'discussion'): Promise<{
    approved: boolean;
    reason?: string;
    confidence: number;
  }> {
    let score = 0;
    const reasons: string[] = [];

    // Check for spam keywords
    const lowerContent = content.toLowerCase();
    const spamCount = this.spamKeywords.filter((keyword) => lowerContent.includes(keyword)).length;

    if (spamCount > 0) {
      score += spamCount * 20;
      reasons.push(`Contains ${spamCount} spam keyword(s)`);
    }

    // Check for abusive language
    const abuseCount = this.abusiveKeywords.filter((keyword) => lowerContent.includes(keyword)).length;

    if (abuseCount > 0) {
      score += abuseCount * 30;
      reasons.push(`Contains ${abuseCount} abusive word(s)`);
    }

    // Check for excessive caps
    const capsRatio = (content.match(/[A-Z]/g) || []).length / content.length;
    if (capsRatio > 0.5 && content.length > 20) {
      score += 15;
      reasons.push('Excessive capitalization');
    }

    // Check for excessive punctuation
    const punctRatio = (content.match(/[!?]/g) || []).length / content.length;
    if (punctRatio > 0.2) {
      score += 10;
      reasons.push('Excessive punctuation');
    }

    // Check for repeated characters
    if (/(.)\1{4,}/.test(content)) {
      score += 15;
      reasons.push('Repeated characters');
    }

    // Check for URLs (potential spam)
    const urlCount = (content.match(/https?:\/\//g) || []).length;
    if (urlCount > 2) {
      score += urlCount * 10;
      reasons.push(`Contains ${urlCount} URLs`);
    }

    const approved = score < 50; // Threshold for auto-approval
    const confidence = Math.min(score, 100);

    return {
      approved,
      reason: reasons.join(', '),
      confidence,
    };
  }

  /**
   * Get moderation queue
   */
  async getModerationQueue(groupId?: string): Promise<ModerationQueue> {
    // Get flagged content
    const flaggedDiscussions = await this.discussionRepo.find({
      where: { isFlagged: true },
      order: { createdAt: 'DESC' },
      take: 50,
    });

    // Get auto-moderated content (pending review)
    // TODO: Add auto-moderated flag to entities

    // Get reported content
    // TODO: Add reports entity

    return {
      flagged: flaggedDiscussions,
      autoModerated: [],
      reported: [],
    };
  }

  /**
   * Flag content for review
   */
  async flagContent(
    targetType: 'issue' | 'discussion',
    targetId: string,
    reason: string,
    reporterId: string,
    groupId?: string,
  ) {
    if (targetType === 'discussion') {
      await this.discussionRepo.update(targetId, {
        isFlagged: true,
        flagReason: reason,
      });
    }
    // TODO: Add flagging for issues

    // TODO: Create report record
    // TODO: Notify moderators

    // Record dispute for group reputation if groupId is provided
    if (groupId) {
      await this.moderationReputationService.recordGroupDispute(
        groupId,
        targetId,
        targetType === 'issue' ? 'post' : 'comment',
        reporterId,
        reason,
      );
    }

    return { ok: true };
  }

  /**
   * Remove content
   */
  async removeContent(
    targetType: 'issue' | 'discussion',
    targetId: string,
    moderatorId: string,
    reason: string,
  ) {
    if (targetType === 'discussion') {
      await this.discussionRepo.update(targetId, {
        isDeleted: true,
        deletedBy: moderatorId,
        deletedReason: reason,
      });
    } else if (targetType === 'issue') {
      // Soft delete issue
      // TODO: Add isDeleted field to IssueEntity
    }

    // Record moderation decision for reputation kernel
    await this.moderationReputationService.recordModerationDecision(
      moderatorId,
      targetType,
      targetId,
      'remove',
      reason,
    );

    // Record response time
    const discussion = await this.discussionRepo.findOne({ where: { id: targetId } });
    if (discussion) {
      const responseTimeMs = Date.now() - discussion.createdAt.getTime();
      await this.moderationReputationService.recordResponseTime(
        moderatorId,
        targetType,
        targetId,
        responseTimeMs,
      );
    }

    // TODO: Notify content creator

    return { ok: true };
  }

  /**
   * Ban user
   */
  async banUser(
    userId: string,
    moderatorId: string,
    reason: string,
    duration?: number, // milliseconds, undefined = permanent
  ) {
    const banUntil = duration ? new Date(Date.now() + duration) : null;

    // TODO: Add banned field to UserEntity
    // await this.userRepo.update(userId, {
    //   banned: true,
    //   bannedUntil: banUntil,
    //   bannedReason: reason,
    //   bannedBy: moderatorId,
    // });

    // Record moderation decision for reputation kernel
    await this.moderationReputationService.recordModerationDecision(
      moderatorId,
      'user',
      userId,
      'ban',
      reason,
    );

    // TODO: Revoke all active sessions
    // TODO: Notify user

    return { ok: true, banUntil };
  }

  /**
   * Unban user
   */
  async unbanUser(userId: string, moderatorId: string) {
    // TODO: Update user entity
    // await this.userRepo.update(userId, {
    //   banned: false,
    //   bannedUntil: null,
    //   bannedReason: null,
    // });

    // TODO: Notify user

    return { ok: true };
  }

  /**
   * Warn user
   */
  async warnUser(userId: string, moderatorId: string, reason: string) {
    // TODO: Create warning record
    // TODO: Notify user
    // TODO: Track warning count (3 warnings = temp ban)

    // Record moderation decision for reputation kernel
    await this.moderationReputationService.recordModerationDecision(
      moderatorId,
      'user',
      userId,
      'warn',
      reason,
    );

    return { ok: true };
  }

  /**
   * Approve flagged content
   */
  async approveContent(
    targetType: 'issue' | 'discussion',
    targetId: string,
    moderatorId: string,
  ) {
    if (targetType === 'discussion') {
      await this.discussionRepo.update(targetId, {
        isFlagged: false,
        flagReason: null,
      });
    }

    // Record moderation decision for reputation kernel
    await this.moderationReputationService.recordModerationDecision(
      moderatorId,
      targetType,
      targetId,
      'approve',
      'Content meets community standards',
    );

    // Record response time
    const discussion = await this.discussionRepo.findOne({ where: { id: targetId } });
    if (discussion) {
      const responseTimeMs = Date.now() - discussion.createdAt.getTime();
      await this.moderationReputationService.recordResponseTime(
        moderatorId,
        targetType,
        targetId,
        responseTimeMs,
      );
    }

    return { ok: true };
  }

  /**
   * Get moderation stats
   */
  async getModerationStats(groupId?: string) {
    const flaggedCount = await this.discussionRepo.count({
      where: { isFlagged: true },
    });

    const deletedCount = await this.discussionRepo.count({
      where: { isDeleted: true },
    });

    // TODO: Add more stats (banned users, warnings, etc.)

    return {
      flagged: flaggedCount,
      deleted: deletedCount,
      banned: 0,
      warnings: 0,
    };
  }

  /**
   * Get user moderation history
   */
  async getUserModerationHistory(userId: string) {
    // TODO: Query moderation actions for user
    return {
      warnings: [],
      bans: [],
      removedContent: [],
    };
  }

  /**
   * Check if user is banned
   */
  async isUserBanned(userId: string): Promise<boolean> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) return false;

    // TODO: Check banned field
    // if (user.banned) {
    //   if (user.bannedUntil && new Date() > user.bannedUntil) {
    //     // Ban expired, unban automatically
    //     await this.unbanUser(userId, 'system');
    //     return false;
    //   }
    //   return true;
    // }

    return false;
  }
}
