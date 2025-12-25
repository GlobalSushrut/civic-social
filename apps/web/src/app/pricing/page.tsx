'use client';

import { useState } from 'react';
import { PricingTable, UpgradeModal } from '@/components/enterprise';
import styles from './pricing.module.css';

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const plans = [
    {
      id: 'community',
      name: 'Community',
      price: { monthly: 0, annual: 0 },
      description: 'Perfect for community groups',
      features: [
        'Unlimited members',
        'Basic group features',
        'Community support',
        '5GB storage',
        '1,000 API calls/month',
        'Open source data usage',
      ],
    },
    {
      id: 'star_business',
      name: 'Star Business',
      price: { monthly: 49.99, annual: 499.99 },
      description: 'Advanced features for business',
      popular: true,
      features: [
        'Everything in Community',
        'Custom branding & logo',
        'Advanced analytics dashboard',
        '100GB storage',
        '100,000 API calls/month',
        'API access & webhooks',
        'Priority support (24h response)',
        'ZK-proof privacy',
        'White label option',
        'Custom domain',
        'Bulk member operations',
        'Advanced moderation tools',
        'Email marketing',
        'Data export (GDPR compliant)',
      ],
    },
  ];

  const handleSelectPlan = (planId: string) => {
    setSelectedPlan(planId);
    setShowUpgradeModal(true);
  };

  const handleUpgrade = (planId: string, cycle: 'monthly' | 'annual') => {
    console.log('Upgrading to:', planId, cycle);
    // Handle upgrade logic
    setShowUpgradeModal(false);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Choose Your Plan</h1>
        <p className={styles.subtitle}>
          Start free, upgrade when you need more power
        </p>
      </div>

      <div className={styles.billingToggle}>
        <button
          className={`${styles.toggleButton} ${
            billingCycle === 'monthly' ? styles.active : ''
          }`}
          onClick={() => setBillingCycle('monthly')}
        >
          Monthly
        </button>
        <button
          className={`${styles.toggleButton} ${
            billingCycle === 'annual' ? styles.active : ''
          }`}
          onClick={() => setBillingCycle('annual')}
        >
          Annual
          <span className={styles.savingsBadge}>Save 17%</span>
        </button>
      </div>

      <PricingTable
        plans={plans}
        billingCycle={billingCycle}
        onSelectPlan={handleSelectPlan}
      />

      <div className={styles.faq}>
        <h2 className={styles.faqTitle}>Frequently Asked Questions</h2>
        <div className={styles.faqGrid}>
          <div className={styles.faqItem}>
            <h3>Can I switch plans anytime?</h3>
            <p>
              Yes, you can upgrade or downgrade your plan at any time. Changes are
              prorated based on your billing cycle.
            </p>
          </div>
          <div className={styles.faqItem}>
            <h3>What happens if I exceed my limits?</h3>
            <p>
              You'll receive notifications at 80% usage. Overages are charged at
              $0.001 per API call and $5 per GB of storage.
            </p>
          </div>
          <div className={styles.faqItem}>
            <h3>Is there a free trial?</h3>
            <p>
              Yes! Star Business comes with a 14-day free trial. No credit card
              required to start.
            </p>
          </div>
          <div className={styles.faqItem}>
            <h3>What payment methods do you accept?</h3>
            <p>
              We accept all major credit cards, debit cards, and ACH bank transfers
              via Stripe.
            </p>
          </div>
        </div>
      </div>

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        currentPlan="community"
        onUpgrade={handleUpgrade}
      />
    </div>
  );
}
