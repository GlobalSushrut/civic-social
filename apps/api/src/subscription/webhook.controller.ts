import {
  Controller,
  Post,
  Req,
  Res,
  Headers,
  RawBodyRequest,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { StripeWebhookService } from './stripe-webhook.service';

@Controller('webhooks')
export class WebhookController {
  constructor(private readonly webhookService: StripeWebhookService) {}

  /**
   * Stripe webhook endpoint
   * Receives events from Stripe for subscriptions, payments, etc.
   */
  @Post('stripe')
  @HttpCode(HttpStatus.OK)
  async handleStripeWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Res() res: Response,
    @Headers('stripe-signature') signature: string,
  ) {
    try {
      // Get raw body for signature verification
      const rawBody = req.rawBody || req.body;

      // Verify webhook signature
      const event = this.webhookService.verifyWebhookSignature(
        rawBody,
        signature,
      );

      // Process event asynchronously
      this.webhookService.handleWebhookEvent(event).catch((error) => {
        console.error('Error processing webhook:', error);
      });

      // Respond immediately to Stripe
      res.status(200).json({ received: true });
    } catch (error) {
      console.error('Webhook error:', error.message);
      res.status(400).json({ error: error.message });
    }
  }
}
