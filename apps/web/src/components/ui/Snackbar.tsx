import React, { useEffect } from 'react';
import styles from './Snackbar.module.css';

interface SnackbarProps {
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  isOpen: boolean;
  onClose: () => void;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const Snackbar: React.FC<SnackbarProps> = ({
  message,
  type = 'info',
  isOpen,
  onClose,
  duration = 5000,
  action,
}) => {
  useEffect(() => {
    if (isOpen && duration > 0) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [isOpen, duration, onClose]);

  if (!isOpen) return null;

  return (
    <div className={`${styles.snackbar} ${styles[type]}`}>
      <span className={styles.message}>{message}</span>
      
      {action && (
        <button className={styles.actionBtn} onClick={action.onClick}>
          {action.label}
        </button>
      )}
      
      <button className={styles.closeBtn} onClick={onClose}>
        ×
      </button>
    </div>
  );
};
