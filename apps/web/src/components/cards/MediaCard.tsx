import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import styles from './MediaCard.module.css';

export interface MediaCardProps {
  id: string;
  type: 'image' | 'video';
  url: string;
  thumbnail?: string;
  title?: string;
  caption?: string;
  uploadedBy?: string;
  uploadedAt?: string;
  verified?: boolean;
  onClick?: () => void;
}

export const MediaCard: React.FC<MediaCardProps> = ({
  id,
  type,
  url,
  thumbnail,
  title,
  caption,
  uploadedBy,
  uploadedAt,
  verified = false,
  onClick,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <Card hoverable clickable onClick={onClick} className={styles.card}>
      <div className={styles.mediaContainer}>
        {type === 'image' ? (
          <img src={url} alt={title || 'Media'} className={styles.media} />
        ) : (
          <div className={styles.videoContainer}>
            <img
              src={thumbnail || url}
              alt={title || 'Video'}
              className={styles.media}
            />
            {!isPlaying && (
              <div className={styles.playButton}>
                <svg width="48" height="48" viewBox="0 0 48 48" fill="white">
                  <circle cx="24" cy="24" r="24" fill="rgba(0,0,0,0.7)" />
                  <path d="M18 14l16 10-16 10V14z" />
                </svg>
              </div>
            )}
            <Badge variant="default" size="sm" className={styles.videoBadge}>
              🎥 Video
            </Badge>
          </div>
        )}

        {verified && (
          <div className={styles.verifiedBadge}>
            <Badge variant="verified" size="sm" icon="✓">
              Verified
            </Badge>
          </div>
        )}
      </div>

      {(title || caption || uploadedBy) && (
        <div className={styles.info}>
          {title && <h4 className={styles.title}>{title}</h4>}
          {caption && <p className={styles.caption}>{caption}</p>}
          {(uploadedBy || uploadedAt) && (
            <div className={styles.meta}>
              {uploadedBy && <span className={styles.uploader}>{uploadedBy}</span>}
              {uploadedAt && <span className={styles.date}>{uploadedAt}</span>}
            </div>
          )}
        </div>
      )}
    </Card>
  );
};
