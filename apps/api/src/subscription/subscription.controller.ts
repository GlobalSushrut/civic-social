import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { BillingService } from './billing.service';
import { UsageTrackingService } from './usage-tracking.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('subscription')
export class SubscriptionController {
  constructor(
    private readonly subscriptionService: SubscriptionService,
    private readonly billingService: BillingService,
    private readonly usageTrackingService: UsageTrackingService,
  ) {}

  /**
   * Get all available plans
   */
  @Get('plans')
  async getPlans() {
    const plans = await this.subscriptionService.getPlans();
    return {
      success: true,
      plans,
    };
  }

  /**
   * Create subscription
   */
  @Post('create')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async createSubscription(
    @Req() req: any,
    @Body()
    body: {
      groupId: string;
      planId: string;
      billingCycle: 'monthly' | 'annual';
      paymentMethodId: string;
      billingEmail: string;
      trialDays?: number;
    },
  ) {
    try {
      const subscription = await this.subscriptionService.createSubscription(body);

      return {
        success: true,
        subscription,
        message: 'Subscription created successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Update subscription (upgrade/downgrade)
   */
  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async updateSubscription(
    @Param('id') subscriptionId: string,
    @Body()
    body: {
      newPlanId: string;
      billingCycle?: 'monthly' | 'annual';
    },
  ) {
    try {
      // Calculate proration first
      const proration = await this.subscriptionService.calculateProration({
        subscriptionId,
        newPlanId: body.newPlanId,
        billingCycle: body.billingCycle || 'monthly',
      });

      const subscription = await this.subscriptionService.updateSubscription({
        subscriptionId,
        newPlanId: body.newPlanId,
        billingCycle: body.billingCycle,
      });

      return {
        success: true,
        subscription,
        proration,
        message: 'Subscription updated successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Cancel subscription
   */
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async cancelSubscription(
    @Param('id') subscriptionId: string,
    @Body() body: { immediately?: boolean; reason?: string },
  ) {
    try {
      const subscription = await this.subscriptionService.cancelSubscription({
        subscriptionId,
        immediately: body.immediately,
        reason: body.reason,
      });

      return {
        success: true,
        subscription,
        message: body.immediately
          ? 'Subscription canceled immediately'
          : 'Subscription will cancel at period end',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Reactivate subscription
   */
  @Post(':id/reactivate')
  @UseGuards(JwtAuthGuard)
  async reactivateSubscription(@Param('id') subscriptionId: string) {
    try {
      const subscription = await this.subscriptionService.reactivateSubscription(
        subscriptionId,
      );

      return {
        success: true,
        subscription,
        message: 'Subscription reactivated successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Get subscription details
   */
  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getSubscription(@Param('id') subscriptionId: string) {
    const subscription = await this.subscriptionService.getSubscription(
      subscriptionId,
    );

    if (!subscription) {
      return {
        success: false,
        error: 'Subscription not found',
      };
    }

    return {
      success: true,
      subscription,
    };
  }

  /**
   * Get usage metrics
   */
  @Get(':groupId/usage')
  @UseGuards(JwtAuthGuard)
  async getUsage(@Param('groupId') groupId: string) {
    const usage = await this.usageTrackingService.getUsage(groupId);
    const percentage = await this.usageTrackingService.getUsagePercentage(groupId);
    const overage = await this.usageTrackingService.calculateOverage(groupId);

    return {
      success: true,
      usage,
      percentage,
      overage,
    };
  }

  /**
   * Get usage analytics
   */
  @Get(':groupId/analytics')
  @UseGuards(JwtAuthGuard)
  async getAnalytics(
    @Param('groupId') groupId: string,
    @Body() body: { days?: number },
  ) {
    const analytics = await this.usageTrackingService.getAnalytics(
      groupId,
      body.days || 30,
    );

    return {
      success: true,
      analytics,
    };
  }

  /**
   * Export usage data
   */
  @Get(':groupId/export')
  @UseGuards(JwtAuthGuard)
  async exportUsage(
    @Param('groupId') groupId: string,
    @Body() body: { format?: 'json' | 'csv' },
  ) {
    const data = await this.usageTrackingService.exportUsage(
      groupId,
      body.format || 'json',
    );

    return {
      success: true,
      data,
      format: body.format || 'json',
    };
  }

  /**
   * Add payment method
   */
  @Post('payment-methods')
  @UseGuards(JwtAuthGuard)
  async addPaymentMethod(
    @Body()
    body: {
      customerId: string;
      paymentMethodId: string;
      setAsDefault?: boolean;
    },
  ) {
    try {
      const paymentMethod = await this.billingService.addPaymentMethod(body);

      return {
        success: true,
        paymentMethod,
        message: 'Payment method added successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * List payment methods
   */
  @Get('payment-methods/:customerId')
  @UseGuards(JwtAuthGuard)
  async listPaymentMethods(@Param('customerId') customerId: string) {
    const paymentMethods = await this.billingService.listPaymentMethods(
      customerId,
    );

    return {
      success: true,
      paymentMethods,
    };
  }

  /**
   * Remove payment method
   */
  @Delete('payment-methods/:id')
  @UseGuards(JwtAuthGuard)
  async removePaymentMethod(@Param('id') paymentMethodId: string) {
    try {
      await this.billingService.removePaymentMethod(paymentMethodId);

      return {
        success: true,
        message: 'Payment method removed successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Get invoices
   */
  @Get('invoices/:customerId')
  @UseGuards(JwtAuthGuard)
  async getInvoices(
    @Param('customerId') customerId: string,
    @Body() body: { limit?: number },
  ) {
    const invoices = await this.billingService.listInvoices(
      customerId,
      body.limit || 10,
    );

    return {
      success: true,
      invoices,
    };
  }

  /**
   * Get invoice detail
   */
  @Get('invoice/:id')
  @UseGuards(JwtAuthGuard)
  async getInvoice(@Param('id') invoiceId: string) {
    const invoice = await this.billingService.getInvoice(invoiceId);

    return {
      success: true,
      invoice,
    };
  }

  /**
   * Get upcoming invoice
   */
  @Get(':subscriptionId/upcoming-invoice')
  @UseGuards(JwtAuthGuard)
  async getUpcomingInvoice(@Param('subscriptionId') subscriptionId: string) {
    const invoice = await this.billingService.getUpcomingInvoice(subscriptionId);

    return {
      success: true,
      invoice,
    };
  }

  /**
   * Process refund
   */
  @Post('refund')
  @UseGuards(JwtAuthGuard)
  async processRefund(
    @Body()
    body: {
      paymentIntentId: string;
      amount?: number;
      reason?: 'duplicate' | 'fraudulent' | 'requested_by_customer';
    },
  ) {
    try {
      const refund = await this.billingService.processRefund(body);

      return {
        success: true,
        refund,
        message: 'Refund processed successfully',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
}
