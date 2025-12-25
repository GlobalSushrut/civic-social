import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IssueEntity } from '../entities/issue.entity';
import { GroupEntity } from '../entities/group.entity';
import { LocationService } from '../location/location.service';
import { UserLocationService } from '../location/user-location.service';

@Injectable()
export class NearbyFeedService {
  constructor(
    @InjectRepository(IssueEntity) private issueRepo: Repository<IssueEntity>,
    @InjectRepository(GroupEntity) private groupRepo: Repository<GroupEntity>,
    private locationService: LocationService,
    private userLocationService: UserLocationService,
  ) {}

  /**
   * Get nearby feed - location-based, public issues only
   */
  async getNearbyFeed(
    userLat: number,
    userLon: number,
    radiusMeters: number = 5000,
    filters?: {
      status?: string;
      priority?: string;
      categoryId?: string;
      limit?: number;
      cursor?: string;
    },
  ) {
    const limit = Math.min(filters?.limit || 20, 100);
    const issuesWithDistance = await this.userLocationService.findNearbyIssues({
      lat: userLat,
      lon: userLon,
      radiusMeters,
      limit,
      status: filters?.status,
      priority: filters?.priority,
      categoryId: filters?.categoryId,
      cursor: filters?.cursor,
      orderBy: 'createdAt',
    });

    return {
      issues: issuesWithDistance,
      nextCursor:
        issuesWithDistance.length === limit
          ? issuesWithDistance[issuesWithDistance.length - 1].createdAt.toISOString()
          : null,
    };
  }

  /**
   * Get my groups feed - membership-based, all privacy levels
   */
  async getMyGroupsFeed(
    userId: string,
    filters?: {
      status?: string;
      limit?: number;
      cursor?: string;
    },
  ) {
    // Get user's group memberships
    // This will be implemented when we have GroupMemberEntity query

    const query = this.issueRepo
      .createQueryBuilder('issue')
      .innerJoin('group_members', 'gm', 'gm.groupId = issue.groupId')
      .where('gm.userId = :userId', { userId })
      .andWhere('gm.status = :status', { status: 'active' });

    if (filters?.status) {
      query.andWhere('issue.status = :issueStatus', { issueStatus: filters.status });
    }

    if (filters?.cursor) {
      query.andWhere('issue.createdAt < :cursor', { cursor: new Date(filters.cursor) });
    }

    const limit = Math.min(filters?.limit || 20, 100);
    query.orderBy('issue.createdAt', 'DESC').limit(limit);

    const issues = await query.getMany();

    return {
      issues,
      nextCursor: issues.length === limit ? issues[issues.length - 1].createdAt.toISOString() : null,
    };
  }

  /**
   * Get verified feed - only community/authority verified issues
   */
  async getVerifiedFeed(
    userLat?: number,
    userLon?: number,
    filters?: {
      limit?: number;
      cursor?: string;
    },
  ) {
    const query = this.issueRepo
      .createQueryBuilder('issue')
      .where('issue.verificationLevel IN (:...levels)', {
        levels: ['community_verified', 'authority_verified'],
      })
      .andWhere('issue.visibility = :visibility', { visibility: 'public' });

    if (filters?.cursor) {
      query.andWhere('issue.createdAt < :cursor', { cursor: new Date(filters.cursor) });
    }

    const limit = Math.min(filters?.limit || 20, 100);
    query.orderBy('issue.createdAt', 'DESC').limit(limit);

    const issues = await query.getMany();

    // Add distance if location provided
    const issuesWithDistance =
      userLat && userLon
        ? issues.map((issue) => ({
            ...issue,
            distanceMeters:
              issue.latitude && issue.longitude
                ? this.locationService.calculateDistance(userLat, userLon, issue.latitude, issue.longitude)
                : null,
          }))
        : issues;

    return {
      issues: issuesWithDistance,
      nextCursor: issues.length === limit ? issues[issues.length - 1].createdAt.toISOString() : null,
    };
  }
}
