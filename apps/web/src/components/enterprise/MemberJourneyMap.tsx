import React from 'react';
import { Card } from '@/components/ui';
import { FunnelChart } from '@/components/charts';
import styles from './MemberJourneyMap.module.css';

export const MemberJourneyMap: React.FC = () => {
  const stages = [
    { label: 'Visited', value: 1000 },
    { label: 'Signed Up', value: 500 },
    { label: 'First Post', value: 250 },
    { label: 'Active Member', value: 150 },
  ];

  return (
    <Card className={styles.container}>
      <h3>Member Journey</h3>
      <FunnelChart data={stages} height={400} />
    </Card>
  );
};
