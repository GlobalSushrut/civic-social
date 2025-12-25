import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { HanshaService } from './hansha.service';
import { MediationService } from './mediation.service';
import { DisputeService } from './dispute.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RBACGuard } from '../rbac/rbac.guard';
import { Roles } from '../rbac/roles.decorator';

@Controller('hansha')
@UseGuards(JwtAuthGuard, RBACGuard)
export class HanshaController {
  constructor(
    private readonly hanshaService: HanshaService,
    private readonly mediationService: MediationService,
    private readonly disputeService: DisputeService,
  ) {}

  @Get('review-queue')
  @Roles('hansha_validator')
  async getReviewQueue() {
    return this.hanshaService.getReviewQueue();
  }

  @Post('mediate')
  @Roles('hansha_validator')
  async mediate(@Body() dto: { postId: string; decision: string; notes: string }) {
    return this.mediationService.mediate(dto.postId, dto.decision, dto.notes);
  }

  @Post('escalate-star')
  @Roles('hansha_validator')
  async escalateToStar(@Body() dto: { postId: string; reason: string }) {
    return this.hanshaService.escalateToStar(dto.postId, dto.reason);
  }

  @Post('resolve-dispute')
  @Roles('hansha_validator')
  async resolveDispute(@Body() dto: { disputeId: string; resolution: string }) {
    return this.disputeService.resolveDispute(dto.disputeId, dto.resolution);
  }

  @Get('dispute/:id')
  @Roles('hansha_validator')
  async getDispute(@Param('id') id: string) {
    return this.disputeService.getDisputeDetails(id);
  }

  @Post('create-mediation')
  @Roles('hansha_validator')
  async createMediation(@Body() dto: { disputeId: string; parties: string[] }) {
    return this.mediationService.createMediation(dto.disputeId, dto.parties);
  }

  @Get('stats')
  @Roles('hansha_validator')
  async getStats() {
    return this.hanshaService.getHanshaStats();
  }
}
