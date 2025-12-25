import React, { useState } from 'react';
import { Card, Button, Badge } from '@/components/ui';
import styles from './SegmentList.module.css';

interface Segment {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  filters: any;
  createdAt: Date;
}

interface SegmentListProps {
  groupId: string;
  onCreateSegment: () => void;
  onViewSegment: (segment: Segment) => void;
}

export const SegmentList: React.FC<SegmentListProps> = ({
  groupId,
  onCreateSegment,
  onViewSegment,
}) => {
  const [segments, setSegments] = useState<Segment[]>([
    {
      id: '1',
      name: 'Active Moderators',
      description: 'Moderators who have been active in the last 30 days',
      memberCount: 12,
      filters: {},
      createdAt: new Date(),
    },
    {
      id: '2',
      name: 'New Members',
      description: 'Members who joined in the last 7 days',
      memberCount: 45,
      filters: {},
      createdAt: new Date(),
    },
  ]);

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this segment?')) {
      setSegments(segments.filter(s => s.id !== id));
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Member Segments</h2>
          <p className={styles.subtitle}>
            Create and manage dynamic member groups
          </p>
        </div>
        <Button onClick={onCreateSegment}>Create Segment</Button>
      </div>

      <div className={styles.segmentsList}>
        {segments.map((segment) => (
          <Card key={segment.id} className={styles.segmentCard}>
            <div className={styles.segmentHeader}>
              <div className={styles.segmentInfo}>
                <h3 className={styles.segmentName}>{segment.name}</h3>
                <p className={styles.segmentDescription}>
                  {segment.description}
                </p>
              </div>
              <Badge variant="info">{segment.memberCount} members</Badge>
            </div>

            <div className={styles.segmentFooter}>
              <span className={styles.segmentDate}>
                Created {new Date(segment.createdAt).toLocaleDateString()}
              </span>
              <div className={styles.segmentActions}>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onViewSegment(segment)}
                >
                  View Members
                </Button>
                <Button size="sm" variant="secondary">
                  Message
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDelete(segment.id)}
                >
                  Delete
                </Button>
              </div>
            </div>
          </Card>
        ))}

        {segments.length === 0 && (
          <Card className={styles.empty}>
            <span className={styles.emptyIcon}>📊</span>
            <h3>No Segments Yet</h3>
            <p>Create your first segment to organize members</p>
            <Button onClick={onCreateSegment}>Create Segment</Button>
          </Card>
        )}
      </div>
    </div>
  );
};
