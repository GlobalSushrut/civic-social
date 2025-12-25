import React from 'react';
import styles from './Progress.module.css';

export interface ProgressProps {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'success' | 'warning' | 'danger';
  showLabel?: boolean;
  label?: string;
  className?: string;
}

export const Progress: React.FC<ProgressProps> = ({
  value,
  max = 100,
  size = 'md',
  variant = 'default',
  showLabel = false,
  label,
  className = '',
}) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const wrapperClasses = [styles.wrapper, className].filter(Boolean).join(' ');

  const progressClasses = [styles.progress, styles[size]].filter(Boolean).join(' ');

  const barClasses = [styles.bar, styles[variant]].filter(Boolean).join(' ');

  return (
    <div className={wrapperClasses}>
      {(showLabel || label) && (
        <div className={styles.labelWrapper}>
          {label && <span className={styles.label}>{label}</span>}
          {showLabel && <span className={styles.percentage}>{Math.round(percentage)}%</span>}
        </div>
      )}
      <div className={progressClasses} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
        <div className={barClasses} style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
};
