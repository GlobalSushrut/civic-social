import React from 'react';
import { Card, Avatar, Badge } from '@/components/ui';
import styles from './TopContributors.module.css';

interface Contributor {
  userId: string;
  name: string;
  avatar?: string;
  posts: number;
  comments: number;
  likes: number;
  score: number;
}

interface TopContributorsProps {
  contributors: Contributor[];
  limit?: number;
}

export const TopContributors: React.FC<TopContributorsProps> = ({
  contributors,
  limit = 10,
}) => {
  const topContributors = contributors.slice(0, limit);

  return (
    <Card className={styles.container}>
      <h3 className={styles.title}>Top Contributors</h3>

      <div className={styles.list}>
        {topContributors.map((contributor, index) => (
          <div key={contributor.userId} className={styles.item}>
            <div className={styles.rank}>#{index + 1}</div>
            
            <Avatar
              name={contributor.name}
              src={contributor.avatar}
              size="md"
            />

            <div className={styles.info}>
              <div className={styles.name}>{contributor.name}</div>
              <div className={styles.stats}>
                <span>{contributor.posts} posts</span>
                <span>•</span>
                <span>{contributor.comments} comments</span>
                <span>•</span>
                <span>{contributor.likes} likes</span>
              </div>
            </div>

            <div className={styles.score}>
              <Badge variant="info">{contributor.score} pts</Badge>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
