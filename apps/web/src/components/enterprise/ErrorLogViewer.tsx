import React from 'react';
import { Card, Badge } from '@/components/ui';
import styles from './ErrorLogViewer.module.css';

interface ErrorLog {
  id: string;
  endpoint: string;
  error: string;
  timestamp: Date;
  statusCode: number;
}

interface ErrorLogViewerProps {
  logs: ErrorLog[];
}

export const ErrorLogViewer: React.FC<ErrorLogViewerProps> = ({ logs }) => {
  return (
    <Card className={styles.container}>
      <h3>API Error Logs</h3>
      <div className={styles.logs}>
        {logs.map(log => (
          <div key={log.id} className={styles.log}>
            <div className={styles.logHeader}>
              <span className={styles.endpoint}>{log.endpoint}</span>
              <Badge variant="danger">{log.statusCode}</Badge>
            </div>
            <div className={styles.error}>{log.error}</div>
            <div className={styles.timestamp}>{new Date(log.timestamp).toLocaleString()}</div>
          </div>
        ))}
      </div>
    </Card>
  );
};
