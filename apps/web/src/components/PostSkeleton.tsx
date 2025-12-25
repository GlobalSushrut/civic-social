import React from 'react';
import styles from './PostSkeleton.module.css';

export const PostSkeleton: React.FC = () => {
  return (
    <div className={styles.skeleton}>
      <div className={styles.header}>
        <div className={styles.avatar} />
        <div className={styles.info}>
          <div className={styles.name} />
          <div className={styles.meta} />
        </div>
      </div>
      <div className={styles.content}>
        <div className={styles.line} />
        <div className={styles.line} />
        <div className={styles.lineShort} />
      </div>
      <div className={styles.footer}>
        <div className={styles.action} />
        <div className={styles.action} />
        <div className={styles.action} />
      </div>
    </div>
  );
};

export const PostSkeletonList: React.FC<{ count?: number }> = ({ count = 3 }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <PostSkeleton key={i} />
      ))}
    </>
  );
};
