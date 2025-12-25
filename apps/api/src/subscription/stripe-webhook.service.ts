import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';

/**
 * Stripe Webhook Handler
 * Processes Stripe webhook events for subscriptions, payments, and invoices
 */

@Injectable()
export class StripeWebhookService {
  private stripe: Stripe;
  private webhookSecret: string;

  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
      apiVersion: '2023-10-16',
    });
    this.webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';
  }

  /**
   * Verify webhook signature
   */
  verifyWebhookSignature(
    payload: string | Buffer,
    signature: string,
  ): Stripe.Event {
    try {
      return this.stripe.webhooks.constructEvent(
        payload,
        signature,
        this.webhookSecret,
      );
    } catch (error) {
      throw new Error(`Webhook signature verification failed: ${error.message}`);
    }
  }

  /**
   * Handle webhook event
   */
  async handleWebhookEvent(event: Stripe.Event): Promise<void> {
    console.log(`Processing webhook event: ${event.type}`);

    switch (event.type) {
      // Subscription events
      case 'customer.subscription.created':
        await this.handleSubscriptionCreated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.updated':
        await this.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.trial_will_end':
        await this.handleTrialWillEnd(event.data.object as Stripe.Subscription);
        break;

      // Invoice events
      case 'invoice.created':
        await this.handleInvoiceCreated(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.paid':
        await this.handleInvoicePaid(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.payment_failed':
        await this.handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.finalized':
        await this.handleInvoiceFinalized(event.data.object as Stripe.Invoice);
        break;

      // Payment events
      case 'payment_intent.succeeded':
        await this.handlePaymentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;

      case 'payment_intent.payment_failed':
        await this.handlePaymentFailed(event.data.object as Stripe.PaymentIntent);
        break;

      // Customer events
      case 'customer.created':
        await this.handleCustomerCreated(event.data.object as Stripe.Customer);
        break;

      case 'customer.updated':
        await this.handleCustomerUpdated(event.data.object as Stripe.Customer);
        break;

      case 'customer.deleted':
        await this.handleCustomerDeleted(event.data.object as Stripe.Customer);
        break;

      // Payment method events
      case 'payment_method.attached':
        await this.handlePaymentMethodAttached(event.data.object as Stripe.PaymentMethod);
        break;

      case 'payment_method.detached':
        await this.handlePaymentMethodDetached(event.data.object as Stripe.PaymentMethod);
        break;

      // Charge events
      case 'charge.succeeded':
        await this.handleChargeSucceeded(event.data.object as Stripe.Charge);
        break;

      case 'charge.failed':
        await this.handleChargeFailed(event.data.object as Stripe.Charge);
        break;

      case 'charge.refunded':
        await this.handleChargeRefunded(event.data.object as Stripe.Charge);
        break;

      // Dispute events
      case 'charge.dispute.created':
        await this.handleDisputeCreated(event.data.object as Stripe.Dispute);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
  }

  /**
   * Subscription created
   */
  private async handleSubscriptionCreated(subscription: Stripe.Subscription): Promise<void> {
    console.log(`Subscription created: ${subscription.id}`);
    
    // Update database with subscription details
    // Send welcome email
    // Grant access to features
  }

  /**
   * Subscription updated
   */
  private async handleSubscriptionUpdated(subscription: Stripe.Subscription): Promise<void> {
    console.log(`Subscription updated: ${subscription.id}`);
    
    // Update database
    // Handle plan changes
    // Update feature access
  }

  /**
   * Subscription deleted/canceled
   */
  private async handleSubscriptionDeleted(subscription: Stripe.Subscription): Promise<void> {
    console.log(`Subscription deleted: ${subscription.id}`);
    
    // Update database
    // Revoke feature access
    // Send cancellation email
    // Archive data if needed
  }

  /**
   * Trial will end soon
   */
  private async handleTrialWillEnd(subscription: Stripe.Subscription): Promise<void> {
    console.log(`Trial ending soon: ${subscription.id}`);
    
    // Send reminder email
    // Prompt to add payment method
  }

  /**
   * Invoice created
   */
  private async handleInvoiceCreated(invoice: Stripe.Invoice): Promise<void> {
    console.log(`Invoice created: ${invoice.id}`);
    
    // Store invoice in database
  }

  /**
   * Invoice paid successfully
   */
  private async handleInvoicePaid(invoice: Stripe.Invoice): Promise<void> {
    console.log(`Invoice paid: ${invoice.id}`);
    
    // Update subscription status
    // Send receipt email
    // Grant/extend access
  }

  /**
   * Invoice payment failed
   */
  private async handleInvoicePaymentFailed(invoice: Stripe.Invoice): Promise<void> {
    console.log(`Invoice payment failed: ${invoice.id}`);
    
    // Send payment failed email
    // Start dunning process
    // Suspend access if needed
  }

  /**
   * Invoice finalized
   */
  private async handleInvoiceFinalized(invoice: Stripe.Invoice): Promise<void> {
    console.log(`Invoice finalized: ${invoice.id}`);
    
    // Send invoice to customer
  }

  /**
   * Payment succeeded
   */
  private async handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    console.log(`Payment succeeded: ${paymentIntent.id}`);
    
    // Update payment status
    // Send confirmation
  }

  /**
   * Payment failed
   */
  private async handlePaymentFailed(paymentIntent: Stripe.PaymentIntent): Promise<void> {
    console.log(`Payment failed: ${paymentIntent.id}`);
    
    // Notify customer
    // Retry logic
  }

  /**
   * Customer created
   */
  private async handleCustomerCreated(customer: Stripe.Customer): Promise<void> {
    console.log(`Customer created: ${customer.id}`);
    
    // Store customer in database
  }

  /**
   * Customer updated
   */
  private async handleCustomerUpdated(customer: Stripe.Customer): Promise<void> {
    console.log(`Customer updated: ${customer.id}`);
    
    // Update customer info in database
  }

  /**
   * Customer deleted
   */
  private async handleCustomerDeleted(customer: Stripe.Customer): Promise<void> {
    console.log(`Customer deleted: ${customer.id}`);
    
    // Clean up customer data
  }

  /**
   * Payment method attached
   */
  private async handlePaymentMethodAttached(paymentMethod: Stripe.PaymentMethod): Promise<void> {
    console.log(`Payment method attached: ${paymentMethod.id}`);
    
    // Store payment method
  }

  /**
   * Payment method detached
   */
  private async handlePaymentMethodDetached(paymentMethod: Stripe.PaymentMethod): Promise<void> {
    console.log(`Payment method detached: ${paymentMethod.id}`);
    
    // Remove payment method
  }

  /**
   * Charge succeeded
   */
  private async handleChargeSucceeded(charge: Stripe.Charge): Promise<void> {
    console.log(`Charge succeeded: ${charge.id}`);
    
    // Record transaction
  }

  /**
   * Charge failed
   */
  private async handleChargeFailed(charge: Stripe.Charge): Promise<void> {
    console.log(`Charge failed: ${charge.id}`);
    
    // Handle failure
  }

  /**
   * Charge refunded
   */
  private async handleChargeRefunded(charge: Stripe.Charge): Promise<void> {
    console.log(`Charge refunded: ${charge.id}`);
    
    // Process refund
    // Update records
  }

  /**
   * Dispute created
   */
  private async handleDisputeCreated(dispute: Stripe.Dispute): Promise<void> {
    console.log(`Dispute created: ${dispute.id}`);
    
    // Alert admin
    // Gather evidence
  }
}
