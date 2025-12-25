import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import styles from './DiscussionCard.module.css';

export interface DiscussionCardProps {
  id: string;
  authorName: string;
  authorAvatar?: string;
  content: string;
  voiceTranscript?: string;
  mediaKeys?: string[];
  upvotes: number;
  replyCount: number;
  isPinned?: boolean;
  isResolved?: boolean;
  createdAt: string;
  isReply?: boolean;
  onUpvote?: () => void;
  onReply?: () => void;
  onClick?: () => void;
}

export const DiscussionCard: React.FC<DiscussionCardProps> = ({
  id,
  authorName,
  authorAvatar,
  content,
  voiceTranscript,
  mediaKeys = [],
  upvotes,
  replyCount,
  isPinned = false,
  isResolved = false,
  createdAt,
  isReply = false,
  onUpvote,
  onReply,
  onClick,
}) => {
  return (
    <Card
      hoverable
      clickable
      onClick={onClick}
      className={`${styles.card} ${isReply ? styles.reply : ''}`}
    >
      {isPinned && (
        <div className={styles.pinnedBanner}>
          <span className={styles.pinnedIcon}>📌</span>
          <span>Pinned by moderator</span>
        </div>
      )}

      <div className={styles.header}>
        <Avatar src={authorAvatar} name={authorName} size="md" />
        <div className={styles.authorInfo}>
          <div className={styles.authorName}>{authorName}</div>
          <div className={styles.timestamp}>{createdAt}</div>
        </div>
        {isResolved && (
          <Badge variant="success" size="sm" icon="✓">
            Resolved
          </Badge>
        )}
      </div>

      <div className={styles.content}>
        <p className={styles.text}>{content}</p>
        
        {voiceTranscript && (
          <div className={styles.voiceTranscript}>
            <span className={styles.voiceIcon}>🎤</span>
            <span className={styles.voiceLabel}>Voice message</span>
          </div>
        )}

        {mediaKeys.length > 0 && (
          <div className={styles.media}>
            {mediaKeys.slice(0, 3).map((key, index) => (
              <div key={index} className={styles.mediaItem}>
                <img src={key} alt={`Media ${index + 1}`} />
              </div>
            ))}
            {mediaKeys.length > 3 && (
              <div className={styles.mediaMore}>+{mediaKeys.length - 3}</div>
            )}
          </div>
        )}
      </div>

      <div className={styles.footer}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onUpvote?.();
          }}
          className={styles.actionButton}
        >
          <span className={styles.actionIcon}>👍</span>
          <span className={styles.actionLabel}>Helpful</span>
          {upvotes > 0 && <span className={styles.actionCount}>{upvotes}</span>}
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onReply?.();
          }}
          className={styles.actionButton}
        >
          <span className={styles.actionIcon}>💬</span>
          <span className={styles.actionLabel}>Reply</span>
          {replyCount > 0 && <span className={styles.actionCount}>{replyCount}</span>}
        </button>
      </div>
    </Card>
  );
};
