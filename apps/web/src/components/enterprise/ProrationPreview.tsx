import React from 'react';
import { Card } from '@/components/ui';
import styles from './ProrationPreview.module.css';

interface ProrationPreviewProps {
  currentPlan: string;
  newPlan: string;
  currentPrice: number;
  newPrice: number;
  daysRemaining: number;
  totalDays: number;
}

export const ProrationPreview: React.FC<ProrationPreviewProps> = ({
  currentPlan,
  newPlan,
  currentPrice,
  newPrice,
  daysRemaining,
  totalDays,
}) => {
  const unusedCredit = (currentPrice / totalDays) * daysRemaining;
  const newCharge = (newPrice / totalDays) * daysRemaining;
  const prorationAmount = newCharge - unusedCredit;

  return (
    <Card className={styles.container}>
      <h4 className={styles.title}>Proration Preview</h4>

      <div className={styles.breakdown}>
        <div className={styles.item}>
          <span className={styles.itemLabel}>Current Plan</span>
          <span className={styles.itemValue}>{currentPlan}</span>
        </div>

        <div className={styles.item}>
          <span className={styles.itemLabel}>New Plan</span>
          <span className={styles.itemValue}>{newPlan}</span>
        </div>

        <div className={styles.divider} />

        <div className={styles.item}>
          <span className={styles.itemLabel}>
            Unused time credit ({daysRemaining} days)
          </span>
          <span className={styles.itemValue}>
            -${unusedCredit.toFixed(2)}
          </span>
        </div>

        <div className={styles.item}>
          <span className={styles.itemLabel}>
            New plan charge ({daysRemaining} days)
          </span>
          <span className={styles.itemValue}>
            ${newCharge.toFixed(2)}
          </span>
        </div>

        <div className={styles.divider} />

        <div className={styles.total}>
          <span className={styles.totalLabel}>Amount due today</span>
          <span className={styles.totalValue}>
            ${Math.max(0, prorationAmount).toFixed(2)}
          </span>
        </div>
      </div>

      <div className={styles.note}>
        <span className={styles.noteIcon}>ℹ️</span>
        <span className={styles.noteText}>
          Your next billing date remains unchanged. You'll be charged the full
          amount for the new plan on your next billing cycle.
        </span>
      </div>
    </Card>
  );
};
