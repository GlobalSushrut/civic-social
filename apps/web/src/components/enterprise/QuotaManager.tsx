import React from 'react';
import { Card, Button } from '@/components/ui';
import { Progress } from '@/components/ui';
import styles from './QuotaManager.module.css';

interface QuotaManagerProps {
  current: number;
  limit: number;
  resetDate: Date;
}

export const QuotaManager: React.FC<QuotaManagerProps> = ({ current, limit, resetDate }) => {
  const percentage = (current / limit) * 100;

  return (
    <Card className={styles.container}>
      <h3>API Quota</h3>
      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.label}>Used</span>
          <span className={styles.value}>{current.toLocaleString()}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.label}>Limit</span>
          <span className={styles.value}>{limit.toLocaleString()}</span>
        </div>
      </div>
      <Progress value={percentage} className={styles.progress} />
      <div className={styles.reset}>
        Resets on {new Date(resetDate).toLocaleDateString()}
      </div>
      {percentage > 80 && (
        <Button variant="danger" className={styles.upgradeButton}>
          Upgrade Plan
        </Button>
      )}
    </Card>
  );
};
