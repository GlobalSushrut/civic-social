import React from 'react';
import { Card, Badge, Button } from '@/components/ui';
import styles from './ExportHistoryTable.module.css';

interface Export {
  id: string;
  type: string;
  status: 'completed' | 'processing' | 'failed';
  createdAt: Date;
  downloadUrl?: string;
}

interface ExportHistoryTableProps {
  exports: Export[];
}

export const ExportHistoryTable: React.FC<ExportHistoryTableProps> = ({ exports }) => {
  return (
    <Card className={styles.container}>
      <h3>Export History</h3>
      <div className={styles.table}>
        {exports.map((exp) => (
          <div key={exp.id} className={styles.row}>
            <span>{exp.type}</span>
            <Badge variant={exp.status === 'completed' ? 'success' : 'warning'}>
              {exp.status}
            </Badge>
            {exp.downloadUrl && <Button size="sm">Download</Button>}
          </div>
        ))}
      </div>
    </Card>
  );
};
