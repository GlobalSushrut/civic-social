import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import styles from './ConfirmationCard.module.css';

export interface ConfirmationCardProps {
  id: string;
  confirmerName: string;
  confirmerAvatar?: string;
  confirmerRole: string;
  verificationLevel: number;
  weight: number;
  location: {
    lat: number;
    lon: number;
    address: string;
    distance?: string;
  };
  timestamp: string;
  note?: string;
  signature: string;
  onClick?: () => void;
}

export const ConfirmationCard: React.FC<ConfirmationCardProps> = ({
  id,
  confirmerName,
  confirmerAvatar,
  confirmerRole,
  verificationLevel,
  weight,
  location,
  timestamp,
  note,
  signature,
  onClick,
}) => {
  const getWeightBadge = () => {
    if (weight >= 100) return <Badge variant="authority" size="sm">Weight: {weight}</Badge>;
    if (weight >= 10) return <Badge variant="verified" size="sm">Weight: {weight}</Badge>;
    return <Badge variant="default" size="sm">Weight: {weight}</Badge>;
  };

  return (
    <Card hoverable clickable onClick={onClick} className={styles.card}>
      <div className={styles.header}>
        <Avatar src={confirmerAvatar} name={confirmerName} size="md" />
        <div className={styles.info}>
          <h4 className={styles.name}>{confirmerName}</h4>
          <p className={styles.role}>{confirmerRole}</p>
        </div>
        {getWeightBadge()}
      </div>

      {note && (
        <div className={styles.note}>
          <span className={styles.noteIcon}>💬</span>
          <p className={styles.noteText}>{note}</p>
        </div>
      )}

      <div className={styles.details}>
        <div className={styles.detailRow}>
          <span className={styles.detailLabel}>Location</span>
          <span className={styles.detailValue}>
            📍 {location.address}
            {location.distance && ` (${location.distance})`}
          </span>
        </div>

        <div className={styles.detailRow}>
          <span className={styles.detailLabel}>Timestamp</span>
          <span className={styles.detailValue}>{timestamp}</span>
        </div>

        <div className={styles.detailRow}>
          <span className={styles.detailLabel}>Verification</span>
          <span className={styles.detailValue}>
            Level {verificationLevel} • Weight {weight}x
          </span>
        </div>

        <div className={styles.detailRow}>
          <span className={styles.detailLabel}>Signature</span>
          <span className={styles.detailValue} title={signature}>
            {signature.slice(0, 32)}...
          </span>
        </div>
      </div>

      <div className={styles.verified}>
        <span className={styles.verifiedIcon}>✓</span>
        <span className={styles.verifiedText}>Cryptographically verified</span>
      </div>
    </Card>
  );
};
