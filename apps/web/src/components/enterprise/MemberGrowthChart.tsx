import React from 'react';
import { Card } from '@/components/ui';
import { LineChart } from '@/components/charts';
import styles from './MemberGrowthChart.module.css';

interface MemberGrowthChartProps {
  groupId: string;
  period: 'day' | 'week' | 'month';
}

export const MemberGrowthChart: React.FC<MemberGrowthChartProps> = ({
  groupId,
  period,
}) => {
  const [data] = React.useState([
    { label: 'Jan', value: 100 },
    { label: 'Feb', value: 150 },
    { label: 'Mar', value: 200 },
    { label: 'Apr', value: 280 },
    { label: 'May', value: 350 },
    { label: 'Jun', value: 420 },
  ]);

  return (
    <Card className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Member Growth</h3>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statValue}>+70</span>
            <span className={styles.statLabel}>This month</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>+20%</span>
            <span className={styles.statLabel}>Growth rate</span>
          </div>
        </div>
      </div>

      <div className={styles.chart}>
        <LineChart data={data} height={250} color="#10b981" />
      </div>
    </Card>
  );
};
