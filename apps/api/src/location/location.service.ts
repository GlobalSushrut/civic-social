import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventLogEntity } from '../entities/event-log.entity';
import { createHash } from 'crypto';

export interface LocationData {
  lat: number;
  lon: number;
  accuracy?: number;
  address?: string;
}

export interface ActionLog {
  did: string;
  action: string;
  location: LocationData;
  timestamp: number;
  deviceId: string;
  ipAddress?: string;
  metadata?: any;
}

@Injectable()
export class LocationService {
  constructor(
    @InjectRepository(EventLogEntity) private eventRepo: Repository<EventLogEntity>,
  ) {}

  /**
   * Log action with location tracking
   */
  async logAction(log: ActionLog, signature: string): Promise<void> {
    // Get previous event hash
    const prevEvent = await this.eventRepo.findOne({ order: { createdAt: 'DESC' } });
    const prevHash = prevEvent?.eventHash || '0'.repeat(64);

    // Create payload
    const payload = {
      did: log.did,
      action: log.action,
      locationBucket: this.getLocationBucket(log.location),
      timestamp: log.timestamp,
      deviceId: log.deviceId,
      metadata: log.metadata,
    };

    // Hash event
    const eventHash = createHash('sha256')
      .update(prevHash + JSON.stringify(payload) + signature)
      .digest('hex');

    // Store event
    const event = this.eventRepo.create({
      id: `evt_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      kind: log.action,
      payload: JSON.stringify(payload),
      actor: log.did,
      prevEventHash: prevHash,
      eventHash,
    });

    await this.eventRepo.save(event);
  }

  /**
   * Convert exact location to 1km grid bucket for privacy
   */
  private getLocationBucket(location: LocationData): string {
    const latBucket = Math.floor(location.lat * 100) / 100; // ~1km precision
    const lonBucket = Math.floor(location.lon * 100) / 100;
    return `${latBucket},${lonBucket}`;
  }

  /**
   * Calculate distance between two points (Haversine formula)
   */
  calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371000; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }

  /**
   * Verify user was near issue location
   */
  verifyLocationProximity(
    userLocation: LocationData,
    issueLocation: LocationData,
    maxDistanceMeters: number = 5000, // 5km default
  ): boolean {
    const distance = this.calculateDistance(
      userLocation.lat,
      userLocation.lon,
      issueLocation.lat,
      issueLocation.lon,
    );

    return distance <= maxDistanceMeters;
  }

  /**
   * Verify timestamp is recent
   */
  verifyTimestamp(timestamp: number, maxAgeMs: number = 3600000): boolean {
    // Default 1 hour
    const now = Date.now();
    const age = now - timestamp;
    return age >= 0 && age <= maxAgeMs;
  }

  /**
   * Reverse geocode (mock - integrate with Google Maps API in production)
   */
  async reverseGeocode(lat: number, lon: number): Promise<string> {
    // TODO: Integrate with Google Maps Geocoding API
    // For now, return coordinates as string
    return `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
  }

  /**
   * Get nearby issues within radius
   */
  async getNearbyIssues(
    lat: number,
    lon: number,
    radiusMeters: number = 5000,
  ): Promise<any[]> {
    // This will be implemented in IssuesService with PostGIS
    // Placeholder for now
    return [];
  }
}
