import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import styles from './EventCard.module.css';

export interface EventCardProps {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  organizerName: string;
  organizerAvatar?: string;
  attendeeCount: number;
  maxAttendees?: number;
  category: string;
  isAttending?: boolean;
  coverImage?: string;
  onClick?: () => void;
  onAttend?: () => void;
  onShare?: () => void;
}

export const EventCard: React.FC<EventCardProps> = ({
  id,
  title,
  description,
  date,
  time,
  location,
  organizerName,
  organizerAvatar,
  attendeeCount,
  maxAttendees,
  category,
  isAttending = false,
  coverImage,
  onClick,
  onAttend,
  onShare,
}) => {
  const isFull = maxAttendees ? attendeeCount >= maxAttendees : false;

  return (
    <Card hoverable clickable onClick={onClick} className={styles.card}>
      {coverImage && (
        <div className={styles.coverImage}>
          <img src={coverImage} alt={title} />
          <div className={styles.dateOverlay}>
            <div className={styles.dateMonth}>{date.split(' ')[0]}</div>
            <div className={styles.dateDay}>{date.split(' ')[1]}</div>
          </div>
        </div>
      )}

      <div className={styles.content}>
        <div className={styles.header}>
          <Badge variant="info" size="sm">
            {category}
          </Badge>
          {isFull && (
            <Badge variant="danger" size="sm">
              Full
            </Badge>
          )}
          {isAttending && (
            <Badge variant="success" size="sm" icon="✓">
              Attending
            </Badge>
          )}
        </div>

        <h3 className={styles.title}>{title}</h3>
        <p className={styles.description}>{description}</p>

        <div className={styles.details}>
          <div className={styles.detailItem}>
            <span className={styles.detailIcon}>📅</span>
            <span className={styles.detailText}>{date}</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailIcon}>🕐</span>
            <span className={styles.detailText}>{time}</span>
          </div>
          <div className={styles.detailItem}>
            <span className={styles.detailIcon}>📍</span>
            <span className={styles.detailText}>{location}</span>
          </div>
        </div>

        <div className={styles.organizer}>
          <Avatar src={organizerAvatar} name={organizerName} size="sm" />
          <div className={styles.organizerInfo}>
            <span className={styles.organizerLabel}>Organized by</span>
            <span className={styles.organizerName}>{organizerName}</span>
          </div>
        </div>

        <div className={styles.attendees}>
          <span className={styles.attendeeIcon}>👥</span>
          <span className={styles.attendeeText}>
            {attendeeCount} {maxAttendees && `/ ${maxAttendees}`} attending
          </span>
        </div>

        <div className={styles.actions}>
          {!isAttending && !isFull && (
            <Button
              fullWidth
              onClick={(e) => {
                e.stopPropagation();
                onAttend?.();
              }}
            >
              Attend Event
            </Button>
          )}
          {isAttending && (
            <Button
              variant="secondary"
              fullWidth
              onClick={(e) => {
                e.stopPropagation();
                onAttend?.();
              }}
            >
              Cancel Attendance
            </Button>
          )}
          <Button
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onShare?.();
            }}
            icon={
              <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
              </svg>
            }
          >
            Share
          </Button>
        </div>
      </div>
    </Card>
  );
};
