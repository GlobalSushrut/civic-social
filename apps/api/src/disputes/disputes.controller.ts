import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { DisputesService } from './disputes.service';

@Controller('disputes')
export class DisputesController {
  constructor(private readonly disputesService: DisputesService) {}

  @Post('issues/:issueId')
  @UseGuards(JwtAuthGuard)
  async openDispute(
    @Param('issueId') issueId: string,
    @Req() req: any,
    @Body() body: { reason: string },
  ) {
    const dispute = await this.disputesService.openDispute({
      issueId,
      openedByProfileId: req.user.profileId,
      reason: body.reason,
    });

    return { success: true, dispute };
  }

  @Post(':disputeId/evidence')
  @UseGuards(JwtAuthGuard)
  async addEvidence(
    @Param('disputeId') disputeId: string,
    @Req() req: any,
    @Body()
    body: {
      kind: string;
      uri: string;
      sha256?: string;
      metadata?: any;
    },
  ) {
    const evidence = await this.disputesService.addEvidence({
      disputeId,
      submittedByProfileId: req.user.profileId,
      kind: body.kind,
      uri: body.uri,
      sha256: body.sha256,
      metadata: body.metadata,
    });

    return { success: true, evidence };
  }

  @Post(':disputeId/decision')
  @UseGuards(JwtAuthGuard)
  async decide(
    @Param('disputeId') disputeId: string,
    @Req() req: any,
    @Body()
    body: {
      decision: 'uphold' | 'overturn' | 'needs_more_info';
      note?: string;
    },
  ) {
    const result = await this.disputesService.decideDispute({
      disputeId,
      decidedByProfileId: req.user.profileId,
      decidedByVerificationLevel: req.user.verificationLevel,
      decision: body.decision,
      note: body.note,
    });

    return { success: true, ...result };
  }

  @Get(':disputeId')
  async get(@Param('disputeId') disputeId: string) {
    const data = await this.disputesService.getDispute(disputeId);
    return { success: true, ...data };
  }

  @Get()
  async list(
    @Query('issueId') issueId?: string,
    @Query('status') status?: string,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string,
  ) {
    const result = await this.disputesService.listDisputes({
      issueId,
      status,
      limit: limit ? Number(limit) : undefined,
      cursor,
    });

    return { success: true, ...result };
  }
}
