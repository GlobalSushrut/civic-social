import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

/**
 * Group Dispute Management System
 * 
 * Handles disputes within groups:
 * - Member conflicts
 * - Content disputes
 * - Role disputes
 * - Moderation appeals
 * - Inter-group disputes
 * 
 * Escalation Path:
 * Group Admin → Group Vote → Hansha Mediation → Platform Admin
 */

@Injectable()
export class DisputeManagementService {
  constructor(private prisma: PrismaService) {}

  async createDispute(dto: {
    groupId: string;
    reporterId: string;
    disputeType: 'member_conflict' | 'content_dispute' | 'role_dispute' | 'moderation_appeal' | 'inter_group';
    targetId: string; // User ID, Post ID, or Group ID
    description: string;
    evidence?: string[];
  }) {
    // Create dispute record
    const dispute = await this.prisma.$executeRaw`
      INSERT INTO group_dispute (
        group_id,
        reporter_id,
        dispute_type,
        target_id,
        description,
        evidence,
        status,
        created_at
      ) VALUES (
        ${dto.groupId},
        ${dto.reporterId},
        ${dto.disputeType},
        ${dto.targetId},
        ${dto.description},
        ARRAY[${dto.evidence?.join(',') || ''}]::text[],
        'pending_admin',
        NOW()
      )
      RETURNING *
    `;

    // Notify group admins
    await this.notifyGroupAdmins(dto.groupId, dispute[0].id);

    return {
      success: true,
      message: 'Dispute created. Group admins will review.',
      disputeId: dispute[0].id,
    };
  }

  async reviewByGroupAdmin(dto: {
    disputeId: string;
    adminId: string;
    decision: 'resolve' | 'escalate_vote' | 'escalate_hansha';
    resolution?: string;
    notes?: string;
  }) {
    // Verify admin permission
    const dispute = await this.prisma.$queryRaw`
      SELECT gd.*, scm.role
      FROM group_dispute gd
      JOIN surva_cell_member scm ON gd.group_id = scm.surva_cell_id
      WHERE gd.id = ${dto.disputeId}
        AND scm.profile_id = ${dto.adminId}
        AND scm.role IN ('admin', 'moderator')
    `;

    if (!dispute || dispute.length === 0) {
      throw new Error('Unauthorized or dispute not found');
    }

    if (dto.decision === 'resolve') {
      // Admin resolves directly
      await this.prisma.$executeRaw`
        UPDATE group_dispute
        SET status = 'resolved',
            resolution = ${dto.resolution},
            resolved_by = ${dto.adminId},
            resolved_at = NOW(),
            admin_notes = ${dto.notes || ''}
        WHERE id = ${dto.disputeId}
      `;

      return {
        success: true,
        message: 'Dispute resolved by admin',
      };
    } else if (dto.decision === 'escalate_vote') {
      // Escalate to group vote
      await this.prisma.$executeRaw`
        UPDATE group_dispute
        SET status = 'group_vote',
            admin_notes = ${dto.notes || 'Escalated to group vote'}
        WHERE id = ${dto.disputeId}
      `;

      await this.initiateGroupVote(dto.disputeId);

      return {
        success: true,
        message: 'Dispute escalated to group vote',
      };
    } else {
      // Escalate to Hansha
      await this.prisma.$executeRaw`
        UPDATE group_dispute
        SET status = 'hansha_mediation',
            admin_notes = ${dto.notes || 'Escalated to Hansha mediation'}
        WHERE id = ${dto.disputeId}
      `;

      await this.escalateToHansha(dto.disputeId);

      return {
        success: true,
        message: 'Dispute escalated to Hansha mediation',
      };
    }
  }

  async voteOnDispute(dto: {
    disputeId: string;
    voterId: string;
    vote: 'support_reporter' | 'support_target' | 'neutral';
    comment?: string;
  }) {
    // Verify voter is group member
    const membership = await this.prisma.$queryRaw`
      SELECT scm.*
      FROM group_dispute gd
      JOIN surva_cell_member scm ON gd.group_id = scm.surva_cell_id
      WHERE gd.id = ${dto.disputeId}
        AND scm.profile_id = ${dto.voterId}
    `;

    if (!membership || membership.length === 0) {
      throw new Error('Only group members can vote');
    }

    // Record vote
    await this.prisma.$executeRaw`
      INSERT INTO group_dispute_vote (
        dispute_id,
        voter_id,
        vote,
        comment,
        voted_at
      ) VALUES (
        ${dto.disputeId},
        ${dto.voterId},
        ${dto.vote},
        ${dto.comment || ''},
        NOW()
      )
      ON CONFLICT (dispute_id, voter_id) DO UPDATE
      SET vote = ${dto.vote}, comment = ${dto.comment || ''}
    `;

    // Check if voting threshold reached
    await this.checkVotingThreshold(dto.disputeId);

    return {
      success: true,
      message: 'Vote recorded',
    };
  }

