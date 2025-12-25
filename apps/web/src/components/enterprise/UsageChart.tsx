import React from 'react';
import { Card } from '@/components/ui';
import { LineChart } from '@/components/charts';
import styles from './UsageChart.module.css';

interface UsageChartProps {
  data: Array<{ date: string; requests: number }>;
}

export const UsageChart: React.FC<UsageChartProps> = ({ data }) => {
  return (
    <Card className={styles.container}>
      <h3>API Usage Over Time</h3>
      <LineChart data={data.map(d => ({ label: d.date, value: d.requests }))} height={300} />
    </Card>
  );
};
