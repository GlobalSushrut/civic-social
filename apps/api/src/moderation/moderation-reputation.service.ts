import { Injectable } from '@nestjs/common';
import { ReputationKernelService } from '../reputation-kernel/reputation-kernel.service';

/**
 * Service to integrate moderation actions with the reputation kernel
 */
@Injectable()
export class ModerationReputationService {
  constructor(private readonly reputationKernelService: ReputationKernelService) {}

  /**
   * Record moderation decision for admin reputation
   */
  async recordModerationDecision(
    moderatorId: string,
    targetType: 'issue' | 'discussion' | 'user',
    targetId: string,
    decision: 'approve' | 'remove' | 'ban' | 'warn',
    reason: string,
  ): Promise<void> {
    await this.reputationKernelService.recordEvent(
      'admin',
      moderatorId,
      'decision_made',
      {
        targetType,
        targetId,
        decision,
        reason,
        timestamp: new Date(),
      },
    );
  }

  /**
   * Record decision confirmation (later verified as correct)
   */
  async recordDecisionConfirmed(
    moderatorId: string,
    targetType: 'issue' | 'discussion' | 'user',
    targetId: string,
    decision: 'approve' | 'remove' | 'ban' | 'warn',
  ): Promise<void> {
    await this.reputationKernelService.recordEvent(
      'admin',
      moderatorId,
      'decision_confirmed',
      {
        targetType,
        targetId,
        decision,
        timestamp: new Date(),
      },
    );
  }

  /**
   * Record decision overturned (later found incorrect)
   */
  async recordDecisionOverturned(
    moderatorId: string,
    targetType: 'issue' | 'discussion' | 'user',
    targetId: string,
    decision: 'approve' | 'remove' | 'ban' | 'warn',
    overturnReason: string,
  ): Promise<void> {
    await this.reputationKernelService.recordEvent(
      'admin',
      moderatorId,
      'decision_overturned',
      {
        targetType,
        targetId,
        decision,
        overturnReason,
        timestamp: new Date(),
      },
    );
  }

  /**
   * Record dispute creation
   */
  async recordDisputeCreated(
    moderatorId: string,
    targetType: 'issue' | 'discussion' | 'user',
    targetId: string,
    disputeReason: string,
  ): Promise<void> {
    await this.reputationKernelService.recordEvent(
      'admin',
      moderatorId,
      'dispute_created',
      {
        targetType,
        targetId,
        disputeReason,
        timestamp: new Date(),
      },
    );
  }

  /**
   * Record dispute outcome
   */
  async recordDisputeOutcome(
    moderatorId: string,
    targetType: 'issue' | 'discussion' | 'user',
    targetId: string,
    outcome: 'upheld' | 'overturned',
    reason: string,
  ): Promise<void> {
    await this.reputationKernelService.recordEvent(
      'admin',
      moderatorId,
      `dispute_${outcome}`,
      {
        targetType,
        targetId,
        reason,
        timestamp: new Date(),
      },
    );
  }

  /**
   * Record response time
   */
  async recordResponseTime(
    moderatorId: string,
    targetType: 'issue' | 'discussion' | 'user',
    targetId: string,
    responseTimeMs: number,
  ): Promise<void> {
    await this.reputationKernelService.recordEvent(
      'admin',
      moderatorId,
      'response_time_recorded',
      {
        targetType,
        targetId,
        responseTimeMs,
        timestamp: new Date(),
      },
    );
  }

  /**
   * Record evidence submission
   */
  async recordEvidenceSubmission(
    moderatorId: string,
    targetType: 'issue' | 'discussion' | 'user',
    targetId: string,
    hasPhoto: boolean,
    hasLocation: boolean,
    hasContext: boolean,
    mlScore?: number,
  ): Promise<void> {
    await this.reputationKernelService.recordEvent(
      'admin',
      moderatorId,
      'evidence_submitted',
      {
        targetType,
        targetId,
        hasPhoto,
        hasLocation,
        hasContext,
        mlScore,
        timestamp: new Date(),
      },
    );
  }

  /**
   * Record abuse flag against admin
   */
  async recordAbuseFlag(
    moderatorId: string,
    flagType: string,
    severity: number,
    details: string,
  ): Promise<void> {
    await this.reputationKernelService.recordEvent(
      'admin',
      moderatorId,
      'abuse_flag',
      {
        type: flagType,
        severity,
        details,
        timestamp: new Date(),
      },
    );
  }

  /**
   * Record group post creation
   */
  async recordGroupPostCreated(
    groupId: string,
    postId: string,
    authorId: string,
  ): Promise<void> {
    await this.reputationKernelService.recordEvent(
      'group',
      groupId,
      'post_created',
      {
        postId,
        authorId,
        timestamp: new Date(),
      },
    );
  }

  /**
   * Record group post confirmation
   */
  async recordGroupPostConfirmed(
    groupId: string,
    postId: string,
    confirmerId: string,
  ): Promise<void> {
    await this.reputationKernelService.recordEvent(
      'group',
      groupId,
      'post_confirmed',
      {
        postId,
        confirmerId,
        timestamp: new Date(),
      },
    );
  }

  /**
   * Record group dispute
   */
  async recordGroupDispute(
    groupId: string,
    targetId: string,
    targetType: 'post' | 'comment' | 'user',
    reporterId: string,
    reason: string,
  ): Promise<void> {
    await this.reputationKernelService.recordEvent(
      'group',
      groupId,
      'dispute_created',
      {
        targetId,
        targetType,
        reporterId,
        reason,
        timestamp: new Date(),
      },
    );
  }

  /**
   * Record user violation
   */
  async recordUserViolation(
    groupId: string,
    userId: string,
    violationType: string,
    severity: number,
  ): Promise<void> {
    await this.reputationKernelService.recordEvent(
      'group',
      groupId,
      'violation_recorded',
      {
        userId,
        violationType,
        severity,
        timestamp: new Date(),
      },
    );
  }

  /**
   * Record moderation action for diversity tracking
   */
  async recordModerationAction(
    groupId: string,
    moderatorId: string,
    actionType: string,
  ): Promise<void> {
    await this.reputationKernelService.recordEvent(
      'group',
      groupId,
      'moderation_action',
      {
        moderatorId,
        actionType,
        timestamp: new Date(),
      },
    );
  }

  /**
   * Record membership change
   */
  async recordMembershipChange(
    groupId: string,
    userId: string,
    joined: boolean,
  ): Promise<void> {
    await this.reputationKernelService.recordEvent(
      'group',
      groupId,
      'membership_change',
      {
        userId,
        joined,
        timestamp: new Date(),
      },
    );
  }

  /**
   * Record user activity
   */
  async recordUserActivity(
    groupId: string,
    userId: string,
    activityType: string,
  ): Promise<void> {
    await this.reputationKernelService.recordEvent(
      'group',
      groupId,
      'user_active',
      {
        userId,
        activityType,
        timestamp: new Date(),
      },
    );
  }
}
