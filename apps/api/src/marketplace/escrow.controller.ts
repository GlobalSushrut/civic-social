import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { EscrowService } from './escrow.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('escrow')
export class EscrowController {
  constructor(private readonly escrowService: EscrowService) {}

  /**
   * Create escrow for transaction
   */
  @Post('create')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createEscrow(
    @Req() req: any,
    @Body()
    body: {
      transactionId: string;
      sellerId: string;
      amount: number;
      currency?: string;
      autoReleaseHours?: number;
    },
  ) {
    const escrow = await this.escrowService.createEscrow({
      transactionId: body.transactionId,
      buyerId: req.user.profileId,
      sellerId: body.sellerId,
      amount: body.amount,
      currency: body.currency || 'USD',
      autoReleaseHours: body.autoReleaseHours,
    });

    return {
      success: true,
      escrow,
    };
  }

  /**
   * Fund escrow
   */
  @Post(':id/fund')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async fundEscrow(
    @Param('id') escrowId: string,
    @Body() body: { paymentProof: string },
  ) {
    const escrow = await this.escrowService.fundEscrow(
      escrowId,
      body.paymentProof,
    );

    return {
      success: true,
      escrow,
      message: 'Escrow funded successfully',
    };
  }

  /**
   * Confirm delivery (buyer)
   */
  @Post(':id/confirm')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async confirmDelivery(
    @Param('id') escrowId: string,
    @Req() req: any,
  ) {
    const escrow = await this.escrowService.confirmDelivery(
      escrowId,
      req.user.profileId,
    );

    return {
      success: true,
      escrow,
      message: 'Delivery confirmed',
    };
  }

  /**
   * Open dispute
   */
  @Post(':id/dispute')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async openDispute(
    @Param('id') escrowId: string,
    @Req() req: any,
    @Body()
    body: {
      reason: string;
      evidence?: any[];
    },
  ) {
    const dispute = await this.escrowService.openDispute({
      escrowId,
      initiatedBy: req.user.profileId,
      reason: body.reason,
      evidence: body.evidence,
    });

    return {
      success: true,
      dispute,
      message: 'Dispute opened',
    };
  }

  /**
   * Add evidence to dispute
   */
  @Post('disputes/:id/evidence')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async addEvidence(
    @Param('id') disputeId: string,
    @Req() req: any,
    @Body()
    body: {
      type: 'text' | 'image' | 'document';
      content: string;
    },
  ) {
    const dispute = await this.escrowService.addDisputeEvidence(disputeId, {
      type: body.type,
      content: body.content,
      uploadedBy: req.user.profileId,
      uploadedAt: new Date(),
    });

    return {
      success: true,
      dispute,
      message: 'Evidence added',
    };
  }

  /**
   * Get escrow status
   */
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getEscrow(@Param('id') escrowId: string) {
    const escrow = await this.escrowService.getEscrowStatus(escrowId);

    if (!escrow) {
      return {
        success: false,
        error: 'Escrow not found',
      };
    }

    return {
      success: true,
      escrow,
    };
  }

  /**
   * Get dispute details
   */
  @Get('disputes/:id')
  @UseGuards(JwtAuthGuard)
  async getDispute(@Param('id') disputeId: string) {
    const dispute = await this.escrowService.getDispute(disputeId);

    if (!dispute) {
      return {
        success: false,
        error: 'Dispute not found',
      };
    }

    return {
      success: true,
      dispute,
    };
  }
}
