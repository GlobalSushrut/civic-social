import React from 'react';
import styles from './Timeline.module.css';

interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  timestamp: string;
  icon?: React.ReactNode;
  status?: 'completed' | 'current' | 'pending';
}

interface TimelineProps {
  items: TimelineItem[];
  orientation?: 'vertical' | 'horizontal';
}

export const Timeline: React.FC<TimelineProps> = ({
  items,
  orientation = 'vertical',
}) => {
  return (
    <div className={`${styles.timeline} ${styles[orientation]}`}>
      {items.map((item, index) => (
        <div
          key={item.id}
          className={`${styles.item} ${item.status ? styles[item.status] : ''}`}
        >
          <div className={styles.marker}>
            <div className={styles.dot}>
              {item.icon || (
                <div className={styles.defaultIcon}>
                  {item.status === 'completed' && '✓'}
                </div>
              )}
            </div>
            {index < items.length - 1 && <div className={styles.line} />}
          </div>
          <div className={styles.content}>
            <div className={styles.title}>{item.title}</div>
            {item.description && (
              <div className={styles.description}>{item.description}</div>
            )}
            <div className={styles.timestamp}>{item.timestamp}</div>
          </div>
        </div>
      ))}
    </div>
  );
};
