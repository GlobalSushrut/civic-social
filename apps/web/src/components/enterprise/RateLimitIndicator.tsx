import React from 'react';
import { Card, Progress, Badge } from '@/components/ui';
import styles from './RateLimitIndicator.module.css';

interface RateLimitIndicatorProps {
  current: number;
  limit: number;
  resetAt: Date;
  keyName?: string;
}

export const RateLimitIndicator: React.FC<RateLimitIndicatorProps> = ({
  current,
  limit,
  resetAt,
  keyName,
}) => {
  const percentage = (current / limit) * 100;
  const remaining = limit - current;

  const getVariant = () => {
    if (percentage >= 90) return 'danger';
    if (percentage >= 75) return 'warning';
    return 'success';
  };

  const getTimeUntilReset = () => {
    const now = new Date();
    const diff = resetAt.getTime() - now.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    return `${minutes}m`;
  };

  return (
    <Card className={styles.container}>
      <div className={styles.header}>
        <div>
          <h4 className={styles.title}>Rate Limit Status</h4>
          {keyName && <p className={styles.keyName}>{keyName}</p>}
        </div>
        <Badge variant={getVariant()}>
          {remaining.toLocaleString()} remaining
        </Badge>
      </div>

      <div className={styles.usage}>
        <div className={styles.usageText}>
          <span>
            {current.toLocaleString()} / {limit.toLocaleString()} requests
          </span>
          <span className={styles.percentage}>{percentage.toFixed(1)}%</span>
        </div>
        <Progress value={percentage} variant={getVariant()} />
      </div>

      <div className={styles.reset}>
        <span className={styles.resetIcon}>🔄</span>
        <span className={styles.resetText}>
          Resets in {getTimeUntilReset()}
        </span>
      </div>

      {percentage >= 90 && (
        <div className={styles.warning}>
          <span className={styles.warningIcon}>⚠️</span>
          <span>
            You're approaching your rate limit. Consider upgrading your plan or
            optimizing your API usage.
          </span>
        </div>
      )}
    </Card>
  );
};
