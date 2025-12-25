import React from 'react';
import { Card } from '@/components/ui';
import { GaugeChart } from '@/components/charts';
import styles from './EngagementScoreCard.module.css';

interface EngagementScoreCardProps {
  score: number;
  breakdown: { posts: number; comments: number; reactions: number };
}

export const EngagementScoreCard: React.FC<EngagementScoreCardProps> = ({ score, breakdown }) => {
  return (
    <Card className={styles.container}>
      <h3>Engagement Score</h3>
      <GaugeChart value={score} max={100} size={200} />
      <div className={styles.breakdown}>
        <div className={styles.item}>
          <span className={styles.label}>Posts</span>
          <span className={styles.value}>{breakdown.posts}</span>
        </div>
        <div className={styles.item}>
          <span className={styles.label}>Comments</span>
          <span className={styles.value}>{breakdown.comments}</span>
        </div>
        <div className={styles.item}>
          <span className={styles.label}>Reactions</span>
          <span className={styles.value}>{breakdown.reactions}</span>
        </div>
      </div>
    </Card>
  );
};
