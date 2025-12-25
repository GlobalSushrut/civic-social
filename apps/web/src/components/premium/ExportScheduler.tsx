import React, { useState } from 'react';
import { Card, Select, Button } from '@/components/ui';
import styles from './ExportScheduler.module.css';

export const ExportScheduler: React.FC = () => {
  const [frequency, setFrequency] = useState('weekly');
  return (
    <Card className={styles.container}>
      <h3>Schedule Automatic Exports</h3>
      <Select
        value={frequency}
        onChange={(e) => setFrequency(e.target.value)}
        options={[
          { value: 'daily', label: 'Daily' },
          { value: 'weekly', label: 'Weekly' },
          { value: 'monthly', label: 'Monthly' },
        ]}
      />
      <Button>Save Schedule</Button>
    </Card>
  );
};
