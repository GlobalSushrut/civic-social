import React from 'react';
import styles from './StatCard.module.css';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    trend: 'up' | 'down';
  };
  icon?: React.ReactNode;
  description?: string;
  color?: 'blue' | 'green' | 'red' | 'yellow' | 'purple';
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  icon,
  description,
  color = 'blue',
}) => {
  return (
    <div className={`${styles.statCard} ${styles[color]}`}>
      <div className={styles.header}>
        <div className={styles.titleSection}>
          <h3 className={styles.title}>{title}</h3>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        {icon && <div className={styles.icon}>{icon}</div>}
      </div>

      <div className={styles.body}>
        <div className={styles.value}>{value}</div>
        {change && (
          <div className={`${styles.change} ${styles[change.trend]}`}>
            <span className={styles.arrow}>
              {change.trend === 'up' ? '↑' : '↓'}
            </span>
            <span>{Math.abs(change.value)}%</span>
          </div>
        )}
      </div>
    </div>
  );
};
