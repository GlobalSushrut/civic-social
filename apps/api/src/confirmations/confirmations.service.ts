import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfirmationEntity } from '../entities/confirmation.entity';
import { IssueEntity } from '../entities/issue.entity';
import { LocationService } from '../location/location.service';
import { getVotingWeight } from '../rbac/roles';

@Injectable()
export class ConfirmationsService {
  constructor(
    @InjectRepository(ConfirmationEntity) private confirmRepo: Repository<ConfirmationEntity>,
    @InjectRepository(IssueEntity) private issueRepo: Repository<IssueEntity>,
    private locationService: LocationService,
  ) {}

  /**
   * Confirm an issue (NOT like - this is "I verify this is real")
   */
  async confirmIssue(data: {
    issueId: string;
    confirmerDid: string;
    confirmerLat: number;
    confirmerLon: number;
    confirmTimestamp: number;
    confirmerDeviceId: string;
    signature: string;
    role: string;
    verificationLevel: number;
    note?: string;
  }) {
    // Check if already confirmed
    const existing = await this.confirmRepo.findOne({
      where: {
        issueId: data.issueId,
        confirmerDid: data.confirmerDid,
      },
    });

    if (existing) {
      throw new BadRequestException('Already confirmed this issue');
    }

    // Get issue
    const issue = await this.issueRepo.findOne({ where: { id: data.issueId } });
    if (!issue) {
      throw new BadRequestException('Issue not found');
    }

    // Verify confirmer is near issue (within 10km)
    if (issue.latitude && issue.longitude) {
      const distance = this.locationService.calculateDistance(
        data.confirmerLat,
        data.confirmerLon,
        issue.latitude,
        issue.longitude,
      );

      if (distance > 10000) {
        // 10km max
        throw new BadRequestException('Too far from issue location to confirm');
      }
    }

    // Verify timestamp is recent (within 1 hour)
    if (!this.locationService.verifyTimestamp(data.confirmTimestamp, 3600000)) {
      throw new BadRequestException('Timestamp too old');
    }

    // Calculate weight based on role + verification level
    const weight = getVotingWeight(data.role, data.verificationLevel);

    // Create confirmation
    const confirmation = this.confirmRepo.create({
      id: `conf_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      issueId: data.issueId,
      confirmerDid: data.confirmerDid,
      confirmerLat: data.confirmerLat,
      confirmerLon: data.confirmerLon,
      confirmerLocationBucket: this.getLocationBucket(data.confirmerLat, data.confirmerLon),
      confirmTimestamp: data.confirmTimestamp,
      confirmerDeviceId: data.confirmerDeviceId,
      signature: data.signature,
      weight,
      note: data.note,
    });

    await this.confirmRepo.save(confirmation);

    // Update issue confirm count
    await this.issueRepo.increment({ id: data.issueId }, 'confirmCount', 1);

    // Check if threshold reached for community verification
    const totalConfirms = await this.confirmRepo.count({ where: { issueId: data.issueId } });
    const totalWeight = await this.getTotalWeight(data.issueId);

    if (totalConfirms >= 3 && totalWeight >= 10 && issue.verificationLevel === 'unverified') {
      await this.issueRepo.update(data.issueId, {
        verificationLevel: 'community_verified',
      });
    }

    return {
      confirmation,
      totalConfirms,
      totalWeight,
      verificationLevel: totalConfirms >= 3 && totalWeight >= 10 ? 'community_verified' : 'unverified',
    };
  }

  /**
   * Get confirmations for an issue
   */
  async getConfirmations(issueId: string) {
    const confirmations = await this.confirmRepo.find({
      where: { issueId },
      order: { createdAt: 'DESC' },
    });

    const totalWeight = confirmations.reduce((sum, c) => sum + c.weight, 0);

    return {
      confirmations,
      totalCount: confirmations.length,
      totalWeight,
    };
  }

  /**
   * Get total weight of confirmations
   */
  private async getTotalWeight(issueId: string): Promise<number> {
    const result = await this.confirmRepo
      .createQueryBuilder('conf')
      .select('SUM(conf.weight)', 'total')
      .where('conf.issueId = :issueId', { issueId })
      .getRawOne();

    return parseInt(result?.total || '0');
  }

  /**
   * Location bucket for privacy
   */
  private getLocationBucket(lat: number, lon: number): string {
    const latBucket = Math.floor(lat * 100) / 100;
    const lonBucket = Math.floor(lon * 100) / 100;
    return `${latBucket},${lonBucket}`;
  }
}
