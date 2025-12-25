import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import styles from './GroupCard.module.css';

export interface GroupCardProps {
  id: string;
  name: string;
  description: string;
  icon?: string;
  coverImage?: string;
  memberCount: number;
  issueCount: number;
  privacy: 'public' | 'private' | 'internal' | 'secret';
  type: string;
  location?: string;
  isJoined?: boolean;
  variant?: 'default' | 'compact';
  onClick?: () => void;
  onJoin?: () => void;
  onLeave?: () => void;
}

export const GroupCard: React.FC<GroupCardProps> = ({
  id,
  name,
  description,
  icon,
  coverImage,
  memberCount,
  issueCount,
  privacy,
  type,
  location,
  isJoined = false,
  variant = 'default',
  onClick,
  onJoin,
  onLeave,
}) => {
  const getPrivacyBadge = () => {
    switch (privacy) {
      case 'public':
        return <Badge variant="success" size="sm">🌍 Public</Badge>;
      case 'private':
        return <Badge variant="warning" size="sm">🔒 Private</Badge>;
      case 'internal':
        return <Badge variant="info" size="sm">👥 Internal</Badge>;
      case 'secret':
        return <Badge variant="default" size="sm">🔐 Secret</Badge>;
    }
  };

  if (variant === 'compact') {
    return (
      <Card hoverable clickable onClick={onClick} className={styles.compactCard}>
        <div className={styles.compactContent}>
          <div className={styles.compactIcon}>
            {icon ? <span className={styles.iconEmoji}>{icon}</span> : <Avatar name={name} size="md" />}
          </div>
          <div className={styles.compactInfo}>
            <h3 className={styles.compactName}>{name}</h3>
            <p className={styles.compactStats}>
              {memberCount.toLocaleString()} members • {issueCount} issues
            </p>
          </div>
          {getPrivacyBadge()}
        </div>
      </Card>
    );
  }

  return (
    <Card hoverable className={styles.card}>
      {coverImage && (
        <div className={styles.coverImage}>
          <img src={coverImage} alt={name} />
        </div>
      )}
      
      <div className={styles.content}>
        <div className={styles.header}>
          <div className={styles.iconWrapper}>
            {icon ? (
              <span className={styles.groupIcon}>{icon}</span>
            ) : (
              <Avatar name={name} size="lg" />
            )}
          </div>
          {getPrivacyBadge()}
        </div>

        <div className={styles.info}>
          <h3 className={styles.name}>{name}</h3>
          <p className={styles.type}>{type}</p>
          {location && (
            <p className={styles.location}>
              <span>📍</span> {location}
            </p>
          )}
          <p className={styles.description}>{description}</p>
        </div>

        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statValue}>{memberCount.toLocaleString()}</span>
            <span className={styles.statLabel}>Members</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>{issueCount}</span>
            <span className={styles.statLabel}>Issues</span>
          </div>
        </div>

        <div className={styles.actions}>
          {isJoined ? (
            <>
              <Button variant="secondary" fullWidth onClick={onLeave}>
                Leave Group
              </Button>
              <Button fullWidth onClick={onClick}>
                View Group
              </Button>
            </>
          ) : (
            <Button fullWidth onClick={onJoin}>
              Join Group
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};
