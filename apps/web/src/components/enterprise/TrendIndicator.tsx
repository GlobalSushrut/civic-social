import React from 'react';
import styles from './TrendIndicator.module.css';

interface TrendIndicatorProps {
  value: number;
  trend: 'up' | 'down' | 'neutral';
  label?: string;
}

export const TrendIndicator: React.FC<TrendIndicatorProps> = ({ value, trend, label }) => {
  return (
    <div className={styles.container}>
      {label && <span className={styles.label}>{label}</span>}
      <div className={`${styles.indicator} ${styles[trend]}`}>
        <span className={styles.arrow}>
          {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'}
        </span>
        <span className={styles.value}>{value}%</span>
      </div>
    </div>
  );
};
