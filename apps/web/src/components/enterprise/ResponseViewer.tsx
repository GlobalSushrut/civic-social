import React from 'react';
import { Card } from '@/components/ui';
import styles from './ResponseViewer.module.css';

interface ResponseViewerProps {
  response: any;
  status: number;
}

export const ResponseViewer: React.FC<ResponseViewerProps> = ({ response, status }) => {
  return (
    <Card className={styles.container}>
      <div className={styles.header}>
        <h4>Response</h4>
        <span className={`${styles.status} ${status < 400 ? styles.success : styles.error}`}>
          {status}
        </span>
      </div>
      <pre className={styles.code}>{JSON.stringify(response, null, 2)}</pre>
    </Card>
  );
};
