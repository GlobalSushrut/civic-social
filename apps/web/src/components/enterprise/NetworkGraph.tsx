import React from 'react';
import { Card } from '@/components/ui';
import styles from './NetworkGraph.module.css';

export const NetworkGraph: React.FC = () => {
  return (
    <Card className={styles.container}>
      <h3>Member Network</h3>
      <div className={styles.graph}>
        <svg width="100%" height="400" viewBox="0 0 600 400">
          <circle cx="300" cy="200" r="40" fill="#3b82f6" />
          <circle cx="200" cy="150" r="30" fill="#10b981" />
          <circle cx="400" cy="150" r="30" fill="#10b981" />
          <circle cx="250" cy="280" r="25" fill="#f59e0b" />
          <circle cx="350" cy="280" r="25" fill="#f59e0b" />
          <line x1="300" y1="200" x2="200" y2="150" stroke="#e5e7eb" strokeWidth="2" />
          <line x1="300" y1="200" x2="400" y2="150" stroke="#e5e7eb" strokeWidth="2" />
          <line x1="300" y1="200" x2="250" y2="280" stroke="#e5e7eb" strokeWidth="2" />
          <line x1="300" y1="200" x2="350" y2="280" stroke="#e5e7eb" strokeWidth="2" />
        </svg>
      </div>
    </Card>
  );
};
