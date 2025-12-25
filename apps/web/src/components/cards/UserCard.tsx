import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import styles from './UserCard.module.css';

export interface UserCardProps {
  id: string;
  name: string;
  bio?: string;
  avatar?: string;
  reputationScore: number;
  reputationLevel: string;
  verificationLevel: 'unverified' | 'phone' | 'id' | 'biometric';
  badges: string[];
  issuesReported: number;
  issuesConfirmed: number;
  resolutionRate: number;
  isFollowing?: boolean;
  variant?: 'default' | 'compact';
  onClick?: () => void;
  onFollow?: () => void;
  onUnfollow?: () => void;
}

export const UserCard: React.FC<UserCardProps> = ({
  id,
  name,
  bio,
  avatar,
  reputationScore,
  reputationLevel,
  verificationLevel,
  badges,
  issuesReported,
  issuesConfirmed,
  resolutionRate,
  isFollowing = false,
  variant = 'default',
  onClick,
  onFollow,
  onUnfollow,
}) => {
  const getVerificationBadge = () => {
    switch (verificationLevel) {
      case 'biometric':
        return <Badge variant="verified" size="sm" icon="🔐">Biometric</Badge>;
      case 'id':
        return <Badge variant="verified" size="sm" icon="✓">ID Verified</Badge>;
      case 'phone':
        return <Badge variant="info" size="sm" icon="📱">Phone</Badge>;
      default:
        return null;
    }
  };

  const getReputationColor = () => {
    if (reputationScore >= 90) return 'var(--success)';
    if (reputationScore >= 70) return 'var(--primary)';
    if (reputationScore >= 50) return 'var(--warning)';
    return 'var(--text-tertiary)';
  };

  const getReputationStars = () => {
    const stars = Math.floor(reputationScore / 20);
    return '⭐'.repeat(stars);
  };

  if (variant === 'compact') {
    return (
      <Card hoverable clickable onClick={onClick} className={styles.compactCard}>
        <div className={styles.compactContent}>
          <Avatar src={avatar} name={name} size="md" />
          <div className={styles.compactInfo}>
            <div className={styles.compactHeader}>
              <h3 className={styles.compactName}>{name}</h3>
              {getVerificationBadge()}
            </div>
            <p className={styles.compactStats}>
              {getReputationStars()} {reputationScore} • {issuesReported} issues
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card hoverable className={styles.card}>
      <div className={styles.header}>
        <Avatar src={avatar} name={name} size="xl" />
        <div className={styles.headerInfo}>
          <h3 className={styles.name}>{name}</h3>
          <div className={styles.verification}>{getVerificationBadge()}</div>
        </div>
      </div>

      <div className={styles.reputation}>
        <div className={styles.reputationHeader}>
          <span className={styles.reputationLabel}>Reputation</span>
          <span className={styles.reputationStars}>{getReputationStars()}</span>
        </div>
        <div className={styles.reputationBar}>
          <div
            className={styles.reputationFill}
            style={{
              width: `${reputationScore}%`,
              backgroundColor: getReputationColor(),
            }}
          />
        </div>
        <div className={styles.reputationInfo}>
          <span className={styles.reputationScore}>{reputationScore}/100</span>
          <span className={styles.reputationLevel}>{reputationLevel}</span>
        </div>
      </div>

      {bio && <p className={styles.bio}>{bio}</p>}

      {badges.length > 0 && (
        <div className={styles.badges}>
          {badges.slice(0, 3).map((badge, index) => (
            <Badge key={index} variant="default" size="sm">
              {badge}
            </Badge>
          ))}
          {badges.length > 3 && (
            <Badge variant="default" size="sm">
              +{badges.length - 3}
            </Badge>
          )}
        </div>
      )}

      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statValue}>{issuesReported}</span>
          <span className={styles.statLabel}>Reported</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{issuesConfirmed}</span>
          <span className={styles.statLabel}>Confirmed</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{resolutionRate}%</span>
          <span className={styles.statLabel}>Resolved</span>
        </div>
      </div>

      <div className={styles.actions}>
        {isFollowing ? (
          <Button variant="secondary" fullWidth onClick={onUnfollow}>
            Following
          </Button>
        ) : (
          <Button fullWidth onClick={onFollow}>
            Follow
          </Button>
        )}
        <Button variant="ghost" fullWidth onClick={onClick}>
          View Profile
        </Button>
      </div>
    </Card>
  );
};
