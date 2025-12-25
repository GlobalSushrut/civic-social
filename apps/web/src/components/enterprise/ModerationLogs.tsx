import React, { useState } from 'react';
import { Card, Badge, Avatar } from '@/components/ui';
import styles from './ModerationLogs.module.css';

interface ModerationLog {
  id: string;
  action: string;
  moderator: { name: string; avatar?: string };
  target: { type: string; id: string; title: string };
  reason?: string;
  timestamp: Date;
}

interface ModerationLogsProps {
  groupId: string;
}

export const ModerationLogs: React.FC<ModerationLogsProps> = ({ groupId }) => {
  const [logs] = useState<ModerationLog[]>([
    {
      id: '1',
      action: 'removed_post',
      moderator: { name: 'Admin User' },
      target: { type: 'post', id: 'p1', title: 'Spam post about...' },
      reason: 'Spam',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    {
      id: '2',
      action: 'banned_user',
      moderator: { name: 'Moderator' },
      target: { type: 'user', id: 'u1', title: 'john_doe' },
      reason: 'Harassment',
      timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000),
    },
  ]);

  const getActionBadge = (action: string) => {
    const variants: Record<string, any> = {
      removed_post: 'warning',
      banned_user: 'danger',
      approved_post: 'success',
      warned_user: 'info',
    };
    return <Badge variant={variants[action] || 'default'}>{action.replace(/_/g, ' ')}</Badge>;
  };

  return (
    <Card className={styles.container}>
      <h3 className={styles.title}>Moderation Logs</h3>

      <div className={styles.logs}>
        {logs.map((log) => (
          <div key={log.id} className={styles.logItem}>
            <Avatar name={log.moderator.name} src={log.moderator.avatar} size="sm" />
            
            <div className={styles.logContent}>
              <div className={styles.logHeader}>
                <span className={styles.moderator}>{log.moderator.name}</span>
                {getActionBadge(log.action)}
              </div>
              
              <div className={styles.logDetails}>
                <span className={styles.target}>
                  {log.target.type}: {log.target.title}
                </span>
                {log.reason && (
                  <span className={styles.reason}>Reason: {log.reason}</span>
                )}
              </div>
              
              <div className={styles.timestamp}>
                {new Date(log.timestamp).toLocaleString()}
              </div>
            </div>
          </div>
        ))}
      </div>

      {logs.length === 0 && (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>📋</span>
          <p>No moderation actions yet</p>
        </div>
      )}
    </Card>
  );
};
