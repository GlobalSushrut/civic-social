import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import styles from './QuestionCard.module.css';

export interface QuestionCardProps {
  id: string;
  askerName: string;
  askerAvatar?: string;
  question: string;
  answer?: string;
  answererName?: string;
  answererAvatar?: string;
  status: 'open' | 'answered' | 'resolved';
  upvotes: number;
  isImportant?: boolean;
  askedAt: string;
  answeredAt?: string;
  onUpvote?: () => void;
  onAnswer?: () => void;
  onClick?: () => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  id,
  askerName,
  askerAvatar,
  question,
  answer,
  answererName,
  answererAvatar,
  status,
  upvotes,
  isImportant = false,
  askedAt,
  answeredAt,
  onUpvote,
  onAnswer,
  onClick,
}) => {
  const getStatusBadge = () => {
    switch (status) {
      case 'resolved':
        return <Badge variant="success" size="sm" icon="✓">Resolved</Badge>;
      case 'answered':
        return <Badge variant="info" size="sm" icon="💬">Answered</Badge>;
      default:
        return <Badge variant="warning" size="sm" icon="❓">Open</Badge>;
    }
  };

  return (
    <Card hoverable clickable onClick={onClick} className={styles.card}>
      {isImportant && (
        <div className={styles.importantBanner}>
          <span className={styles.importantIcon}>⭐</span>
          <span>Important Question</span>
        </div>
      )}

      <div className={styles.question}>
        <div className={styles.header}>
          <Avatar src={askerAvatar} name={askerName} size="sm" />
          <div className={styles.authorInfo}>
            <div className={styles.authorName}>{askerName}</div>
            <div className={styles.timestamp}>{askedAt}</div>
          </div>
          {getStatusBadge()}
        </div>

        <div className={styles.content}>
          <span className={styles.questionIcon}>❓</span>
          <p className={styles.text}>{question}</p>
        </div>
      </div>

      {answer && (
        <div className={styles.answer}>
          <div className={styles.answerHeader}>
            <Avatar src={answererAvatar} name={answererName} size="sm" />
            <div className={styles.authorInfo}>
              <div className={styles.authorName}>{answererName}</div>
              <div className={styles.timestamp}>{answeredAt}</div>
            </div>
          </div>

          <div className={styles.content}>
            <span className={styles.answerIcon}>💬</span>
            <p className={styles.text}>{answer}</p>
          </div>
        </div>
      )}

      <div className={styles.footer}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onUpvote?.();
          }}
          className={styles.actionButton}
        >
          <span className={styles.actionIcon}>👍</span>
          <span className={styles.actionLabel}>Want Answer</span>
          {upvotes > 0 && <span className={styles.actionCount}>{upvotes}</span>}
        </button>

        {status === 'open' && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAnswer?.();
            }}
            className={styles.actionButton}
          >
            <span className={styles.actionIcon}>💬</span>
            <span className={styles.actionLabel}>Answer</span>
          </button>
        )}
      </div>
    </Card>
  );
};
