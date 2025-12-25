import React from 'react';
import { Button } from '@/components/ui';
import styles from './OverageAlert.module.css';

interface OverageAlertProps {
  overageAmount: number;
  usageType: 'api' | 'storage';
  onUpgrade: () => void;
}

export const OverageAlert: React.FC<OverageAlertProps> = ({
  overageAmount,
  usageType,
  onUpgrade,
}) => {
  const getMessage = () => {
    if (usageType === 'api') {
      return `You've exceeded your API call limit. Additional charges: $${overageAmount.toFixed(2)}`;
    }
    return `You've exceeded your storage limit. Additional charges: $${overageAmount.toFixed(2)}`;
  };

  return (
    <div className={styles.alert}>
      <div className={styles.content}>
        <div className={styles.icon}>⚠️</div>
        <div className={styles.message}>
          <strong>Usage Overage</strong>
          <span className={styles.details}>{getMessage()}</span>
        </div>
      </div>
      <div className={styles.actions}>
        <Button size="sm" variant="secondary" onClick={onUpgrade}>
          Upgrade Plan
        </Button>
      </div>
    </div>
  );
};
