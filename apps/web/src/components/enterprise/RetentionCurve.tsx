import React from 'react';
import { Card } from '@/components/ui';
import { LineChart } from '@/components/charts';
import styles from './RetentionCurve.module.css';

interface RetentionCurveProps {
  data: Array<{ month: number; retention: number }>;
}

export const RetentionCurve: React.FC<RetentionCurveProps> = ({ data }) => {
  return (
    <Card className={styles.container}>
      <h3>Retention Curve</h3>
      <p className={styles.subtitle}>Member retention over time</p>
      <LineChart
        data={data.map(d => ({ label: `Month ${d.month}`, value: d.retention }))}
        height={300}
      />
    </Card>
  );
};
