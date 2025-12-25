import React from 'react';
import styles from './Container.module.css';

interface ContainerProps {
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  padding?: boolean;
  centered?: boolean;
}

export const Container: React.FC<ContainerProps> = ({
  children,
  size = 'lg',
  padding = true,
  centered = true,
}) => {
  return (
    <div
      className={`${styles.container} ${styles[size]} ${
        padding ? styles.padding : ''
      } ${centered ? styles.centered : ''}`}
    >
      {children}
    </div>
  );
};
