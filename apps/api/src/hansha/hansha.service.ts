import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HanshaService {
  constructor(private prisma: PrismaService) {}

  async getReviewQueue() {
    const queue = await this.prisma.$queryRaw`
      SELECT 
        pd.*,
        p.display_name as author_name,
        se.reason as escalation_reason,
        se.escalated_at
      FROM post_draft pd
      JOIN surva_escalation se ON pd.id = se.post_id
      JOIN profile p ON pd.user_id = p.id
      WHERE pd.status = 'hansha_review'
        AND se.to_tier = 'hansha'
      ORDER BY se.escalated_at ASC
    `;

    return queue;
  }

  async escalateToStar(postId: string, reason: string) {
    // Create escalation record
    await this.prisma.$executeRaw`
      INSERT INTO surva_escalation (post_id, from_group_id, to_tier, escalated_by, reason, escalated_at)
      VALUES (${postId}, NULL, 'star', 'hansha', ${reason}, NOW())
    `;

    // Update post status
    await this.prisma.$executeRaw`
      UPDATE post_draft
      SET status = 'star_review'
      WHERE id = ${postId}
    `;

    // Log workflow
    await this.logWorkflow(postId, 'hansha_review', 'star_review', 'hansha');

    return {
      success: true,
      message: 'Post escalated to Star Authority',
    };
  }

  async getHanshaStats() {
    const stats = await this.prisma.$queryRaw`
      SELECT 
        COUNT(*) FILTER (WHERE status = 'hansha_review') as pending,
        COUNT(*) FILTER (WHERE status = 'mediated') as mediated,
        COUNT(*) FILTER (WHERE status = 'star_review') as escalated_to_star,
        AVG(EXTRACT(EPOCH FROM (resolved_at - escalated_at))) as avg_resolution_time
      FROM post_draft pd
      LEFT JOIN surva_escalation se ON pd.id = se.post_id
      LEFT JOIN hansha_review hr ON pd.id = hr.post_id
      WHERE se.to_tier = 'hansha'
    `;

    return stats[0];
  }

  private async logWorkflow(postId: string, fromStatus: string, toStatus: string, actorId: string) {
    await this.prisma.$executeRaw`
      INSERT INTO post_workflow_log (post_id, from_status, to_status, actor_id, actor_role, created_at)
      VALUES (${postId}, ${fromStatus}, ${toStatus}, ${actorId}, 'hansha', NOW())
    `;
  }
}
