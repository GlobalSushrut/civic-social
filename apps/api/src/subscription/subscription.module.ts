import { Module } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { BillingService } from './billing.service';
import { UsageTrackingService } from './usage-tracking.service';
import { StripeWebhookService } from './stripe-webhook.service';
import { SubscriptionController } from './subscription.controller';
import { WebhookController } from './webhook.controller';

@Module({
  controllers: [SubscriptionController, WebhookController],
  providers: [
    SubscriptionService,
    BillingService,
    UsageTrackingService,
    StripeWebhookService,
  ],
  exports: [
    SubscriptionService,
    BillingService,
    UsageTrackingService,
  ],
})
export class SubscriptionModule {}
