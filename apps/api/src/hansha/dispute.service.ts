import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DisputeService {
  constructor(private prisma: PrismaService) {}

  async getDisputeDetails(disputeId: string) {
    const dispute = await this.prisma.$queryRaw`
      SELECT 
        pd.*,
        hr.decision as hansha_decision,
        hr.notes as hansha_notes,
        hr.reviewed_at
      FROM post_draft pd
      LEFT JOIN hansha_review hr ON pd.id = hr.post_id
      WHERE pd.id = ${disputeId}
    `;

    return dispute[0];
  }

  async resolveDispute(disputeId: string, resolution: string) {
    // Update mediation record
    await this.prisma.$executeRaw`
      UPDATE hansha_mediation
      SET resolution = ${resolution},
          status = 'resolved',
          resolved_at = NOW()
      WHERE dispute_id = ${disputeId}
    `;

    // Update post status
    await this.prisma.$executeRaw`
      UPDATE post_draft
      SET status = 'dispute_resolved'
      WHERE id = ${disputeId}
    `;

    return {
      success: true,
      message: 'Dispute resolved',
    };
  }

  async getActiveDisputes() {
    const disputes = await this.prisma.$queryRaw`
      SELECT 
        hm.*,
        pd.title as post_title,
        pd.content as post_content
      FROM hansha_mediation hm
      JOIN post_draft pd ON hm.dispute_id = pd.id
      WHERE hm.status = 'ongoing'
      ORDER BY hm.created_at ASC
    `;

    return disputes;
  }
}
