import React from 'react';
import styles from './Stack.module.css';

interface StackProps {
  children: React.ReactNode;
  direction?: 'horizontal' | 'vertical';
  spacing?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  align?: 'start' | 'center' | 'end' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
  wrap?: boolean;
}

export const Stack: React.FC<StackProps> = ({
  children,
  direction = 'vertical',
  spacing = 'md',
  align = 'stretch',
  justify = 'start',
  wrap = false,
}) => {
  return (
    <div
      className={`${styles.stack} ${styles[direction]} ${styles[`spacing-${spacing}`]} ${
        styles[`align-${align}`]
      } ${styles[`justify-${justify}`]} ${wrap ? styles.wrap : ''}`}
    >
      {children}
    </div>
  );
};
