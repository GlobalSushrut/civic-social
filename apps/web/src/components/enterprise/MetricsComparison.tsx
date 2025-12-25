import React from 'react';
import { Card } from '@/components/ui';
import styles from './MetricsComparison.module.css';

interface MetricsComparisonProps {
  current: { label: string; value: number }[];
  previous: { label: string; value: number }[];
}

export const MetricsComparison: React.FC<MetricsComparisonProps> = ({ current, previous }) => {
  return (
    <Card className={styles.container}>
      <h3>Period Comparison</h3>
      <div className={styles.grid}>
        {current.map((metric, i) => {
          const change = ((metric.value - previous[i].value) / previous[i].value) * 100;
          return (
            <div key={i} className={styles.metric}>
              <span className={styles.label}>{metric.label}</span>
              <span className={styles.value}>{metric.value}</span>
              <span className={change >= 0 ? styles.positive : styles.negative}>
                {change >= 0 ? '↑' : '↓'} {Math.abs(change).toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
