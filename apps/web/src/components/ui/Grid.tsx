import React from 'react';
import styles from './Grid.module.css';

interface GridProps {
  children: React.ReactNode;
  columns?: 1 | 2 | 3 | 4 | 6 | 12;
  gap?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  responsive?: boolean;
}

export const Grid: React.FC<GridProps> = ({
  children,
  columns = 3,
  gap = 'md',
  responsive = true,
}) => {
  return (
    <div
      className={`${styles.grid} ${styles[`cols-${columns}`]} ${
        styles[`gap-${gap}`]
      } ${responsive ? styles.responsive : ''}`}
    >
      {children}
    </div>
  );
};
