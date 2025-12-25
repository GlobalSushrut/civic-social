import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ApprovalQueueService {
  constructor(private prisma: PrismaService) {}

  async getPendingPosts(groupId: string, page: number = 1, limit: number = 10) {
    const offset = (page - 1) * limit;

    const posts = await this.prisma.$queryRaw`
      SELECT 
        pd.*,
        p.display_name as author_name,
        COUNT(ec.id) FILTER (WHERE ec.value = true) as confirmations,
        COUNT(ec.id) FILTER (WHERE ec.value = false) as disputes
      FROM post_draft pd
      LEFT JOIN profile p ON pd.user_id = p.id
      LEFT JOIN eo_confirmation ec ON pd.id::text = ec.eo_id::text
      WHERE pd.status = 'pending_surva'
        AND pd.location_bucket IN (
          SELECT jurisdiction FROM surva_cell WHERE id = ${groupId}
        )
      GROUP BY pd.id, p.display_name
      ORDER BY pd.created_at DESC
      LIMIT ${limit}
      OFFSET ${offset}
    `;

    const total = await this.prisma.$queryRaw`
      SELECT COUNT(*) as count
      FROM post_draft
      WHERE status = 'pending_surva'
        AND location_bucket IN (
          SELECT jurisdiction FROM surva_cell WHERE id = ${groupId}
        )
    `;

    return {
      posts,
      pagination: {
        page,
        limit,
        total: total[0]?.count || 0,
        totalPages: Math.ceil((total[0]?.count || 0) / limit),
      },
    };
  }

  async assignReviewer(postId: string, reviewerId: string) {
    await this.prisma.$executeRaw`
      UPDATE surva_review_queue
      SET assigned_to = ${reviewerId}
      WHERE post_id = ${postId}
    `;

    return {
      success: true,
      message: 'Reviewer assigned',
    };
  }

  async getQueueStats(groupId: string) {
    const stats = await this.prisma.$queryRaw`
      SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE assigned_to IS NULL) as unassigned,
        COUNT(*) FILTER (WHERE assigned_to IS NOT NULL) as assigned,
        AVG(EXTRACT(EPOCH FROM (NOW() - created_at))) as avg_wait_time
      FROM surva_review_queue
      WHERE group_id = ${groupId}
        AND status = 'pending'
    `;

    return stats[0];
  }
}
