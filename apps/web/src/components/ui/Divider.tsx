import React from 'react';
import styles from './Divider.module.css';

interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  text?: string;
  spacing?: 'sm' | 'md' | 'lg';
}

export const Divider: React.FC<DividerProps> = ({
  orientation = 'horizontal',
  text,
  spacing = 'md',
}) => {
  if (text && orientation === 'horizontal') {
    return (
      <div className={`${styles.dividerWithText} ${styles[spacing]}`}>
        <div className={styles.line} />
        <span className={styles.text}>{text}</span>
        <div className={styles.line} />
      </div>
    );
  }

  return (
    <div
      className={`${styles.divider} ${styles[orientation]} ${styles[spacing]}`}
    />
  );
};
