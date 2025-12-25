import { Body, Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserLocationService } from './user-location.service';

@Controller('location')
export class LocationController {
  constructor(private readonly userLocationService: UserLocationService) {}

  @Post('update')
  @UseGuards(JwtAuthGuard)
  async update(@Req() req: any, @Body() body: {
    lat: number;
    lon: number;
    accuracyMeters?: number;
    altitudeMeters?: number;
    headingDegrees?: number;
    speedMps?: number;
    source?: string;
    deviceId?: string;
    recordedAt?: string;
    privacyLevel?: string;
    expiresAt?: string;
  }) {
    const profileId = req.user?.profileId;
    const recordedAt = body.recordedAt ? new Date(body.recordedAt) : new Date();
    const expiresAt = body.expiresAt ? new Date(body.expiresAt) : undefined;

    const saved = await this.userLocationService.upsertLocation(profileId, {
      lat: Number(body.lat),
      lon: Number(body.lon),
      accuracyMeters: body.accuracyMeters,
      altitudeMeters: body.altitudeMeters,
      headingDegrees: body.headingDegrees,
      speedMps: body.speedMps,
      source: body.source,
      deviceId: body.deviceId,
      recordedAt,
      privacyLevel: body.privacyLevel,
      expiresAt,
    });

    return {
      success: true,
      location: {
        profileId: saved.profileId,
        recordedAt: saved.recordedAt,
        accuracyMeters: saved.accuracyMeters,
        privacyLevel: saved.privacyLevel,
        expiresAt: saved.expiresAt,
      },
    };
  }

  @Get('nearby-groups')
  async nearbyGroups(@Query('lat') lat: string, @Query('lon') lon: string, @Query('radiusMeters') radiusMeters?: string, @Query('limit') limit?: string) {
    const groups = await this.userLocationService.findNearbyGroups({
      lat: Number(lat),
      lon: Number(lon),
      radiusMeters: radiusMeters ? Number(radiusMeters) : undefined,
      limit: limit ? Number(limit) : undefined,
    });

    const redactedGroups = groups.map((g: any) => {
      const { navigation, ...rest } = g;
      return rest;
    });

    return {
      success: true,
      groups: redactedGroups,
    };
  }

  @Get('nearby-groups-precise')
  @UseGuards(JwtAuthGuard)
  async nearbyGroupsPrecise(
    @Query('lat') lat: string,
    @Query('lon') lon: string,
    @Query('radiusMeters') radiusMeters?: string,
    @Query('limit') limit?: string,
  ) {
    const groups = await this.userLocationService.findNearbyGroups({
      lat: Number(lat),
      lon: Number(lon),
      radiusMeters: radiusMeters ? Number(radiusMeters) : undefined,
      limit: limit ? Number(limit) : undefined,
    });

    return {
      success: true,
      groups,
    };
  }

  @Get('nearby-issues')
  async nearbyIssues(
    @Query('lat') lat: string,
    @Query('lon') lon: string,
    @Query('radiusMeters') radiusMeters?: string,
    @Query('limit') limit?: string,
  ) {
    const issues = await this.userLocationService.findNearbyIssues({
      lat: Number(lat),
      lon: Number(lon),
      radiusMeters: radiusMeters ? Number(radiusMeters) : undefined,
      limit: limit ? Number(limit) : undefined,
    });

    const redactedIssues = issues.map((i: any) => {
      const { latitude, longitude, navigation, ...rest } = i;
      return rest;
    });

    return {
      success: true,
      issues: redactedIssues,
    };
  }

  @Get('nearby-issues-precise')
  @UseGuards(JwtAuthGuard)
  async nearbyIssuesPrecise(
    @Query('lat') lat: string,
    @Query('lon') lon: string,
    @Query('radiusMeters') radiusMeters?: string,
    @Query('limit') limit?: string,
  ) {
    const issues = await this.userLocationService.findNearbyIssues({
      lat: Number(lat),
      lon: Number(lon),
      radiusMeters: radiusMeters ? Number(radiusMeters) : undefined,
      limit: limit ? Number(limit) : undefined,
    });

    return {
      success: true,
      issues,
    };
  }

  @Get('nearby-feed')
  async nearbyFeed(
    @Query('lat') lat: string,
    @Query('lon') lon: string,
    @Query('radiusMeters') radiusMeters?: string,
    @Query('groupLimit') groupLimit?: string,
    @Query('issueLimit') issueLimit?: string,
  ) {
    const feed = await this.userLocationService.findNearbyFeed({
      lat: Number(lat),
      lon: Number(lon),
      radiusMeters: radiusMeters ? Number(radiusMeters) : undefined,
      groupLimit: groupLimit ? Number(groupLimit) : undefined,
      issueLimit: issueLimit ? Number(issueLimit) : undefined,
    });

    const redactedGroups = feed.groups.map((g: any) => {
      const { navigation, ...rest } = g;
      return rest;
    });
    const redactedIssues = feed.issues.map((i: any) => {
      const { latitude, longitude, navigation, ...rest } = i;
      return rest;
    });

    return {
      success: true,
      groups: redactedGroups,
      issues: redactedIssues,
    };
  }

  @Get('nearby-feed-precise')
  @UseGuards(JwtAuthGuard)
  async nearbyFeedPrecise(
    @Query('lat') lat: string,
    @Query('lon') lon: string,
    @Query('radiusMeters') radiusMeters?: string,
    @Query('groupLimit') groupLimit?: string,
    @Query('issueLimit') issueLimit?: string,
  ) {
    const feed = await this.userLocationService.findNearbyFeed({
      lat: Number(lat),
      lon: Number(lon),
      radiusMeters: radiusMeters ? Number(radiusMeters) : undefined,
      groupLimit: groupLimit ? Number(groupLimit) : undefined,
      issueLimit: issueLimit ? Number(issueLimit) : undefined,
    });

    return {
      success: true,
      ...feed,
    };
  }
}
