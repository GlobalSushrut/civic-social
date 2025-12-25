import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StarService {
  constructor(private prisma: PrismaService) {}

  async getVerificationQueue() {
    const queue = await this.prisma.$queryRaw`
      SELECT 
        pd.*,
        p.display_name as author_name,
        se.reason as escalation_reason,
        se.escalated_at,
        hr.decision as hansha_decision
      FROM post_draft pd
      LEFT JOIN surva_escalation se ON pd.id = se.post_id
      LEFT JOIN profile p ON pd.user_id = p.id
      LEFT JOIN hansha_review hr ON pd.id = hr.post_id
      WHERE pd.status = 'star_review'
        OR (pd.destination = 'verified' AND pd.status = 'surva_approved')
      ORDER BY se.escalated_at ASC
    `;

    return queue;
  }

  async publishToVerifiedFeed(postId: string, signature: string) {
    // Get post details
    const post = await this.prisma.$queryRaw`
      SELECT * FROM post_draft WHERE id = ${postId}
    `;

    if (!post || post.length === 0) {
      throw new Error('Post not found');
    }

    const postData = post[0];

    // Create Dristi post (verified feed)
    const dristiPost = await this.prisma.dristi_post.create({
      data: {
        verified_entity_id: postData.user_id,
        content: postData.content,
        content_hash: this.generateHash(postData.content),
        post_type: 'official_announcement',
        signature,
        published_at: new Date(),
      },
    });

    // Create star verification record
    await this.prisma.$executeRaw`
      INSERT INTO star_verification (post_id, authority_id, signature, public_key, verified_at)
      VALUES (${postId}, 'star_authority', ${signature}, 'public_key_placeholder', NOW())
    `;

    // Update post status
    await this.prisma.$executeRaw`
      UPDATE post_draft
      SET status = 'star_verified'
      WHERE id = ${postId}
    `;

    // Log workflow
    await this.logWorkflow(postId, 'star_review', 'star_verified', 'star');

    return {
      success: true,
      message: 'Post published to Verified Feed',
      dristiPost,
    };
  }

  async getStarInbox() {
    const inbox = await this.prisma.$queryRaw`
      SELECT 
        pd.*,
        p.display_name as author_name,
        COUNT(ec.id) FILTER (WHERE ec.value = true) as confirmations
      FROM post_draft pd
      JOIN profile p ON pd.user_id = p.id
      LEFT JOIN eo_confirmation ec ON pd.id::text = ec.eo_id::text
      WHERE pd.status IN ('star_review', 'surva_approved')
        AND pd.destination = 'verified'
      GROUP BY pd.id, p.display_name
      ORDER BY pd.created_at DESC
    `;

    return inbox;
  }

  async getStarStats() {
    const stats = await this.prisma.$queryRaw`
      SELECT 
        COUNT(*) FILTER (WHERE status = 'star_review') as pending,
        COUNT(*) FILTER (WHERE status = 'star_verified') as verified,
        COUNT(*) FILTER (WHERE status = 'star_rejected') as rejected,
        AVG(EXTRACT(EPOCH FROM (verified_at - created_at))) as avg_verification_time
      FROM post_draft pd
      LEFT JOIN star_verification sv ON pd.id = sv.post_id
      WHERE pd.destination = 'verified'
        OR pd.status LIKE 'star%'
    `;

    return stats[0];
  }

  async rejectVerification(postId: string, reason: string) {
    await this.prisma.$executeRaw`
      UPDATE post_draft
      SET status = 'star_rejected'
      WHERE id = ${postId}
    `;

    // Log rejection
    await this.prisma.$executeRaw`
      INSERT INTO star_verification (post_id, authority_id, signature, public_key, verified_at, notes)
      VALUES (${postId}, 'star_authority', 'REJECTED', '', NOW(), ${reason})
    `;

    await this.logWorkflow(postId, 'star_review', 'star_rejected', 'star');

    return {
      success: true,
      message: 'Verification rejected',
    };
  }

  private generateHash(content: string): string {
    // TODO: Implement proper cryptographic hash
    return `hash_${Date.now()}`;
  }

  private async logWorkflow(postId: string, fromStatus: string, toStatus: string, actorId: string) {
    await this.prisma.$executeRaw`
      INSERT INTO post_workflow_log (post_id, from_status, to_status, actor_id, actor_role, created_at)
      VALUES (${postId}, ${fromStatus}, ${toStatus}, ${actorId}, 'star', NOW())
    `;
  }
}
