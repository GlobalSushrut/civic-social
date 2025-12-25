import React from 'react';
import { Card, Button, Badge } from '@/components/ui';
import styles from './PricingTable.module.css';

interface PricingPlan {
  id: string;
  name: string;
  price: {
    monthly: number;
    annual: number;
  };
  description: string;
  features: string[];
  popular?: boolean;
  current?: boolean;
}

interface PricingTableProps {
  plans: PricingPlan[];
  billingCycle: 'monthly' | 'annual';
  onSelectPlan: (planId: string) => void;
  currentPlan?: string;
}

export const PricingTable: React.FC<PricingTableProps> = ({
  plans,
  billingCycle,
  onSelectPlan,
  currentPlan,
}) => {
  const getPrice = (plan: PricingPlan) => {
    return billingCycle === 'monthly' ? plan.price.monthly : plan.price.annual;
  };

  const getSavings = (plan: PricingPlan) => {
    if (billingCycle === 'annual') {
      const monthlyCost = plan.price.monthly * 12;
      const annualCost = plan.price.annual;
      const savings = monthlyCost - annualCost;
      const percentage = Math.round((savings / monthlyCost) * 100);
      return { amount: savings, percentage };
    }
    return null;
  };

  return (
    <div className={styles.container}>
      <div className={styles.plansGrid}>
        {plans.map((plan) => {
          const price = getPrice(plan);
          const savings = getSavings(plan);
          const isCurrent = currentPlan === plan.id;

          return (
            <Card
              key={plan.id}
              className={`${styles.planCard} ${plan.popular ? styles.popular : ''} ${
                isCurrent ? styles.current : ''
              }`}
            >
              {plan.popular && (
                <div className={styles.popularBadge}>
                  <Badge variant="info">Most Popular</Badge>
                </div>
              )}

              {isCurrent && (
                <div className={styles.currentBadge}>
                  <Badge variant="success">Current Plan</Badge>
                </div>
              )}

              <div className={styles.planHeader}>
                <h3 className={styles.planName}>{plan.name}</h3>
                <p className={styles.planDescription}>{plan.description}</p>
              </div>

              <div className={styles.planPricing}>
                <div className={styles.price}>
                  <span className={styles.currency}>$</span>
                  <span className={styles.amount}>{price}</span>
                  <span className={styles.period}>
                    /{billingCycle === 'monthly' ? 'mo' : 'yr'}
                  </span>
                </div>

                {savings && (
                  <div className={styles.savings}>
                    Save ${savings.amount} ({savings.percentage}%)
                  </div>
                )}
              </div>

              <div className={styles.planFeatures}>
                {plan.features.map((feature, index) => (
                  <div key={index} className={styles.feature}>
                    <span className={styles.checkmark}>✓</span>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <div className={styles.planAction}>
                {isCurrent ? (
                  <Button fullWidth disabled>
                    Current Plan
                  </Button>
                ) : (
                  <Button
                    fullWidth
                    variant={plan.popular ? 'primary' : 'secondary'}
                    onClick={() => onSelectPlan(plan.id)}
                  >
                    {price === 0 ? 'Get Started' : 'Upgrade'}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
