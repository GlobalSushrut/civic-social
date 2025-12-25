import React from 'react';
import { Card, Badge } from '@/components/ui';
import styles from './ABTestResults.module.css';

interface ABTestResultsProps {
  testName: string;
  variantA: { name: string; conversions: number; total: number };
  variantB: { name: string; conversions: number; total: number };
}

export const ABTestResults: React.FC<ABTestResultsProps> = ({ testName, variantA, variantB }) => {
  const rateA = (variantA.conversions / variantA.total) * 100;
  const rateB = (variantB.conversions / variantB.total) * 100;
  const winner = rateA > rateB ? 'A' : 'B';

  return (
    <Card className={styles.container}>
      <h3>{testName}</h3>
      <div className={styles.variants}>
        <div className={styles.variant}>
          <div className={styles.header}>
            <span>{variantA.name}</span>
            {winner === 'A' && <Badge variant="success">Winner</Badge>}
          </div>
          <div className={styles.rate}>{rateA.toFixed(2)}%</div>
          <div className={styles.stats}>{variantA.conversions} / {variantA.total}</div>
        </div>
        <div className={styles.variant}>
          <div className={styles.header}>
            <span>{variantB.name}</span>
            {winner === 'B' && <Badge variant="success">Winner</Badge>}
          </div>
          <div className={styles.rate}>{rateB.toFixed(2)}%</div>
          <div className={styles.stats}>{variantB.conversions} / {variantB.total}</div>
        </div>
      </div>
    </Card>
  );
};
