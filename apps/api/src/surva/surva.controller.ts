import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { SurvaService } from './surva.service';
import { ApprovalQueueService } from './approval-queue.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RbacGuard } from '../rbac/rbac.guard';
import { Roles } from '../rbac/roles.decorator';

@Controller('surva')
@UseGuards(JwtAuthGuard, RbacGuard)
export class SurvaController {
  constructor(
    private readonly survaService: SurvaService,
    private readonly approvalQueueService: ApprovalQueueService,
  ) {}

  @Post('approve-post')
  @Roles('surva_admin', 'surva_verifier')
  async approvePost(@Body() dto: { postId: string; groupId: string; destination: string }) {
    return this.survaService.approvePost(dto.postId, dto.groupId, dto.destination);
  }

  @Post('reject-post')
  @Roles('surva_admin', 'surva_verifier')
  async rejectPost(@Body() dto: { postId: string; groupId: string; reason: string }) {
    return this.survaService.rejectPost(dto.postId, dto.groupId, dto.reason);
  }

  @Get('pending-queue/:groupId')
  @Roles('surva_admin', 'surva_verifier', 'surva_member')
  async getPendingQueue(
    @Param('groupId') groupId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.approvalQueueService.getPendingPosts(groupId, page, limit);
  }

  @Post('escalate-hansha')
  @Roles('surva_admin')
  async escalateToHansha(@Body() dto: { postId: string; groupId: string; reason: string }) {
    return this.survaService.escalateToHansha(dto.postId, dto.groupId, dto.reason);
  }

  @Get('jurisdiction/:location')
  async getJurisdiction(@Param('location') location: string) {
    return this.survaService.getJurisdictionGroups(location);
  }

  @Post('assign-reviewer')
  @Roles('surva_admin')
  async assignReviewer(@Body() dto: { postId: string; reviewerId: string }) {
    return this.approvalQueueService.assignReviewer(dto.postId, dto.reviewerId);
  }

  @Get('stats/:groupId')
  @Roles('surva_admin', 'surva_verifier')
  async getGroupStats(@Param('groupId') groupId: string) {
    return this.survaService.getGroupStats(groupId);
  }

  @Post('request-info')
  @Roles('surva_admin', 'surva_verifier')
  async requestMoreInfo(@Body() dto: { postId: string; message: string }) {
    return this.survaService.requestMoreInfo(dto.postId, dto.message);
  }
}
