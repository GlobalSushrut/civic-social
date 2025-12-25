import React from 'react';
import { Card } from '@/components/ui';
import { BarChart } from '@/components/charts';
import styles from './EndpointBreakdown.module.css';

interface EndpointBreakdownProps {
  data: Array<{ endpoint: string; requests: number }>;
}

export const EndpointBreakdown: React.FC<EndpointBreakdownProps> = ({ data }) => {
  return (
    <Card className={styles.container}>
      <h3>Usage by Endpoint</h3>
      <BarChart data={data.map(d => ({ label: d.endpoint, value: d.requests }))} height={300} />
    </Card>
  );
};
