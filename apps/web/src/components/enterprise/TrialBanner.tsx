import React from 'react';
import { Button } from '@/components/ui';
import styles from './TrialBanner.module.css';

interface TrialBannerProps {
  trialEndsAt: Date;
  onUpgrade: () => void;
}

export const TrialBanner: React.FC<TrialBannerProps> = ({
  trialEndsAt,
  onUpgrade,
}) => {
  const getDaysRemaining = () => {
    const now = new Date();
    const diff = trialEndsAt.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const daysRemaining = getDaysRemaining();

  if (daysRemaining <= 0) {
    return null;
  }

  const getUrgencyLevel = () => {
    if (daysRemaining <= 3) return 'critical';
    if (daysRemaining <= 7) return 'warning';
    return 'info';
  };

  const urgency = getUrgencyLevel();

  return (
    <div className={`${styles.banner} ${styles[urgency]}`}>
      <div className={styles.content}>
        <div className={styles.icon}>
          {urgency === 'critical' ? '⚠️' : urgency === 'warning' ? '⏰' : 'ℹ️'}
        </div>
        <div className={styles.message}>
          <strong>
            {daysRemaining === 1
              ? 'Last day of trial!'
              : `${daysRemaining} days left in your trial`}
          </strong>
          <span className={styles.subMessage}>
            Upgrade now to continue using premium features
          </span>
        </div>
      </div>
      <Button size="sm" onClick={onUpgrade}>
        Upgrade Now
      </Button>
    </div>
  );
};
