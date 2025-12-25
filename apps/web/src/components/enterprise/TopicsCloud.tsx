import React from 'react';
import { Card } from '@/components/ui';
import styles from './TopicsCloud.module.css';

interface Topic {
  name: string;
  count: number;
}

interface TopicsCloudProps {
  topics: Topic[];
}

export const TopicsCloud: React.FC<TopicsCloudProps> = ({ topics }) => {
  const maxCount = Math.max(...topics.map(t => t.count));

  return (
    <Card className={styles.container}>
      <h3>Trending Topics</h3>
      <div className={styles.cloud}>
        {topics.map((topic) => {
          const size = 0.875 + (topic.count / maxCount) * 1.5;
          return (
            <span
              key={topic.name}
              className={styles.topic}
              style={{ fontSize: `${size}rem` }}
            >
              {topic.name}
            </span>
          );
        })}
      </div>
    </Card>
  );
};
