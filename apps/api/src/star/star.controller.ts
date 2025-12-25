import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { StarService } from './star.service';
import { VerificationService } from './verification.service';
import { SignatureService } from './signature.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RBACGuard } from '../rbac/rbac.guard';
import { Roles } from '../rbac/roles.decorator';

@Controller('star')
@UseGuards(JwtAuthGuard, RBACGuard)
export class StarController {
  constructor(
    private readonly starService: StarService,
    private readonly verificationService: VerificationService,
    private readonly signatureService: SignatureService,
  ) {}

  @Post('verify-post')
  @Roles('star_validator')
  async verifyPost(@Body() dto: { postId: string; authorityId: string }) {
    return this.verificationService.verifyPost(dto.postId, dto.authorityId);
  }

  @Post('sign-post')
  @Roles('star_validator')
  async signPost(@Body() dto: { postId: string; privateKey: string }) {
    return this.signatureService.signPost(dto.postId, dto.privateKey);
  }

  @Get('verification-queue')
  @Roles('star_validator')
  async getVerificationQueue() {
    return this.starService.getVerificationQueue();
  }

  @Post('publish-verified')
  @Roles('star_validator')
  async publishVerified(@Body() dto: { postId: string; signature: string }) {
    return this.starService.publishToVerifiedFeed(dto.postId, dto.signature);
  }

  @Get('inbox')
  @Roles('star_validator')
  async getInbox() {
    return this.starService.getStarInbox();
  }

  @Get('stats')
  @Roles('star_validator')
  async getStats() {
    return this.starService.getStarStats();
  }

  @Post('reject-verification')
  @Roles('star_validator')
  async rejectVerification(@Body() dto: { postId: string; reason: string }) {
    return this.starService.rejectVerification(dto.postId, dto.reason);
  }
}
