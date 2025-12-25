import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import styles from './BadgeCard.module.css';

export interface BadgeCardProps {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  earned: boolean;
  earnedAt?: string;
  progress?: {
    current: number;
    total: number;
    label?: string;
  };
  onClick?: () => void;
}

export const BadgeCard: React.FC<BadgeCardProps> = ({
  id,
  name,
  description,
  icon,
  category,
  rarity,
  earned,
  earnedAt,
  progress,
  onClick,
}) => {
  const getRarityBadge = () => {
    switch (rarity) {
      case 'legendary':
        return <Badge variant="authority" size="sm">Legendary</Badge>;
      case 'epic':
        return <Badge variant="verified" size="sm">Epic</Badge>;
      case 'rare':
        return <Badge variant="info" size="sm">Rare</Badge>;
      default:
        return <Badge variant="default" size="sm">Common</Badge>;
    }
  };

  const getRarityGradient = () => {
    switch (rarity) {
      case 'legendary':
        return 'linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)';
      case 'epic':
        return 'linear-gradient(135deg, #a855f7 0%, #c084fc 100%)';
      case 'rare':
        return 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)';
      default:
        return 'linear-gradient(135deg, #6b7280 0%, #9ca3af 100%)';
    }
  };

  return (
    <Card
      hoverable
      clickable
      onClick={onClick}
      className={`${styles.card} ${!earned ? styles.locked : ''}`}
    >
      <div className={styles.header}>
        <span className={styles.category}>{category}</span>
        {getRarityBadge()}
      </div>

      <div
        className={styles.iconWrapper}
        style={{ background: earned ? getRarityGradient() : 'var(--gray-200)' }}
      >
        <span className={`${styles.icon} ${!earned ? styles.iconLocked : ''}`}>
          {earned ? icon : '🔒'}
        </span>
      </div>

      <div className={styles.content}>
        <h3 className={styles.name}>{name}</h3>
        <p className={styles.description}>{description}</p>
      </div>

      {earned && earnedAt && (
        <div className={styles.earned}>
          <span className={styles.earnedIcon}>✓</span>
          <span className={styles.earnedText}>Earned {earnedAt}</span>
        </div>
      )}

      {!earned && progress && (
        <div className={styles.progress}>
          <div className={styles.progressHeader}>
            <span className={styles.progressLabel}>{progress.label || 'Progress'}</span>
            <span className={styles.progressValue}>
              {progress.current} / {progress.total}
            </span>
          </div>
          <Progress
            value={progress.current}
            max={progress.total}
            variant="default"
            size="sm"
          />
        </div>
      )}
    </Card>
  );
};
