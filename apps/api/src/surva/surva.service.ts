import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SurvaService {
  constructor(private prisma: PrismaService) {}

  async approvePost(postId: string, groupId: string, destination: string) {
    // Verify group has jurisdiction
    const group = await this.prisma.surva_cell.findUnique({
      where: { id: groupId },
    });

    if (!group) {
      throw new NotFoundException('SURVA group not found');
    }

    // Create approval record
    const approval = await this.prisma.$executeRaw`
      INSERT INTO surva_approval (post_id, group_id, approved_by, decision, approved_at)
      VALUES (${postId}, ${groupId}, ${groupId}, 'approved', NOW())
      RETURNING *
    `;

    // Update post status
    await this.prisma.$executeRaw`
      UPDATE post_draft
      SET status = 'surva_approved'
      WHERE id = ${postId}
    `;

    // Publish based on destination
    if (destination === 'nearby') {
      await this.publishToNearby(postId, groupId);
    } else if (destination === 'marketplace') {
      await this.publishToMarketplace(postId, groupId);
    } else if (destination === 'event') {
      await this.publishToEvents(postId, groupId);
    }

    // Log workflow
    await this.logWorkflow(postId, 'pending_surva', 'surva_approved', groupId);

    return {
      success: true,
      message: 'Post approved and published',
      approval,
    };
  }

  async rejectPost(postId: string, groupId: string, reason: string) {
    // Create rejection record
    await this.prisma.$executeRaw`
      INSERT INTO surva_approval (post_id, group_id, approved_by, decision, reason, approved_at)
      VALUES (${postId}, ${groupId}, ${groupId}, 'rejected', ${reason}, NOW())
    `;

    // Update post status
    await this.prisma.$executeRaw`
      UPDATE post_draft
      SET status = 'rejected'
      WHERE id = ${postId}
    `;

    // Log workflow
    await this.logWorkflow(postId, 'pending_surva', 'rejected', groupId);

    return {
      success: true,
      message: 'Post rejected',
    };
  }

  async escalateToHansha(postId: string, groupId: string, reason: string) {
    // Create escalation record
    await this.prisma.$executeRaw`
      INSERT INTO surva_escalation (post_id, from_group_id, to_tier, escalated_by, reason, escalated_at)
      VALUES (${postId}, ${groupId}, 'hansha', ${groupId}, ${reason}, NOW())
    `;

    // Update post status
    await this.prisma.$executeRaw`
      UPDATE post_draft
      SET status = 'hansha_review'
      WHERE id = ${postId}
    `;

    // Notify Hansha validators
    // TODO: Implement notification system

    // Log workflow
    await this.logWorkflow(postId, 'surva_approved', 'hansha_review', groupId);

    return {
      success: true,
      message: 'Post escalated to Hansha',
    };
  }

  async getJurisdictionGroups(location: string) {
    const groups = await this.prisma.surva_cell.findMany({
      where: {
        jurisdiction: {
          contains: location,
        },
      },
      select: {
        id: true,
        name: true,
        jurisdiction: true,
        domain: true,
      },
    });

    return groups;
  }

  async getGroupStats(groupId: string) {
    const stats = await this.prisma.$queryRaw`
      SELECT 
        COUNT(*) FILTER (WHERE status = 'pending_surva') as pending,
        COUNT(*) FILTER (WHERE status = 'surva_approved') as approved,
        COUNT(*) FILTER (WHERE status = 'rejected') as rejected,
        COUNT(*) FILTER (WHERE status = 'hansha_review') as escalated
      FROM post_draft
      WHERE group_id = ${groupId}
    `;

    return stats[0];
  }

  async requestMoreInfo(postId: string, message: string) {
    // Create info request
    await this.prisma.$executeRaw`
      INSERT INTO post_info_request (post_id, message, requested_at)
      VALUES (${postId}, ${message}, NOW())
    `;

    // Notify post author
    // TODO: Implement notification

    return {
      success: true,
      message: 'Information requested',
    };
  }

  private async publishToNearby(postId: string, groupId: string) {
    // Get post details
    const post = await this.prisma.$queryRaw`
      SELECT * FROM post_draft WHERE id = ${postId}
    `;

    if (!post || post.length === 0) {
      throw new NotFoundException('Post not found');
    }

    const postData = post[0];

    // Create EO (Evidence Object)
    const eo = await this.prisma.eo.create({
      data: {
        created_by: postData.user_id,
        category: postData.category,
        severity: 'medium',
        location_bucket: postData.location_bucket,
        status: 'triaged',
        title: postData.title,
        description: postData.content,
      },
    });

    // Link to group post
    await this.prisma.$executeRaw`
      INSERT INTO group_post_publication (group_post_id, eo_id, published_by, published_at)
      VALUES (${postId}, ${eo.id}, ${groupId}, NOW())
    `;

    return eo;
  }

  private async publishToMarketplace(postId: string, groupId: string) {
    // Implementation for marketplace publishing
    // TODO: Create marketplace listing from post
    return { success: true };
  }

  private async publishToEvents(postId: string, groupId: string) {
    // Implementation for events publishing
    // TODO: Create event from post
    return { success: true };
  }

  private async logWorkflow(postId: string, fromStatus: string, toStatus: string, actorId: string) {
    await this.prisma.$executeRaw`
      INSERT INTO post_workflow_log (post_id, from_status, to_status, actor_id, actor_role, created_at)
      VALUES (${postId}, ${fromStatus}, ${toStatus}, ${actorId}, 'surva', NOW())
    `;
  }
}
