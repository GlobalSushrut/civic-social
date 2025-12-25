import React from 'react';
import { Card } from '@/components/ui';
import { HeatmapChart } from '@/components/charts';
import styles from './PostingTimeOptimizer.module.css';

export const PostingTimeOptimizer: React.FC = () => {
  const data = Array(7).fill(0).map(() => Array(24).fill(0).map(() => Math.floor(Math.random() * 100)));
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const hours = Array(24).fill(0).map((_, i) => `${i}:00`);

  return (
    <Card className={styles.container}>
      <h3>Best Time to Post</h3>
      <p className={styles.subtitle}>Based on member activity patterns</p>
      <HeatmapChart data={data} xLabels={hours} yLabels={days} />
    </Card>
  );
};
