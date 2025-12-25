import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, Tabs } from '@/components/ui';
import styles from './ModerationQueue.module.css';

interface FlaggedContent {
  id: string;
  type: 'post' | 'comment' | 'user';
  content: string;
  author: string;
  reason: string;
  reportCount: number;
  createdAt: Date;
  status: 'pending' | 'approved' | 'removed';
}

interface ModerationQueueProps {
  groupId: string;
}

export const ModerationQueue: React.FC<ModerationQueueProps> = ({ groupId }) => {
  const [items, setItems] = useState<FlaggedContent[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'removed'>('pending');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQueue();
  }, [groupId, filter]);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      // Mock data for now
      const mockData: FlaggedContent[] = [
        {
          id: '1',
          type: 'post',
          content: 'This is a flagged post content...',
          author: 'John Doe',
          reason: 'Spam',
          reportCount: 3,
          createdAt: new Date(),
          status: 'pending',
        },
        {
          id: '2',
          type: 'comment',
          content: 'Inappropriate comment text...',
          author: 'Jane Smith',
          reason: 'Harassment',
          reportCount: 5,
          createdAt: new Date(),
          status: 'pending',
        },
      ];

      setItems(mockData.filter(item => filter === 'all' || item.status === filter));
    } catch (error) {
      console.error('Failed to fetch moderation queue:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (itemId: string) => {
    setItems(items.map(item => 
      item.id === itemId ? { ...item, status: 'approved' as const } : item
    ));
  };

  const handleRemove = async (itemId: string) => {
    setItems(items.map(item => 
      item.id === itemId ? { ...item, status: 'removed' as const } : item
    ));
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'post':
        return <Badge variant="info">Post</Badge>;
      case 'comment':
        return <Badge variant="default">Comment</Badge>;
      case 'user':
        return <Badge variant="warning">User</Badge>;
      default:
        return <Badge>{type}</Badge>;
    }
  };

  const getReasonBadge = (reason: string) => {
    switch (reason.toLowerCase()) {
      case 'spam':
        return <Badge variant="warning">Spam</Badge>;
      case 'harassment':
        return <Badge variant="danger">Harassment</Badge>;
      case 'inappropriate':
        return <Badge variant="danger">Inappropriate</Badge>;
      default:
        return <Badge>{reason}</Badge>;
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading moderation queue...</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Moderation Queue</h2>
        <div className={styles.filters}>
          <Button
            size="sm"
            variant={filter === 'pending' ? 'primary' : 'secondary'}
            onClick={() => setFilter('pending')}
          >
            Pending
          </Button>
          <Button
            size="sm"
            variant={filter === 'approved' ? 'primary' : 'secondary'}
            onClick={() => setFilter('approved')}
          >
            Approved
          </Button>
          <Button
            size="sm"
            variant={filter === 'removed' ? 'primary' : 'secondary'}
            onClick={() => setFilter('removed')}
          >
            Removed
          </Button>
          <Button
            size="sm"
            variant={filter === 'all' ? 'primary' : 'secondary'}
            onClick={() => setFilter('all')}
          >
            All
          </Button>
        </div>
      </div>

      {items.length === 0 ? (
        <Card className={styles.empty}>
          <span className={styles.emptyIcon}>✓</span>
          <h3>Queue is empty</h3>
          <p>No items to moderate</p>
        </Card>
      ) : (
        <div className={styles.queueList}>
          {items.map((item) => (
            <Card key={item.id} className={styles.queueItem}>
              <div className={styles.itemHeader}>
                <div className={styles.itemBadges}>
                  {getTypeBadge(item.type)}
                  {getReasonBadge(item.reason)}
                  <Badge variant="danger">{item.reportCount} reports</Badge>
                </div>
                <span className={styles.itemDate}>
                  {new Date(item.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className={styles.itemContent}>
                <div className={styles.itemAuthor}>By {item.author}</div>
                <div className={styles.itemText}>{item.content}</div>
              </div>

              {item.status === 'pending' && (
                <div className={styles.itemActions}>
                  <Button
                    size="sm"
                    variant="success"
                    onClick={() => handleApprove(item.id)}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleRemove(item.id)}
                  >
                    Remove
                  </Button>
                  <Button size="sm" variant="secondary">
                    View Details
                  </Button>
                </div>
              )}

              {item.status !== 'pending' && (
                <div className={styles.itemStatus}>
                  {item.status === 'approved' ? (
                    <Badge variant="success">Approved</Badge>
                  ) : (
                    <Badge variant="danger">Removed</Badge>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
