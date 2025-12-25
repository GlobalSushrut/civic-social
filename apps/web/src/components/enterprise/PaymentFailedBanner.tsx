import React from 'react';
import { Button } from '@/components/ui';
import styles from './PaymentFailedBanner.module.css';

interface PaymentFailedBannerProps {
  attemptCount: number;
  nextRetryDate?: Date;
  onUpdatePayment: () => void;
}

export const PaymentFailedBanner: React.FC<PaymentFailedBannerProps> = ({
  attemptCount,
  nextRetryDate,
  onUpdatePayment,
}) => {
  return (
    <div className={styles.banner}>
      <div className={styles.content}>
        <div className={styles.icon}>⚠️</div>
        <div className={styles.message}>
          <strong>Payment Failed</strong>
          <span className={styles.details}>
            We couldn't process your payment. Please update your payment method to
            avoid service interruption.
            {attemptCount > 1 && ` (Attempt ${attemptCount}/3)`}
          </span>
          {nextRetryDate && (
            <span className={styles.retry}>
              Next retry: {nextRetryDate.toLocaleDateString()}
            </span>
          )}
        </div>
      </div>
      <Button size="sm" variant="danger" onClick={onUpdatePayment}>
        Update Payment Method
      </Button>
    </div>
  );
};
