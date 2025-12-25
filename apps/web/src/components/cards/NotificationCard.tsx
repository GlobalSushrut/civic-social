import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import styles from './NotificationCard.module.css';

export interface NotificationCardProps {
  id: string;
  type: 'issue_confirmed' | 'issue_resolved' | 'discussion_reply' | 'question_answered' | 'vote_result' | 'mention';
  title: string;
  body: string;
  actorName?: string;
  actorAvatar?: string;
  icon?: string;
  read: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  createdAt: string;
  actionUrl?: string;
  onClick?: () => void;
  onMarkRead?: () => void;
}

export const NotificationCard: React.FC<NotificationCardProps> = ({
  id,
  type,
  title,
  body,
  actorName,
  actorAvatar,
  icon,
  read,
  priority,
  createdAt,
  actionUrl,
  onClick,
  onMarkRead,
}) => {
  const getTypeIcon = () => {
    switch (type) {
      case 'issue_confirmed':
        return '✓';
      case 'issue_resolved':
        return '🎉';
      case 'discussion_reply':
        return '💬';
      case 'question_answered':
        return '❓';
      case 'vote_result':
        return '🗳️';
      case 'mention':
        return '@';
      default:
        return '🔔';
    }
  };

  const getPriorityColor = () => {
    switch (priority) {
      case 'urgent':
        return 'var(--danger)';
      case 'high':
        return 'var(--warning)';
      default:
        return 'var(--primary)';
    }
  };

  return (
    <Card
      hoverable
      clickable
      onClick={onClick}
      className={`${styles.card} ${!read ? styles.unread : ''}`}
    >
      {!read && <div className={styles.unreadIndicator} style={{ backgroundColor: getPriorityColor() }} />}
      
      <div className={styles.content}>
        <div className={styles.iconWrapper}>
          {actorAvatar ? (
            <Avatar src={actorAvatar} name={actorName} size="md" />
          ) : (
            <div className={styles.typeIcon} style={{ backgroundColor: getPriorityColor() }}>
              {icon || getTypeIcon()}
            </div>
          )}
        </div>

        <div className={styles.body}>
          <div className={styles.header}>
            <h4 className={styles.title}>{title}</h4>
            <span className={styles.time}>{createdAt}</span>
          </div>
          <p className={styles.text}>{body}</p>
          {actorName && (
            <p className={styles.actor}>by {actorName}</p>
          )}
        </div>

        {!read && (
          <button
            className={styles.markReadButton}
            onClick={(e) => {
              e.stopPropagation();
              onMarkRead?.();
            }}
            aria-label="Mark as read"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </button>
        )}
      </div>
    </Card>
  );
};
