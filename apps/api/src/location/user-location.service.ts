import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserLocationEntity } from '../entities/user-location.entity';
import { GroupEntity } from '../entities/group.entity';
import { IssueEntity } from '../entities/issue.entity';
import { LocationService } from './location.service';

@Injectable()
export class UserLocationService {
  constructor(
    @InjectRepository(UserLocationEntity)
    private readonly userLocationRepo: Repository<UserLocationEntity>,
    @InjectRepository(GroupEntity)
    private readonly groupRepo: Repository<GroupEntity>,
    @InjectRepository(IssueEntity)
    private readonly issueRepo: Repository<IssueEntity>,
    private readonly locationService: LocationService,
  ) {}

  async upsertLocation(profileId: string, data: {
    lat: number;
    lon: number;
    accuracyMeters?: number;
    altitudeMeters?: number;
    headingDegrees?: number;
    speedMps?: number;
    source?: string;
    deviceId?: string;
    recordedAt?: Date;
    privacyLevel?: string;
    expiresAt?: Date;
  }): Promise<UserLocationEntity> {
    const existing = await this.userLocationRepo.findOne({ where: { profileId } });

    const patch: Partial<UserLocationEntity> = {
      profileId,
      location: `SRID=4326;POINT(${data.lon} ${data.lat})`,
      accuracyMeters: data.accuracyMeters,
      altitudeMeters: data.altitudeMeters,
      headingDegrees: data.headingDegrees,
      speedMps: data.speedMps,
      source: data.source,
      deviceId: data.deviceId,
      recordedAt: data.recordedAt,
      privacyLevel: data.privacyLevel,
      expiresAt: data.expiresAt,
    };

    if (existing) {
      await this.userLocationRepo.update(existing.id, patch);
      return await this.userLocationRepo.findOne({ where: { id: existing.id } });
    }

    const created = this.userLocationRepo.create({
      id: undefined as any,
      ...patch,
    });
    return await this.userLocationRepo.save(created);
  }

  async findNearbyGroups(data: {
    lat: number;
    lon: number;
    radiusMeters?: number;
    limit?: number;
  }): Promise<any[]> {
    const radiusMeters = Math.min(Math.max(data.radiusMeters ?? 5000, 100), 50000);
    const limit = Math.min(Math.max(data.limit ?? 50, 1), 200);

    const userPointSql = 'ST_SetSRID(ST_MakePoint(:lon, :lat), 4326)::geography';

    try {
      const qb = this.groupRepo
        .createQueryBuilder('g')
        .where('g.isActive = true')
        .andWhere('g.showInNearbyFeed = true')
        .andWhere('g.privacy = :privacy', { privacy: 'public' })
        .andWhere('g.location IS NOT NULL')
        .andWhere(`ST_DWithin(g.location, ${userPointSql}, :radiusMeters)`)
        .addSelect(`ST_Distance(g.location, ${userPointSql})`, 'distance_meters')
        .addSelect('ST_Y(g.location::geometry)', 'lat')
        .addSelect('ST_X(g.location::geometry)', 'lon')
        .orderBy('distance_meters', 'ASC')
        .limit(limit)
        .setParameters({
          lat: data.lat,
          lon: data.lon,
          radiusMeters,
        });

      const rows = await qb.getRawMany();
      return rows.map((r) => {
        const distance = r.distance_meters != null ? Number(r.distance_meters) : null;
        const lat = r.lat != null ? Number(r.lat) : null;
        const lon = r.lon != null ? Number(r.lon) : null;
        return {
          id: r.g_id,
          name: r.g_name,
          slug: r.g_slug,
          type: r.g_type,
          privacy: r.g_privacy,
          membershipType: r.g_membershipType,
          jurisdiction: r.g_jurisdiction,
          address: r.g_address,
          tier: r.g_tier,
          distanceMeters: distance,
          navigation: lat != null && lon != null ? {
            lat,
            lon,
            googleMapsUrl: this.googleMapsUrl(lat, lon),
          } : null,
        };
      });
    } catch (_err) {
      const fallback = await this.groupRepo.find({
        where: {
          isActive: true,
          showInNearbyFeed: true,
          privacy: 'public',
        },
        take: limit,
      });

      return fallback.map((g) => ({
        id: g.id,
        name: g.name,
        slug: g.slug,
        type: g.type,
        privacy: g.privacy,
        membershipType: g.membershipType,
        jurisdiction: g.jurisdiction,
        address: g.address,
        tier: g.tier,
        distanceMeters: null,
        navigation: null,
      }));
    }
  }

