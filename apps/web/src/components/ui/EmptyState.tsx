import React from 'react';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  illustration?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  illustration,
}) => {
  return (
    <div className={styles.emptyState}>
      {illustration ? (
        <img src={illustration} alt="" className={styles.illustration} />
      ) : icon ? (
        <div className={styles.icon}>{icon}</div>
      ) : null}
      
      <h3 className={styles.title}>{title}</h3>
      
      {description && <p className={styles.description}>{description}</p>}
      
      {action && (
        <button className={styles.action} onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  );
};
