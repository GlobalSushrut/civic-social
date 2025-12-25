import React, { useState } from 'react';
import { Modal, Button, Badge } from '@/components/ui';
import { PricingTable } from './PricingTable';
import styles from './UpgradeModal.module.css';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPlan: string;
  onUpgrade: (planId: string, billingCycle: 'monthly' | 'annual') => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  isOpen,
  onClose,
  currentPlan,
  onUpgrade,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const plans = [
    {
      id: 'community',
      name: 'Community',
      price: { monthly: 0, annual: 0 },
      description: 'Free forever for community groups',
      features: [
        'Unlimited members',
        'Basic features',
        'Community support',
        '5GB storage',
        '1,000 API calls/month',
      ],
    },
    {
      id: 'star_business',
      name: 'Star Business',
      price: { monthly: 49.99, annual: 499.99 },
      description: 'Advanced features for business groups',
      popular: true,
      features: [
        'Everything in Community',
        'Custom branding',
        'Advanced analytics',
        '100GB storage',
        '100,000 API calls/month',
        'API access & webhooks',
        'Priority support',
        'ZK-proof privacy',
      ],
    },
  ];

  const handleSelectPlan = (planId: string) => {
    setSelectedPlan(planId);
  };

  const handleConfirm = () => {
    if (selectedPlan) {
      onUpgrade(selectedPlan, billingCycle);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Upgrade Your Plan"
      size="xl"
    >
      <div className={styles.content}>
        <div className={styles.billingToggle}>
          <span className={styles.toggleLabel}>Billing Cycle:</span>
          <div className={styles.toggleButtons}>
            <Button
              size="sm"
              variant={billingCycle === 'monthly' ? 'primary' : 'secondary'}
              onClick={() => setBillingCycle('monthly')}
            >
              Monthly
            </Button>
            <Button
              size="sm"
              variant={billingCycle === 'annual' ? 'primary' : 'secondary'}
              onClick={() => setBillingCycle('annual')}
            >
              Annual
              <Badge variant="success" className={styles.savingsBadge}>
                Save 17%
              </Badge>
            </Button>
          </div>
        </div>

        <PricingTable
          plans={plans}
          billingCycle={billingCycle}
          onSelectPlan={handleSelectPlan}
          currentPlan={currentPlan}
        />

        {selectedPlan && selectedPlan !== currentPlan && (
          <div className={styles.confirmSection}>
            <div className={styles.confirmInfo}>
              <h4>Confirm Upgrade</h4>
              <p>
                You're upgrading to{' '}
                <strong>{plans.find((p) => p.id === selectedPlan)?.name}</strong>{' '}
                ({billingCycle} billing)
              </p>
              <p className={styles.proration}>
                You'll be charged a prorated amount for the remainder of your
                current billing period.
              </p>
            </div>

            <div className={styles.confirmActions}>
              <Button variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={handleConfirm}>Confirm Upgrade</Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