  async findNearbyIssues(data: {
    lat: number;
    lon: number;
    radiusMeters?: number;
    limit?: number;
    status?: string;
    priority?: string;
    categoryId?: string;
    cursor?: string;
    orderBy?: 'distance' | 'createdAt';
  }): Promise<any[]> {
    const radiusMeters = Math.min(Math.max(data.radiusMeters ?? 5000, 100), 50000);
    const limit = Math.min(Math.max(data.limit ?? 50, 1), 200);

    const userPointSql = 'ST_SetSRID(ST_MakePoint(:lon, :lat), 4326)::geography';
    const issuePointSql =
      'COALESCE(i.location, ST_SetSRID(ST_MakePoint(i.longitude, i.latitude), 4326)::geography)';

    try {
      const qb = this.issueRepo
        .createQueryBuilder('i')
        .innerJoin(GroupEntity, 'g', 'g.id = i.groupId')
        .where('i.visibility = :visibility', { visibility: 'public' })
        .andWhere('i.latitude IS NOT NULL')
        .andWhere('i.longitude IS NOT NULL')
        .andWhere('g.isActive = true')
        .andWhere('g.showInNearbyFeed = true')
        .andWhere('g.privacy = :privacy', { privacy: 'public' })
        .andWhere(`ST_DWithin(${issuePointSql}, ${userPointSql}, :radiusMeters)`)
        .addSelect(`ST_Distance(${issuePointSql}, ${userPointSql})`, 'distance_meters')
        .orderBy(data.orderBy === 'createdAt' ? 'i.createdAt' : 'distance_meters', data.orderBy === 'createdAt' ? 'DESC' : 'ASC')
        .limit(limit)
        .setParameters({
          lat: data.lat,
          lon: data.lon,
          radiusMeters,
        });

      if (data.status) {
        qb.andWhere('i.status = :status', { status: data.status });
      }
      if (data.priority) {
        qb.andWhere('i.priority = :priority', { priority: data.priority });
      }
      if (data.categoryId) {
        qb.andWhere('i.categoryId = :categoryId', { categoryId: data.categoryId });
      }
      if (data.cursor) {
        qb.andWhere('i.createdAt < :cursor', { cursor: new Date(data.cursor) });
      }

      const rows = await qb.getRawMany();
      return rows.map((r) => {
        const lat = r.i_latitude != null ? Number(r.i_latitude) : null;
        const lon = r.i_longitude != null ? Number(r.i_longitude) : null;
        const distance = r.distance_meters != null ? Number(r.distance_meters) : null;

        return {
          id: r.i_id,
          groupId: r.i_groupId,
          categoryId: r.i_categoryId,
          title: r.i_title,
          description: r.i_description,
          status: r.i_status,
          priority: r.i_priority,
          verificationLevel: r.i_verificationLevel,
          createdAt: r.i_createdAt,
          locationBucket: r.i_locationBucket,
          latitude: lat,
          longitude: lon,
          distanceMeters: distance,
          navigation: lat != null && lon != null ? {
            lat,
            lon,
            googleMapsUrl: this.googleMapsUrl(lat, lon),
          } : null,
        };
      });
    } catch (_err) {
      const fallback = await this.issueRepo.find({
        where: {
          visibility: 'public',
        },
        order: { createdAt: 'DESC' },
        take: limit,
      });

      const withCoords = fallback
        .filter((i) => typeof i.latitude === 'number' && typeof i.longitude === 'number')
        .map((i) => {
          const distanceMeters = this.locationService.calculateDistance(
            data.lat,
            data.lon,
            i.latitude,
            i.longitude,
          );
          return {
            id: i.id,
            groupId: i.groupId,
            categoryId: i.categoryId,
            title: i.title,
            description: i.description,
            status: i.status,
            priority: i.priority,
            verificationLevel: i.verificationLevel,
            createdAt: i.createdAt,
            locationBucket: i.locationBucket,
            latitude: i.latitude,
            longitude: i.longitude,
            distanceMeters,
            navigation: {
              lat: i.latitude,
              lon: i.longitude,
              googleMapsUrl: this.googleMapsUrl(i.latitude, i.longitude),
            },
          };
        })
        .filter((i) => i.distanceMeters <= radiusMeters)
        .sort((a, b) => a.distanceMeters - b.distanceMeters)
        .slice(0, limit);

      return withCoords;
    }
  }

  async findNearbyFeed(data: {
    lat: number;
    lon: number;
    radiusMeters?: number;
    groupLimit?: number;
    issueLimit?: number;
  }): Promise<{ groups: any[]; issues: any[] }> {
    const groups = await this.findNearbyGroups({
      lat: data.lat,
      lon: data.lon,
      radiusMeters: data.radiusMeters,
      limit: data.groupLimit,
    });

    const issues = await this.findNearbyIssues({
      lat: data.lat,
      lon: data.lon,
      radiusMeters: data.radiusMeters,
      limit: data.issueLimit,
    });

    return { groups, issues };
  }

  private googleMapsUrl(lat: number, lon: number): string {
    return `https://www.google.com/maps?q=${encodeURIComponent(`${lat},${lon}`)}`;
  }
}
