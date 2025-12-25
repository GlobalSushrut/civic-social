import React from 'react';
import { Card } from '@/components/ui';
import { PieChart } from '@/components/charts';
import styles from './ContentTypeBreakdown.module.css';

interface ContentTypeBreakdownProps {
  data: Array<{ type: string; count: number }>;
}

export const ContentTypeBreakdown: React.FC<ContentTypeBreakdownProps> = ({ data }) => {
  return (
    <Card className={styles.container}>
      <h3>Content Type Distribution</h3>
      <PieChart data={data.map(d => ({ label: d.type, value: d.count }))} size={300} />
    </Card>
  );
};
