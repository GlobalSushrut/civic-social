import React, { useState } from 'react';
import { Card, Input, Select, Button } from '@/components/ui';
import styles from './CustomFieldForm.module.css';

export const CustomFieldForm: React.FC = () => {
  const [field, setField] = useState({ name: '', type: 'text', required: false });
  return (
    <Card className={styles.container}>
      <h3>Create Custom Field</h3>
      <div className={styles.form}>
        <Input value={field.name} onChange={(e) => setField({ ...field, name: e.target.value })} placeholder="Field name" />
        <Select value={field.type} onChange={(e) => setField({ ...field, type: e.target.value })} options={[
          { value: 'text', label: 'Text' },
          { value: 'number', label: 'Number' },
          { value: 'date', label: 'Date' },
          { value: 'select', label: 'Select' },
        ]} />
        <Button>Create Field</Button>
      </div>
    </Card>
  );
};
