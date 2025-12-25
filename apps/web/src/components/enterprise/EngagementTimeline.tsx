import React from 'react';
import { Card } from '@/components/ui';
import { AreaChart } from '@/components/charts';
import styles from './EngagementTimeline.module.css';

interface EngagementTimelineProps {
  data: Array<{ date: string; posts: number; comments: number; reactions: number }>;
}

export const EngagementTimeline: React.FC<EngagementTimelineProps> = ({ data }) => {
  return (
    <Card className={styles.container}>
      <h3>Engagement Over Time</h3>
      <AreaChart
        data={data.map(d => ({
          label: d.date,
          value: d.posts + d.comments + d.reactions,
        }))}
        height={300}
      />
    </Card>
  );
};
