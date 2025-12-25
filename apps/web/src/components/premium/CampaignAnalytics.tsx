import React from 'react';
import { Card } from '@/components/ui';
import { LineChart } from '@/components/charts';
import styles from './CampaignAnalytics.module.css';

interface CampaignAnalyticsProps {
  campaignId: string;
  stats: {
    sent: number;
    opened: number;
    clicked: number;
    unsubscribed: number;
  };
}

export const CampaignAnalytics: React.FC<CampaignAnalyticsProps> = ({ stats }) => {
  return (
    <Card className={styles.container}>
      <h3>Campaign Performance</h3>
      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.label}>Sent</span>
          <span className={styles.value}>{stats.sent}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.label}>Opened</span>
          <span className={styles.value}>{stats.opened}</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.label}>Clicked</span>
          <span className={styles.value}>{stats.clicked}</span>
        </div>
      </div>
    </Card>
  );
};
