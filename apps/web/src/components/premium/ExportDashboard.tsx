import React from 'react';
import { Card, Button } from '@/components/ui';
import styles from './ExportDashboard.module.css';

export const ExportDashboard: React.FC = () => {
  return (
    <Card className={styles.container}>
      <h2>Data Export</h2>
      <p>Export your group data in various formats</p>
      <div className={styles.options}>
        <Button>Export Members (CSV)</Button>
        <Button>Export Posts (JSON)</Button>
        <Button>Export Analytics (PDF)</Button>
      </div>
    </Card>
  );
};
