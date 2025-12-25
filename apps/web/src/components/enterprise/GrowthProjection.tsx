import React from 'react';
import { Card } from '@/components/ui';
import { AreaChart } from '@/components/charts';
import styles from './GrowthProjection.module.css';

interface GrowthProjectionProps {
  historical: Array<{ date: string; value: number }>;
  projected: Array<{ date: string; value: number }>;
}

export const GrowthProjection: React.FC<GrowthProjectionProps> = ({ historical, projected }) => {
  const combined = [...historical, ...projected];
  return (
    <Card className={styles.container}>
      <h3>Growth Projection</h3>
      <p className={styles.subtitle}>Forecasted member growth</p>
      <AreaChart data={combined.map(d => ({ label: d.date, value: d.value }))} height={300} />
      <div className={styles.legend}>
        <div className={styles.legendItem}>
          <div className={styles.dot} style={{ background: '#3b82f6' }} />
          <span>Historical</span>
        </div>
        <div className={styles.legendItem}>
          <div className={styles.dot} style={{ background: '#93c5fd' }} />
          <span>Projected</span>
        </div>
      </div>
    </Card>
  );
};
