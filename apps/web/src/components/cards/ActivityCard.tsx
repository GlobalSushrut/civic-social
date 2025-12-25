import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import styles from './ActivityCard.module.css';

export interface ActivityCardProps {
  id: string;
  action: string;
  description: string;
  location?: {
    lat: number;
    lon: number;
    address: string;
  };
  timestamp: string;
  signature: string;
  deviceId: string;
  verified: boolean;
  onClick?: () => void;
}

export const ActivityCard: React.FC<ActivityCardProps> = ({
  id,
  action,
  description,
  location,
  timestamp,
  signature,
  deviceId,
  verified,
  onClick,
}) => {
  const getActionIcon = () => {
    if (action.includes('issue')) return '📝';
    if (action.includes('confirm')) return '✓';
    if (action.includes('vote')) return '🗳️';
    if (action.includes('discuss')) return '💬';
    if (action.includes('question')) return '❓';
    return '📍';
  };

  return (
    <Card hoverable clickable onClick={onClick} className={styles.card}>
      <div className={styles.header}>
        <div className={styles.iconWrapper}>
          <span className={styles.icon}>{getActionIcon()}</span>
        </div>
        <div className={styles.info}>
          <h4 className={styles.action}>{action}</h4>
          <p className={styles.description}>{description}</p>
        </div>
        {verified && (
          <Badge variant="verified" size="sm" icon="✓">
            Verified
          </Badge>
        )}
      </div>

      <div className={styles.details}>
        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Timestamp</span>
          <span className={styles.detailValue}>{timestamp}</span>
        </div>

        {location && (
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Location</span>
            <span className={styles.detailValue}>
              📍 {location.address}
            </span>
          </div>
        )}

        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Device</span>
          <span className={styles.detailValue} title={deviceId}>
            {deviceId.slice(0, 16)}...
          </span>
        </div>

        <div className={styles.detailItem}>
          <span className={styles.detailLabel}>Signature</span>
          <span className={styles.detailValue} title={signature}>
            {signature.slice(0, 16)}...
          </span>
        </div>
      </div>
    </Card>
  );
};
