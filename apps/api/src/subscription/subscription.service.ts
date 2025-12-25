import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Stripe from 'stripe';

/**
 * Business Subscription Service
 * Handles subscription creation, upgrades, downgrades, and cancellations
 */

export interface SubscriptionPlan {
  id: string;
  name: string;
  tier: 'community' | 'star_business';
  monthlyPrice: number;
  annualPrice: number;
  features: string[];
  limits: {
    members: number;
    storage: number; // GB
    apiCalls: number; // per month
    customBranding: boolean;
    analytics: boolean;
    prioritySupport: boolean;
  };
}

export interface Subscription {
  id: string;
  groupId: string;
  planId: string;
  status: 'trial' | 'active' | 'past_due' | 'canceled' | 'suspended';
  billingCycle: 'monthly' | 'annual';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  trialEnd?: Date;
  cancelAtPeriodEnd: boolean;
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class SubscriptionService {
  private stripe: Stripe;
  private plans: Map<string, SubscriptionPlan> = new Map();

  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
      apiVersion: '2023-10-16',
    });
    this.initializePlans();
  }

  /**
   * Initialize subscription plans
   */
  private initializePlans() {
    const communityPlan: SubscriptionPlan = {
      id: 'community',
      name: 'Community',
      tier: 'community',
      monthlyPrice: 0,
      annualPrice: 0,
      features: [
        'Unlimited members',
        'Basic features',
        'Community support',
        'Open source data usage',
      ],
      limits: {
        members: -1, // unlimited
        storage: 5, // 5GB
        apiCalls: 1000,
        customBranding: false,
        analytics: false,
        prioritySupport: false,
      },
    };

    const businessPlan: SubscriptionPlan = {
      id: 'star_business',
      name: 'Star Business',
      tier: 'star_business',
      monthlyPrice: 49.99,
      annualPrice: 499.99, // ~17% discount
      features: [
        'All community features',
        'Custom branding',
        'Advanced analytics',
        'API access',
        'Priority support',
        'ZK-proof privacy',
        'White label option',
        'Custom domain',
      ],
      limits: {
        members: -1,
        storage: 100, // 100GB
        apiCalls: 100000,
        customBranding: true,
        analytics: true,
        prioritySupport: true,
      },
    };

    this.plans.set('community', communityPlan);
    this.plans.set('star_business', businessPlan);
  }

  /**
   * Get all available plans
   */
  async getPlans(): Promise<SubscriptionPlan[]> {
    return Array.from(this.plans.values());
  }

  /**
   * Get plan by ID
   */
  async getPlan(planId: string): Promise<SubscriptionPlan | null> {
    return this.plans.get(planId) || null;
  }

  /**
   * Create subscription with trial
   */
  async createSubscription(data: {
    groupId: string;
    planId: string;
    billingCycle: 'monthly' | 'annual';
    paymentMethodId: string;
    billingEmail: string;
    trialDays?: number;
  }): Promise<Subscription> {
    const plan = this.plans.get(data.planId);
    if (!plan) {
      throw new Error('Invalid plan');
    }

    // Create Stripe customer
    const customer = await this.stripe.customers.create({
      email: data.billingEmail,
      payment_method: data.paymentMethodId,
      invoice_settings: {
        default_payment_method: data.paymentMethodId,
      },
      metadata: {
        groupId: data.groupId,
      },
    });

    // Create Stripe price
    const price =
      data.billingCycle === 'monthly'
        ? plan.monthlyPrice
        : plan.annualPrice;

    // Create subscription
    const stripeSubscription = await this.stripe.subscriptions.create({
      customer: customer.id,
      items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: plan.name,
              description: `${plan.name} - ${data.billingCycle}`,
            },
            unit_amount: Math.round(price * 100), // cents
            recurring: {
              interval: data.billingCycle === 'monthly' ? 'month' : 'year',
            },
          } as any,
        },
      ],
      trial_period_days: data.trialDays || 14,
      payment_behavior: 'default_incomplete',
      payment_settings: { save_default_payment_method: 'on_subscription' },
      expand: ['latest_invoice.payment_intent'],
    });

    const subscription: Subscription = {
      id: this.generateId(),
      groupId: data.groupId,
      planId: data.planId,
      status: 'trial',
      billingCycle: data.billingCycle,
      currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
      currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
      trialEnd: stripeSubscription.trial_end
        ? new Date(stripeSubscription.trial_end * 1000)
        : undefined,
      cancelAtPeriodEnd: false,
      stripeCustomerId: customer.id,
      stripeSubscriptionId: stripeSubscription.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return subscription;
  }

  /**
   * Upgrade/downgrade subscription
   */
  async updateSubscription(data: {
    subscriptionId: string;
    newPlanId: string;
    billingCycle?: 'monthly' | 'annual';
    prorationBehavior?: 'create_prorations' | 'none' | 'always_invoice';
  }): Promise<Subscription> {
    const newPlan = this.plans.get(data.newPlanId);
    if (!newPlan) {
      throw new Error('Invalid plan');
    }

    const price =
      data.billingCycle === 'monthly'
        ? newPlan.monthlyPrice
        : newPlan.annualPrice;

    const stripeSubscription = await this.stripe.subscriptions.update(
      data.subscriptionId,
      {
        items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: newPlan.name,
              },
              unit_amount: Math.round(price * 100),
              recurring: {
                interval: data.billingCycle === 'monthly' ? 'month' : 'year',
              },
            } as any,
          },
        ],
        proration_behavior: data.prorationBehavior || 'create_prorations',
      },
    );

    const subscription: Subscription = {
      id: this.generateId(),
      groupId: '', // Would be fetched from DB
      planId: data.newPlanId,
      status: stripeSubscription.status as any,
      billingCycle: data.billingCycle || 'monthly',
      currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
      currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
      cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
      stripeCustomerId: stripeSubscription.customer as string,
      stripeSubscriptionId: stripeSubscription.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return subscription;
  }

  /**
   * Cancel subscription
   */
  async cancelSubscription(data: {
    subscriptionId: string;
    immediately?: boolean;
    reason?: string;
  }): Promise<Subscription> {
    const stripeSubscription = data.immediately
      ? await this.stripe.subscriptions.cancel(data.subscriptionId)
      : await this.stripe.subscriptions.update(data.subscriptionId, {
          cancel_at_period_end: true,
          cancellation_details: {
            comment: data.reason,
          },
        });

    const subscription: Subscription = {
      id: this.generateId(),
      groupId: '',
      planId: '',
      status: stripeSubscription.status as any,
      billingCycle: 'monthly',
      currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
      currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
      cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
      stripeCustomerId: stripeSubscription.customer as string,
      stripeSubscriptionId: stripeSubscription.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return subscription;
  }

  /**
   * Reactivate canceled subscription
   */
  async reactivateSubscription(subscriptionId: string): Promise<Subscription> {
    const stripeSubscription = await this.stripe.subscriptions.update(
      subscriptionId,
      {
        cancel_at_period_end: false,
      },
    );

    const subscription: Subscription = {
      id: this.generateId(),
      groupId: '',
      planId: '',
      status: stripeSubscription.status as any,
      billingCycle: 'monthly',
      currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
      currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
      cancelAtPeriodEnd: false,
      stripeCustomerId: stripeSubscription.customer as string,
      stripeSubscriptionId: stripeSubscription.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return subscription;
  }

  /**
   * Get subscription details
   */
  async getSubscription(subscriptionId: string): Promise<Subscription | null> {
    try {
      const stripeSubscription = await this.stripe.subscriptions.retrieve(
        subscriptionId,
      );

      const subscription: Subscription = {
        id: this.generateId(),
        groupId: '',
        planId: '',
        status: stripeSubscription.status as any,
        billingCycle: 'monthly',
        currentPeriodStart: new Date(stripeSubscription.current_period_start * 1000),
        currentPeriodEnd: new Date(stripeSubscription.current_period_end * 1000),
        trialEnd: stripeSubscription.trial_end
          ? new Date(stripeSubscription.trial_end * 1000)
          : undefined,
        cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
        stripeCustomerId: stripeSubscription.customer as string,
        stripeSubscriptionId: stripeSubscription.id,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      return subscription;
    } catch (error) {
      return null;
    }
  }

  /**
   * Calculate proration amount
   */
  async calculateProration(data: {
    subscriptionId: string;
    newPlanId: string;
    billingCycle: 'monthly' | 'annual';
  }): Promise<{ amount: number; currency: string }> {
    const newPlan = this.plans.get(data.newPlanId);
    if (!newPlan) {
      throw new Error('Invalid plan');
    }

    const price =
      data.billingCycle === 'monthly'
        ? newPlan.monthlyPrice
        : newPlan.annualPrice;

    // Get upcoming invoice to see proration
    const upcomingInvoice = await this.stripe.invoices.retrieveUpcoming({
      subscription: data.subscriptionId,
      subscription_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: newPlan.name,
            },
            unit_amount: Math.round(price * 100),
            recurring: {
              interval: data.billingCycle === 'monthly' ? 'month' : 'year',
            },
          } as any,
        },
      ],
    } as any);

    return {
      amount: upcomingInvoice.amount_due / 100,
      currency: upcomingInvoice.currency,
    };
  }

  /**
   * Check if group has access to feature
   */
  async hasFeatureAccess(
    groupId: string,
    feature: keyof SubscriptionPlan['limits'],
  ): Promise<boolean> {
    // In production, fetch subscription from database
    // For now, return based on plan
    const plan = this.plans.get('star_business');
    return Boolean(plan?.limits[feature]);
  }

  /**
   * Get usage limits for group
   */
  async getUsageLimits(groupId: string): Promise<SubscriptionPlan['limits']> {
    // In production, fetch from database
    const plan = this.plans.get('community');
    return plan!.limits;
  }

  private generateId(): string {
    return `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
