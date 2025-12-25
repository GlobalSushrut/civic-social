import React from 'react';
import { Card } from '@/components/ui/Card';
import styles from './StatCard.module.css';

export interface StatCardProps {
  label: string;
  value: string | number;
  icon?: string | React.ReactNode;
  trend?: {
    value: number;
    direction: 'up' | 'down';
    label?: string;
  };
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  trend,
  variant = 'default',
  onClick,
}) => {
  const getTrendIcon = () => {
    if (!trend) return null;
    return trend.direction === 'up' ? '↑' : '↓';
  };

  const getTrendColor = () => {
    if (!trend) return '';
    if (trend.direction === 'up') return styles.trendUp;
    return styles.trendDown;
  };

  return (
    <Card
      hoverable={!!onClick}
      clickable={!!onClick}
      onClick={onClick}
      className={`${styles.card} ${styles[variant]}`}
    >
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>
        {icon && (
          <div className={styles.icon}>
            {typeof icon === 'string' ? <span>{icon}</span> : icon}
          </div>
        )}
      </div>

      <div className={styles.value}>{value}</div>

      {trend && (
        <div className={`${styles.trend} ${getTrendColor()}`}>
          <span className={styles.trendIcon}>{getTrendIcon()}</span>
          <span className={styles.trendValue}>{Math.abs(trend.value)}%</span>
          {trend.label && <span className={styles.trendLabel}>{trend.label}</span>}
        </div>
      )}
    </Card>
  );
};
