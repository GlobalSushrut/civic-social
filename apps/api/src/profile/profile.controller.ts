import {
  Controller,
  Get,
  Put,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProfileService } from './profile.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@Req() req: any) {
    const profile = await this.profileService.getProfileById(req.user.profileId);
    if (!profile) {
      return {
        success: false,
        error: 'Profile not found',
      };
    }

    return {
      success: true,
      profile: {
        id: profile.id,
        displayName: profile.displayName,
        avatarUrl: profile.avatarUrl,
        verificationLevel: profile.verificationLevel,
      },
    };
  }

  @Get('search')
  @UseGuards(JwtAuthGuard)
  async search(@Query('q') q?: string, @Query('limit') limit?: string) {
    const query = (q || '').trim();
    if (!query) {
      return { success: true, profiles: [] };
    }

    const results = await this.profileService.searchProfiles(query, parseInt(limit || '20'));
    return {
      success: true,
      profiles: results.map((p) => ({
        id: p.id,
        displayName: p.displayName,
        avatarUrl: p.avatarUrl,
        verificationLevel: p.verificationLevel,
      })),
    };
  }

  /**
   * Task 39: GET /api/profile/:id
   */
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getProfile(@Param('id') id: string) {
    const profile = await this.profileService.getProfileById(id);

    if (!profile) {
      return {
        success: false,
        error: 'Profile not found',
      };
    }

    return {
      success: true,
      profile: {
        id: profile.id,
        address: profile.profileAddress,
        displayName: profile.displayName,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl,
        coverImageUrl: profile.coverImageUrl,
        location: profile.location,
        website: profile.website,
        verificationLevel: profile.verificationLevel,
        reputationScore: profile.reputationScore,
        trustScore: profile.trustScore,
        isPublic: profile.isPublic,
        createdAt: profile.createdAt,
      },
    };
  }

  /**
   * Task 40: PUT /api/profile/:id
   */
  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async updateProfile(
    @Param('id') id: string,
    @Req() req: any,
    @Body()
    body: {
      displayName?: string;
      bio?: string;
      location?: string;
      website?: string;
      isPublic?: boolean;
    },
  ) {
    if (req.user.profileId !== id) {
      return {
        success: false,
        error: 'Unauthorized',
      };
    }

    const profile = await this.profileService.updateProfile(id, body);

    return {
      success: true,
      profile: {
        id: profile.id,
        displayName: profile.displayName,
        bio: profile.bio,
        location: profile.location,
        website: profile.website,
        isPublic: profile.isPublic,
      },
    };
  }

  /**
   * Task 41: POST /api/profile/avatar
   */
  @Post('avatar')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async uploadAvatar(
    @Req() req: any,
    @Body() body: { avatarUrl: string },
  ) {
    const profile = await this.profileService.updateProfile(req.user.profileId, {
      avatarUrl: body.avatarUrl,
    });

    return {
      success: true,
      avatarUrl: profile.avatarUrl,
    };
  }

  @Post('cover')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async uploadCover(
    @Req() req: any,
    @Body() body: { coverImageUrl: string },
  ) {
    const profile = await this.profileService.updateProfile(req.user.profileId, {
      coverImageUrl: body.coverImageUrl,
    });

    return {
      success: true,
      coverImageUrl: profile.coverImageUrl,
    };
  }
}