  async getGroupDisputes(groupId: string, status?: string) {
    const query = status
      ? `SELECT gd.*, p1.display_name as reporter_name, p2.display_name as target_name
         FROM group_dispute gd
         LEFT JOIN profile p1 ON gd.reporter_id = p1.id
         LEFT JOIN profile p2 ON gd.target_id::uuid = p2.id
         WHERE gd.group_id = ${groupId} AND gd.status = ${status}
         ORDER BY gd.created_at DESC`
      : `SELECT gd.*, p1.display_name as reporter_name, p2.display_name as target_name
         FROM group_dispute gd
         LEFT JOIN profile p1 ON gd.reporter_id = p1.id
         LEFT JOIN profile p2 ON gd.target_id::uuid = p2.id
         WHERE gd.group_id = ${groupId}
         ORDER BY gd.created_at DESC`;

    const disputes = await this.prisma.$queryRaw([query]);
    return disputes;
  }

  async getDisputeDetails(disputeId: string) {
    const dispute = await this.prisma.$queryRaw`
      SELECT 
        gd.*,
        p1.display_name as reporter_name,
        p2.display_name as target_name,
        COUNT(gdv.id) as total_votes,
        COUNT(gdv.id) FILTER (WHERE gdv.vote = 'support_reporter') as votes_for_reporter,
        COUNT(gdv.id) FILTER (WHERE gdv.vote = 'support_target') as votes_for_target,
        COUNT(gdv.id) FILTER (WHERE gdv.vote = 'neutral') as neutral_votes
      FROM group_dispute gd
      LEFT JOIN profile p1 ON gd.reporter_id = p1.id
      LEFT JOIN profile p2 ON gd.target_id::uuid = p2.id
      LEFT JOIN group_dispute_vote gdv ON gd.id = gdv.dispute_id
      WHERE gd.id = ${disputeId}
      GROUP BY gd.id, p1.display_name, p2.display_name
    `;

    return dispute[0];
  }

  private async initiateGroupVote(disputeId: string) {
    // Set voting deadline (7 days)
    await this.prisma.$executeRaw`
      UPDATE group_dispute
      SET voting_deadline = NOW() + INTERVAL '7 days'
      WHERE id = ${disputeId}
    `;

    // Notify all group members
    // TODO: Implement notification
  }

  private async checkVotingThreshold(disputeId: string) {
    const result = await this.prisma.$queryRaw`
      SELECT 
        gd.group_id,
        COUNT(scm.id) as total_members,
        COUNT(gdv.id) as total_votes,
        COUNT(gdv.id) FILTER (WHERE gdv.vote = 'support_reporter') as votes_for_reporter,
        COUNT(gdv.id) FILTER (WHERE gdv.vote = 'support_target') as votes_for_target
      FROM group_dispute gd
      JOIN surva_cell_member scm ON gd.group_id = scm.surva_cell_id
      LEFT JOIN group_dispute_vote gdv ON gd.id = gdv.dispute_id
      WHERE gd.id = ${disputeId}
      GROUP BY gd.group_id
    `;

    const data = result[0];
    const participationRate = (data.total_votes / data.total_members) * 100;

    // If 50%+ members voted, resolve
    if (participationRate >= 50) {
      const decision = data.votes_for_reporter > data.votes_for_target
        ? 'reporter_wins'
        : 'target_wins';

      await this.prisma.$executeRaw`
        UPDATE group_dispute
        SET status = 'resolved',
            resolution = ${decision},
            resolved_at = NOW()
        WHERE id = ${disputeId}
      `;
    }
  }

  private async escalateToHansha(disputeId: string) {
    // Create Hansha mediation record
    await this.prisma.$executeRaw`
      INSERT INTO hansha_mediation (
        dispute_id,
        mediator_id,
        status,
        created_at
      ) VALUES (
        ${disputeId},
        NULL,
        'pending_assignment',
        NOW()
      )
    `;

    // Notify Hansha validators
    // TODO: Implement notification
  }

  private async notifyGroupAdmins(groupId: string, disputeId: string) {
    // TODO: Implement notification to group admins
  }
}
