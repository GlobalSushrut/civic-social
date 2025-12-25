import React, { useState } from 'react';
import { Card, Input, Select, Button } from '@/components/ui';
import styles from './CustomMetricBuilder.module.css';

export const CustomMetricBuilder: React.FC = () => {
  const [metric, setMetric] = useState({ name: '', type: 'count', field: '' });
  return (
    <Card className={styles.container}>
      <h3>Create Custom Metric</h3>
      <div className={styles.form}>
        <Input value={metric.name} onChange={(e) => setMetric({ ...metric, name: e.target.value })} placeholder="Metric name" />
        <Select value={metric.type} onChange={(e) => setMetric({ ...metric, type: e.target.value })} options={[
          { value: 'count', label: 'Count' },
          { value: 'sum', label: 'Sum' },
          { value: 'average', label: 'Average' },
        ]} />
        <Button>Create Metric</Button>
      </div>
    </Card>
  );
};
