import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Query,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { EoService } from './eo.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('issues')
export class EoController {
  constructor(private readonly eoService: EoService) {}

  /**
   * Task 42: POST /api/issues/create
   */
  @Post('create')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createIssue(
    @Req() req: any,
    @Body()
    body: {
      title: string;
      description: string;
      category: string;
      severity: string;
      latitude: number;
      longitude: number;
      address?: string;
      survaCellId?: string;
      mediaUrls?: string[];
    },
  ) {
    const issue = await this.eoService.createIssue({
      createdBy: req.user.profileId,
      ...body,
    });

    return {
      success: true,
      issue: {
        id: issue.id,
        hash: issue.hash,
        title: issue.title,
        category: issue.category,
        severity: issue.severity,
        status: issue.status,
        createdAt: issue.createdAt,
      },
    };
  }

  /**
   * Task 43: GET /api/issues/:id
   */
  @Get(':id')
  async getIssue(@Param('id') id: string) {
    const issue = await this.eoService.getIssueById(id);

    if (!issue) {
      return {
        success: false,
        error: 'Issue not found',
      };
    }

    return {
      success: true,
      issue,
    };
  }

  /**
   * Task 44: GET /api/issues/nearby
   */
  @Get('nearby')
  async getNearbyIssues(
    @Query('lat') lat: string,
    @Query('lon') lon: string,
    @Query('radius') radius: string,
    @Query('limit') limit: string,
  ) {
    const issues = await this.eoService.getNearbyIssues(
      parseFloat(lat),
      parseFloat(lon),
      parseFloat(radius || '5000'),
      parseInt(limit || '20'),
    );

    return {
      success: true,
      issues,
      count: issues.length,
    };
  }

  /**
   * Task 45: POST /api/issues/:id/confirm
   */
  @Post(':id/confirm')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async confirmIssue(
    @Param('id') id: string,
    @Req() req: any,
    @Body() body: { value: boolean; comment?: string },
  ) {
    const confirmation = await this.eoService.confirmIssue(
      id,
      req.user.profileId,
      body.value,
      body.comment,
    );

    return {
      success: true,
      confirmation,
    };
  }

  /**
   * Task 46: POST /api/issues/:id/dispute
   */
  @Post(':id/dispute')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async disputeIssue(
    @Param('id') id: string,
    @Req() req: any,
    @Body() body: { reason: string },
  ) {
    const result = await this.eoService.disputeIssue(
      id,
      req.user.profileId,
      body.reason,
    );

    return {
      success: true,
      ...result,
    };
  }

  /**
   * Task 47: POST /api/issues/:id/evidence
   */
  @Post(':id/evidence')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async addEvidence(
    @Param('id') id: string,
    @Req() req: any,
    @Body()
    body: {
      mediaHash: string;
      mediaType: string;
      storageUrl: string;
      thumbnailUrl?: string;
    },
  ) {
    const evidence = await this.eoService.addEvidence(
      id,
      req.user.profileId,
      body,
    );

    return {
      success: true,
      evidence,
    };
  }

  @Get()
  async listIssues(
    @Query('status') status?: string,
    @Query('category') category?: string,
    @Query('survaCellId') survaCellId?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    const issues = await this.eoService.listIssues({
      status,
      category,
      survaCellId,
      limit: parseInt(limit || '20'),
      offset: parseInt(offset || '0'),
    });

    return {
      success: true,
      issues,
    };
  }
}
