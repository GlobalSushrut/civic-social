import React from 'react';
import { Card } from '@/components/ui';
import styles from './APIDocumentationViewer.module.css';

export const APIDocumentationViewer: React.FC = () => {
  return (
    <Card className={styles.container}>
      <h2>API Documentation</h2>
      <div className={styles.content}>
        <div className={styles.endpoint}>
          <h3>GET /api/members</h3>
          <p>Retrieve all group members</p>
          <pre className={styles.code}>
{`{
  "members": [
    {
      "id": "123",
      "name": "John Doe",
      "email": "john@example.com"
    }
  ]
}`}
          </pre>
        </div>
      </div>
    </Card>
  );
};
