import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JurisdictionService {
  constructor(private prisma: PrismaService) {}

  async findGroupsByLocation(locationBucket: string) {
    return this.prisma.surva_cell.findMany({
      where: {
        OR: [
          { jurisdiction: { contains: locationBucket } },
          { jurisdiction: { equals: locationBucket } },
        ],
      },
      include: {
        surva_cell_member: {
          where: { role: 'admin' },
          include: {
            profile: {
              select: {
                id: true,
                display_name: true,
              },
            },
          },
        },
      },
    });
  }

  async getJurisdictionHierarchy(location: string) {
    // Parse location into hierarchy (e.g., "Ward 12, Downtown" -> ["Ward 12", "Downtown"])
    const parts = location.split(',').map(p => p.trim());
    
    const groups = [];
    for (const part of parts) {
      const found = await this.prisma.surva_cell.findMany({
        where: {
          jurisdiction: { contains: part },
        },
      });
      groups.push(...found);
    }

    return groups;
  }

  async notifyJurisdictionGroups(postId: string, location: string) {
    const groups = await this.findGroupsByLocation(location);

    for (const group of groups) {
      // Add to review queue
      await this.prisma.$executeRaw`
        INSERT INTO surva_review_queue (post_id, group_id, status, created_at)
        VALUES (${postId}, ${group.id}, 'pending', NOW())
        ON CONFLICT DO NOTHING
      `;

      // Notify group admins
      // TODO: Implement notification system
    }

    return {
      notified: groups.length,
      groups: groups.map(g => ({ id: g.id, name: g.name })),
    };
  }
}
