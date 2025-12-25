import React from 'react';
import { Card, Badge } from '@/components/ui';
import styles from './SLAIndicator.module.css';

interface SLAIndicatorProps {
  responseTime: number;
  target: number;
}

export const SLAIndicator: React.FC<SLAIndicatorProps> = ({ responseTime, target }) => {
  const percentage = (responseTime / target) * 100;
  const status = percentage <= 100 ? 'success' : 'warning';

  return (
    <Card className={styles.container}>
      <h4>Response Time SLA</h4>
      <div className={styles.stats}>
        <div>
          <span className={styles.label}>Current</span>
          <span className={styles.value}>{responseTime}h</span>
        </div>
        <div>
          <span className={styles.label}>Target</span>
          <span className={styles.value}>{target}h</span>
        </div>
      </div>
      <Badge variant={status}>{percentage.toFixed(0)}% of target</Badge>
    </Card>
  );
};
