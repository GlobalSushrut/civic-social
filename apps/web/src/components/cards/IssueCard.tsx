import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import styles from './IssueCard.module.css';

export interface IssueCardProps {
  id: string;
  title: string;
  description: string;
  category: 'road' | 'power' | 'water' | 'fire' | 'health' | 'safety' | 'other';
  categoryIcon?: string;
  status: 'open' | 'triaged' | 'quarantined' | 'escalated' | 'published' | 'resolved' | 'disputed';
  severity: 'small' | 'medium' | 'dangerous';
  location: string;
  distance?: string;
  reporterName?: string;
  reporterAvatar?: string;
  confirmCount: number;
  disputeCount: number;
  evidenceCount: number;
  images?: string[];
  createdAt: string;
  verificationLevel?: 'unverified' | 'community' | 'authority' | 'zk_verified';
  userRole?: 'user' | 'surva' | 'hansha' | 'star';
  variant?: 'default' | 'compact' | 'featured';
  onClick?: () => void;
  onConfirm?: () => void;
  onDispute?: () => void;
  onAddEvidence?: () => void;
  onApprove?: () => void;
  onQuarantine?: () => void;
  onEscalate?: () => void;
  onResolve?: () => void;
}

export const IssueCard: React.FC<IssueCardProps> = ({
  id,
  title,
  description,
  category,
  categoryIcon,
  status,
  severity,
  location,
  distance,
  reporterName,
  reporterAvatar,
  confirmCount,
  disputeCount,
  evidenceCount,
  images = [],
  createdAt,
  verificationLevel = 'unverified',
  userRole = 'user',
  variant = 'default',
  onClick,
  onConfirm,
  onDispute,
  onAddEvidence,
  onApprove,
  onQuarantine,
  onEscalate,
  onResolve,
}) => {
  const getStatusVariant = () => {
    switch (status) {
      case 'resolved':
        return 'success';
      case 'triaged':
        return 'info';
      case 'quarantined':
        return 'danger';
      case 'escalated':
        return 'warning';
      case 'published':
        return 'verified';
      case 'disputed':
        return 'warning';
      default:
        return 'default';
    }
  };

  const getStatusLabel = () => {
    switch (status) {
      case 'open': return '🟢 Open';
      case 'triaged': return '🟡 Under Review';
      case 'quarantined': return '🔴 Quarantined';
      case 'escalated': return '🟠 Escalated';
      case 'published': return '🟣 Published';
      case 'resolved': return '✅ Resolved';
      case 'disputed': return '⚠️ Disputed';
      default: return status;
    }
  };

  const getSeverityVariant = () => {
    switch (severity) {
      case 'dangerous':
        return 'danger';
      case 'medium':
        return 'warning';
      default:
        return 'success';
    }
  };

  const getSeverityLabel = () => {
    switch (severity) {
      case 'small': return '🟢 Low';
      case 'medium': return '🟡 Medium';
      case 'dangerous': return '🔴 High';
      default: return severity;
    }
  };

  const getCategoryIcon = () => {
    switch (category) {
      case 'road': return '🚧';
      case 'power': return '⚡';
      case 'water': return '🚰';
      case 'fire': return '🔥';
      case 'health': return '🏥';
      case 'safety': return '⚠️';
      case 'other': return '📌';
      default: return categoryIcon || '📍';
    }
  };

  const getVerificationBadge = () => {
    switch (verificationLevel) {
      case 'authority':
        return (
          <Badge variant="authority" size="sm" icon="🏛️">
            Authority Verified
          </Badge>
        );
      case 'community':
        return (
          <Badge variant="success" size="sm" icon="✓">
            Community Verified
          </Badge>
        );
      case 'zk_verified':
        return (
          <Badge variant="zk" size="sm" icon="🔐">
            ZK Verified
          </Badge>
        );
      default:
        return null;
    }
  };

  if (variant === 'compact') {
    return (
      <Card hoverable clickable onClick={onClick} className={styles.compactCard}>
        <div className={styles.compactContent}>
          <div className={styles.compactHeader}>
            <span className={styles.categoryIcon}>{categoryIcon || '📍'}</span>
            <div className={styles.compactInfo}>
              <h3 className={styles.compactTitle}>{title}</h3>
              <p className={styles.compactLocation}>
                📍 {location} {distance && `• ${distance}`}
              </p>
            </div>
            <Badge variant={getStatusVariant()} size="sm">
              {status}
            </Badge>
          </div>
          <div className={styles.compactStats}>
            <span>✓ {confirmCount}</span>
            <span>✗ {disputeCount}</span>
            <span>📷 {evidenceCount}</span>
          </div>
        </div>
      </Card>
    );
  }

  if (variant === 'featured') {
    return (
      <Card variant="elevated" className={styles.featuredCard}>
        {images.length > 0 && (
          <div className={styles.featuredImage}>
            <img src={images[0]} alt={title} />
            {images.length > 1 && (
              <div className={styles.imageCount}>+{images.length - 1}</div>
            )}
          </div>
        )}
        <div className={styles.featuredContent}>
          <div className={styles.featuredHeader}>
            <div className={styles.badges}>
              <Badge variant={getSeverityVariant()} size="sm">
                {getSeverityLabel()}
              </Badge>
              <Badge variant={getStatusVariant()} size="sm">
                {getStatusLabel()}
              </Badge>
              {getVerificationBadge()}
            </div>
            <span className={styles.issueId}>#{id.slice(-8)}</span>
          </div>
          
          <h2 className={styles.featuredTitle}>{title}</h2>
          <p className={styles.featuredDescription}>{description}</p>
          
          <div className={styles.featuredMeta}>
            <div className={styles.reporter}>
              <Avatar src={reporterAvatar} name={reporterName} size="sm" />
              <span>{reporterName || 'Anonymous'}</span>
            </div>
            <span className={styles.time}>{createdAt}</span>
          </div>
          
          <div className={styles.featuredActions}>
            <button onClick={onConfirm} className={styles.actionButton}>
              <span className={styles.actionIcon}>✓</span>
              <span>Confirm</span>
              <span className={styles.actionCount}>{confirmCount}</span>
            </button>
            <button onClick={onDispute} className={styles.actionButton}>
              <span className={styles.actionIcon}>✗</span>
              <span>Dispute</span>
              <span className={styles.actionCount}>{disputeCount}</span>
            </button>
            <button onClick={onAddEvidence} className={styles.actionButton}>
              <span className={styles.actionIcon}>📷</span>
              <span>Evidence</span>
              <span className={styles.actionCount}>{evidenceCount}</span>
            </button>
          </div>
        </div>
      </Card>
    );
  }

  // Default variant
  return (
    <Card hoverable className={styles.card}>
      <div className={styles.header}>
        <div className={styles.category}>
          <span className={styles.categoryIcon}>{categoryIcon || '📍'}</span>
          <span className={styles.categoryText}>{category}</span>
        </div>
        <div className={styles.badges}>
          <Badge variant={getStatusVariant()} size="sm">
            {status}
          </Badge>
          {getVerificationBadge()}
        </div>
      </div>

      {images.length > 0 && (
        <div className={styles.imageGallery}>
          <img src={images[0]} alt={title} className={styles.mainImage} />
          {images.length > 1 && (
            <div className={styles.imageOverlay}>+{images.length - 1} more</div>
          )}
        </div>
      )}

      <div className={styles.content} onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.description}>{description}</p>
        
        <div className={styles.meta}>
          <span className={styles.location}>📍 {location}</span>
          {distance && <span className={styles.distance}>{distance}</span>}
          <span className={styles.time}>{createdAt}</span>
        </div>
      </div>

      <div className={styles.footer}>
        <div className={styles.stats}>
          <span className={styles.stat}>
            <span className={styles.statIcon}>✓</span>
            {confirmCount} confirms
          </span>
          <span className={styles.stat}>
            <span className={styles.statIcon}>✗</span>
            {disputeCount} disputes
          </span>
          <span className={styles.stat}>
            <span className={styles.statIcon}>📷</span>
            {evidenceCount} evidence
          </span>
        </div>
        
        <div className={styles.actions}>
          {/* Regular User Actions */}
          {userRole === 'user' && (
            <>
              <button onClick={(e) => { e.stopPropagation(); onConfirm?.(); }} className={styles.actionBtn}>
                ✓ Confirm
              </button>
              <button onClick={(e) => { e.stopPropagation(); onDispute?.(); }} className={`${styles.actionBtn} ${styles.secondary}`}>
                ✗ Dispute
              </button>
              <button onClick={(e) => { e.stopPropagation(); onAddEvidence?.(); }} className={`${styles.actionBtn} ${styles.secondary}`}>
                📷 Evidence
              </button>
            </>
          )}
          
          {/* SURVA Member Actions */}
          {userRole === 'surva' && (
            <>
              <button onClick={(e) => { e.stopPropagation(); onApprove?.(); }} className={styles.actionBtn}>
                ✓ Approve
              </button>
              <button onClick={(e) => { e.stopPropagation(); onEscalate?.(); }} className={`${styles.actionBtn} ${styles.warning}`}>
                ⬆️ Escalate
              </button>
            </>
          )}
          
          {/* Hansha Validator Actions */}
          {userRole === 'hansha' && (
            <>
              <button onClick={(e) => { e.stopPropagation(); onQuarantine?.(); }} className={`${styles.actionBtn} ${styles.danger}`}>
                🚫 Quarantine
              </button>
              <button onClick={(e) => { e.stopPropagation(); onEscalate?.(); }} className={`${styles.actionBtn} ${styles.warning}`}>
                ⬆️ Escalate
              </button>
            </>
          )}
          
          {/* Star Authority Actions */}
          {userRole === 'star' && (
            <>
              <button onClick={(e) => { e.stopPropagation(); onResolve?.(); }} className={`${styles.actionBtn} ${styles.success}`}>
                ✅ Resolve
              </button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
};
