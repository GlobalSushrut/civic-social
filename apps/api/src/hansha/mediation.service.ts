import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MediationService {
  constructor(private prisma: PrismaService) {}

  async mediate(postId: string, decision: string, notes: string) {
    // Create mediation record
    const review = await this.prisma.$executeRaw`
      INSERT INTO hansha_review (post_id, reviewer_id, status, decision, notes, reviewed_at)
      VALUES (${postId}, 'hansha', 'completed', ${decision}, ${notes}, NOW())
      RETURNING *
    `;

    // Update post based on decision
    if (decision === 'approve') {
      await this.prisma.$executeRaw`
        UPDATE post_draft
        SET status = 'mediated_approved'
        WHERE id = ${postId}
      `;
    } else if (decision === 'reject') {
      await this.prisma.$executeRaw`
        UPDATE post_draft
        SET status = 'mediated_rejected'
        WHERE id = ${postId}
      `;
    } else if (decision === 'escalate') {
      await this.prisma.$executeRaw`
        UPDATE post_draft
        SET status = 'star_review'
        WHERE id = ${postId}
      `;
    }

    return {
      success: true,
      message: `Post ${decision}d by Hansha`,
      review,
    };
  }

  async createMediation(disputeId: string, parties: string[]) {
    const mediation = await this.prisma.$executeRaw`
      INSERT INTO hansha_mediation (dispute_id, mediator_id, parties, status, created_at)
      VALUES (${disputeId}, 'hansha', ARRAY[${parties.join(',')}]::uuid[], 'ongoing', NOW())
      RETURNING *
    `;

    return {
      success: true,
      mediation,
    };
  }

  async getMediationHistory(postId: string) {
    const history = await this.prisma.$queryRaw`
      SELECT 
        hr.*,
        p.display_name as reviewer_name
      FROM hansha_review hr
      LEFT JOIN profile p ON hr.reviewer_id::uuid = p.id
      WHERE hr.post_id = ${postId}
      ORDER BY hr.reviewed_at DESC
    `;

    return history;
  }
}
