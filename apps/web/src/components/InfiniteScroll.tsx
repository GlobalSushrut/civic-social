'use client';

import React, { useEffect, useRef, useState } from 'react';
import styles from './InfiniteScroll.module.css';

interface InfiniteScrollProps {
  children: React.ReactNode;
  onLoadMore: () => Promise<void>;
  hasMore: boolean;
  loading?: boolean;
  loader?: React.ReactNode;
  threshold?: number;
}

export const InfiniteScroll: React.FC<InfiniteScrollProps> = ({
  children,
  onLoadMore,
  hasMore,
  loading = false,
  loader,
  threshold = 200,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const observerTarget = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      async (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoading && !loading) {
          setIsLoading(true);
          try {
            await onLoadMore();
          } finally {
            setIsLoading(false);
          }
        }
      },
      { threshold: 0.1, rootMargin: `${threshold}px` }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, isLoading, loading, onLoadMore, threshold]);

  return (
    <div className={styles.container}>
      {children}
      {hasMore && (
        <div ref={observerTarget} className={styles.observer}>
          {(isLoading || loading) && (
            <div className={styles.loader}>
              {loader || (
                <div className={styles.spinner}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <circle
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray="62.83"
                      strokeDashoffset="31.4"
                      className={styles.spinnerCircle}
                    />
                  </svg>
                  <span>Loading more...</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
