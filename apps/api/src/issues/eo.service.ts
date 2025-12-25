import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EoEntity } from '../entities/eo.entity';
import { CryptoService } from '../auth/crypto.service';

@Injectable()
export class EoService {
  constructor(
    @InjectRepository(EoEntity)
    private eoRepository: Repository<EoEntity>,
    private cryptoService: CryptoService,
  ) {}

  async createIssue(data: {
    createdBy: string;
    title: string;
    description: string;
    category: string;
    severity: string;
    latitude: number;
    longitude: number;
    address?: string;
    survaCellId?: string;
    mediaUrls?: string[];
  }) {
    const locationBucket = this.cryptoService.generateLocationBucket(
      data.latitude,
      data.longitude,
    );
    const timeBucket = this.cryptoService.generateTimeBucket();
    const hash = this.cryptoService.hash(
      `${data.title}:${data.latitude}:${data.longitude}:${Date.now()}`,
    );

    const issue = this.eoRepository.create({
      hash,
      createdBy: data.createdBy,
      title: data.title,
      description: data.description,
      category: data.category as any,
      severity: data.severity as any,
      locationBucket,
      timeBucket,
      address: data.address,
      survaCellId: data.survaCellId,
      status: 'open',
    });

    return await this.eoRepository.save(issue);
  }

  async getIssueById(id: string) {
    return await this.eoRepository.findOne({ where: { id } });
  }

  async getNearbyIssues(
    lat: number,
    lon: number,
    radius: number,
    limit: number,
  ) {
    return await this.eoRepository
      .createQueryBuilder('eo')
      .where(
        `ST_DWithin(
          eo.location::geography,
          ST_SetSRID(ST_MakePoint(:lon, :lat), 4326)::geography,
          :radius
        )`,
        { lat, lon, radius },
      )
      .andWhere('eo.status != :status', { status: 'resolved' })
      .orderBy('eo.createdAt', 'DESC')
      .limit(limit)
      .getMany();
  }

  async confirmIssue(
    issueId: string,
    profileId: string,
    value: boolean,
    comment?: string,
  ) {
    // Implementation would use eo_confirmation table
    return {
      issueId,
      profileId,
      value,
      comment,
      createdAt: new Date(),
    };
  }

  async disputeIssue(issueId: string, profileId: string, reason: string) {
    await this.eoRepository.update(issueId, {
      status: 'disputed',
      disputeCount: () => 'dispute_count + 1',
    });

    return {
      issueId,
      profileId,
      reason,
      status: 'disputed',
    };
  }

  async addEvidence(
    issueId: string,
    profileId: string,
    data: {
      mediaHash: string;
      mediaType: string;
      storageUrl: string;
      thumbnailUrl?: string;
    },
  ) {
    // Implementation would use eo_evidence table
    return {
      id: this.cryptoService.generateNonce(),
      issueId,
      createdBy: profileId,
      ...data,
      createdAt: new Date(),
    };
  }

  async listIssues(filters: {
    status?: string;
    category?: string;
    survaCellId?: string;
    limit: number;
    offset: number;
  }) {
    const query = this.eoRepository.createQueryBuilder('eo');

    if (filters.status) {
      query.andWhere('eo.status = :status', { status: filters.status });
    }

    if (filters.category) {
      query.andWhere('eo.category = :category', { category: filters.category });
    }

    if (filters.survaCellId) {
      query.andWhere('eo.survaCellId = :survaCellId', {
        survaCellId: filters.survaCellId,
      });
    }

    return await query
      .orderBy('eo.createdAt', 'DESC')
      .skip(filters.offset)
      .take(filters.limit)
      .getMany();
  }
}
