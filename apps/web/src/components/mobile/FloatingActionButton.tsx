import React from 'react';
import styles from './FloatingActionButton.module.css';

interface FloatingActionButtonProps {
  icon?: React.ReactNode;
  onClick: () => void;
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
  color?: string;
}

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  icon = '+',
  onClick,
  position = 'bottom-right',
  color = '#3b82f6',
}) => {
  return (
    <button
      className={`${styles.fab} ${styles[position]}`}
      onClick={onClick}
      style={{ backgroundColor: color }}
    >
      {icon}
    </button>
  );
};
