import React, { useState, useEffect } from 'react';
import { Card, Badge } from '@/components/ui';
import styles from './MemberActivityTimeline.module.css';

interface Activity {
  id: string;
  type: string;
  description: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

interface MemberActivityTimelineProps {
  userId: string;
  groupId: string;
}

export const MemberActivityTimeline: React.FC<MemberActivityTimelineProps> = ({
  userId,
  groupId,
}) => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, [userId, groupId]);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      // Mock data
      const mockActivities: Activity[] = [
        {
          id: '1',
          type: 'post_created',
          description: 'Created a new post',
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        },
        {
          id: '2',
          type: 'comment_added',
          description: 'Commented on a discussion',
          timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
        },
        {
          id: '3',
          type: 'member_joined',
          description: 'Joined the group',
          timestamp: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
      ];
      setActivities(mockActivities);
    } catch (error) {
      console.error('Failed to fetch activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'post_created':
        return '📝';
      case 'comment_added':
        return '💬';
      case 'vote_cast':
        return '👍';
      case 'member_joined':
        return '👋';
      case 'role_changed':
        return '⭐';
      default:
        return '•';
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'post_created':
        return 'info';
      case 'comment_added':
        return 'success';
      case 'vote_cast':
        return 'verified';
      case 'member_joined':
        return 'warning';
      case 'role_changed':
        return 'danger';
      default:
        return 'default';
    }
  };

  const formatTimestamp = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return 'Just now';
  };

  if (loading) {
    return <div className={styles.loading}>Loading activity...</div>;
  }

  return (
    <Card className={styles.container}>
      <h3 className={styles.title}>Activity Timeline</h3>

      <div className={styles.timeline}>
        {activities.map((activity, index) => (
          <div key={activity.id} className={styles.timelineItem}>
            <div className={styles.timelineMarker}>
              <span className={styles.timelineIcon}>
                {getActivityIcon(activity.type)}
              </span>
              {index < activities.length - 1 && (
                <div className={styles.timelineLine} />
              )}
            </div>

            <div className={styles.timelineContent}>
              <div className={styles.activityHeader}>
                <span className={styles.activityDescription}>
                  {activity.description}
                </span>
                <span className={styles.activityTime}>
                  {formatTimestamp(activity.timestamp)}
                </span>
              </div>
              <Badge variant={getActivityColor(activity.type) as any}>
                {activity.type.replace(/_/g, ' ')}
              </Badge>
            </div>
          </div>
        ))}
      </div>

      {activities.length === 0 && (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>📭</span>
          <p>No activity yet</p>
        </div>
      )}
    </Card>
  );
};
