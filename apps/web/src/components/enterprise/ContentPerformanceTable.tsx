import React from 'react';
import { Card, Badge } from '@/components/ui';
import styles from './ContentPerformanceTable.module.css';

interface ContentItem {
  id: string;
  title: string;
  type: string;
  views: number;
  engagement: number;
  author: string;
  createdAt: Date;
}

interface ContentPerformanceTableProps {
  groupId: string;
  limit?: number;
}

export const ContentPerformanceTable: React.FC<ContentPerformanceTableProps> = ({
  groupId,
  limit = 10,
}) => {
  const [content] = React.useState<ContentItem[]>([
    {
      id: '1',
      title: 'Community Update: New Features',
      type: 'announcement',
      views: 2500,
      engagement: 1250,
      author: 'Admin',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
    {
      id: '2',
      title: 'Discussion: Future Roadmap',
      type: 'discussion',
      views: 1800,
      engagement: 850,
      author: 'Moderator',
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
  ]);

  const getTypeBadge = (type: string) => {
    const variants: Record<string, any> = {
      announcement: 'info',
      discussion: 'default',
      question: 'warning',
      poll: 'success',
    };
    return <Badge variant={variants[type] || 'default'}>{type}</Badge>;
  };

  const getEngagementRate = (views: number, engagement: number) => {
    return ((engagement / views) * 100).toFixed(1);
  };

  return (
    <Card className={styles.container}>
      <h3 className={styles.title}>Top Performing Content</h3>

      <div className={styles.table}>
        <div className={styles.header}>
          <div className={styles.headerCell}>Content</div>
          <div className={styles.headerCell}>Type</div>
          <div className={styles.headerCell}>Views</div>
          <div className={styles.headerCell}>Engagement</div>
          <div className={styles.headerCell}>Rate</div>
        </div>

        <div className={styles.body}>
          {content.map((item, index) => (
            <div key={item.id} className={styles.row}>
              <div className={styles.cell}>
                <div className={styles.rank}>#{index + 1}</div>
                <div className={styles.contentInfo}>
                  <div className={styles.contentTitle}>{item.title}</div>
                  <div className={styles.contentMeta}>
                    by {item.author} •{' '}
                    {new Date(item.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div className={styles.cell}>{getTypeBadge(item.type)}</div>
              <div className={styles.cell}>
                <strong>{item.views.toLocaleString()}</strong>
              </div>
              <div className={styles.cell}>
                <strong>{item.engagement.toLocaleString()}</strong>
              </div>
              <div className={styles.cell}>
                <Badge variant="success">
                  {getEngagementRate(item.views, item.engagement)}%
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};
