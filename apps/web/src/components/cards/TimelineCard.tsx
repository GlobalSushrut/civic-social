import React from 'react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import styles from './TimelineCard.module.css';

export interface TimelineEvent {
  id: string;
  type: 'created' | 'updated' | 'confirmed' | 'assigned' | 'resolved' | 'escalated';
  title: string;
  description: string;
  actorName: string;
  actorAvatar?: string;
  timestamp: string;
  metadata?: Record<string, any>;
}

export interface TimelineCardProps {
  events: TimelineEvent[];
  showAll?: boolean;
  maxVisible?: number;
  onShowMore?: () => void;
}

export const TimelineCard: React.FC<TimelineCardProps> = ({
  events,
  showAll = false,
  maxVisible = 5,
  onShowMore,
}) => {
  const visibleEvents = showAll ? events : events.slice(0, maxVisible);
  const hasMore = events.length > maxVisible && !showAll;

  const getEventIcon = (type: TimelineEvent['type']) => {
    switch (type) {
      case 'created':
        return '📝';
      case 'updated':
        return '✏️';
      case 'confirmed':
        return '✓';
      case 'assigned':
        return '👤';
      case 'resolved':
        return '🎉';
      case 'escalated':
        return '⬆️';
      default:
        return '📍';
    }
  };

  const getEventColor = (type: TimelineEvent['type']) => {
    switch (type) {
      case 'created':
        return 'var(--primary)';
      case 'updated':
        return 'var(--info)';
      case 'confirmed':
        return 'var(--success)';
      case 'assigned':
        return 'var(--warning)';
      case 'resolved':
        return 'var(--success)';
      case 'escalated':
        return 'var(--danger)';
      default:
        return 'var(--gray-400)';
    }
  };

  return (
    <Card className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>Timeline</h3>
        <Badge variant="default" size="sm">
          {events.length} events
        </Badge>
      </div>

      <div className={styles.timeline}>
        {visibleEvents.map((event, index) => (
          <div key={event.id} className={styles.event}>
            <div className={styles.eventLine}>
              <div
                className={styles.eventDot}
                style={{ backgroundColor: getEventColor(event.type) }}
              >
                <span className={styles.eventIcon}>{getEventIcon(event.type)}</span>
              </div>
              {index < visibleEvents.length - 1 && (
                <div
                  className={styles.eventConnector}
                  style={{ backgroundColor: getEventColor(event.type) }}
                />
              )}
            </div>

            <div className={styles.eventContent}>
              <div className={styles.eventHeader}>
                <h4 className={styles.eventTitle}>{event.title}</h4>
                <span className={styles.eventTime}>{event.timestamp}</span>
              </div>
              <p className={styles.eventDescription}>{event.description}</p>
              <div className={styles.eventActor}>
                <Avatar src={event.actorAvatar} name={event.actorName} size="xs" />
                <span className={styles.actorName}>{event.actorName}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {hasMore && (
        <button className={styles.showMore} onClick={onShowMore}>
          Show {events.length - maxVisible} more events
        </button>
      )}
    </Card>
  );
};
