import React, { useState } from 'react';
import { Card, Select, Button } from '@/components/ui';
import styles from './BulkActionForm.module.css';

export const BulkActionForm: React.FC = () => {
  const [action, setAction] = useState('');
  return (
    <Card className={styles.container}>
      <h3>Bulk Actions</h3>
      <div className={styles.form}>
        <Select value={action} onChange={(e) => setAction(e.target.value)} options={[
          { value: '', label: 'Select action' },
          { value: 'delete', label: 'Delete' },
          { value: 'export', label: 'Export' },
          { value: 'archive', label: 'Archive' },
        ]} />
        <Button disabled={!action}>Apply to Selected</Button>
      </div>
    </Card>
  );
};
