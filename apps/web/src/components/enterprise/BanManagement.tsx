import React, { useState } from 'react';
import { Card, Button, Input, Badge, Tabs } from '@/components/ui';
import styles from './BanManagement.module.css';

interface BannedUser {
  id: string;
  userId: string;
  name: string;
  email: string;
  reason: string;
  bannedBy: string;
  bannedAt: Date;
  expiresAt?: Date;
  type: 'permanent' | 'temporary';
}

interface BanManagementProps {
  groupId: string;
}

export const BanManagement: React.FC<BanManagementProps> = ({ groupId }) => {
  const [bannedUsers, setBannedUsers] = useState<BannedUser[]>([
    {
      id: '1',
      userId: 'user1',
      name: 'John Doe',
      email: 'john@example.com',
      reason: 'Spam',
      bannedBy: 'Admin',
      bannedAt: new Date(),
      type: 'permanent',
    },
  ]);
  const [filter, setFilter] = useState<'all' | 'permanent' | 'temporary'>('all');

  const handleUnban = (userId: string) => {
    if (confirm('Are you sure you want to unban this user?')) {
      setBannedUsers(bannedUsers.filter(u => u.userId !== userId));
    }
  };

  const filteredUsers = bannedUsers.filter(
    u => filter === 'all' || u.type === filter
  );

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Ban Management</h2>
        <div className={styles.filters}>
          <Button
            size="sm"
            variant={filter === 'all' ? 'primary' : 'secondary'}
            onClick={() => setFilter('all')}
          >
            All
          </Button>
          <Button
            size="sm"
            variant={filter === 'permanent' ? 'primary' : 'secondary'}
            onClick={() => setFilter('permanent')}
          >
            Permanent
          </Button>
          <Button
            size="sm"
            variant={filter === 'temporary' ? 'primary' : 'secondary'}
            onClick={() => setFilter('temporary')}
          >
            Temporary
          </Button>
        </div>
      </div>

      <div className={styles.usersList}>
        {filteredUsers.map((user) => (
          <Card key={user.id} className={styles.userCard}>
            <div className={styles.userInfo}>
              <div className={styles.userName}>{user.name}</div>
              <div className={styles.userEmail}>{user.email}</div>
            </div>

            <div className={styles.banInfo}>
              <div className={styles.banReason}>
                <strong>Reason:</strong> {user.reason}
              </div>
              <div className={styles.banDate}>
                Banned {new Date(user.bannedAt).toLocaleDateString()} by {user.bannedBy}
              </div>
              {user.expiresAt && (
                <div className={styles.banExpiry}>
                  Expires: {new Date(user.expiresAt).toLocaleDateString()}
                </div>
              )}
            </div>

            <div className={styles.userActions}>
              <Badge variant={user.type === 'permanent' ? 'danger' : 'warning'}>
                {user.type}
              </Badge>
              <Button
                size="sm"
                variant="success"
                onClick={() => handleUnban(user.userId)}
              >
                Unban
              </Button>
            </div>
          </Card>
        ))}

        {filteredUsers.length === 0 && (
          <Card className={styles.empty}>
            <span className={styles.emptyIcon}>✓</span>
            <p>No banned users</p>
          </Card>
        )}
      </div>
    </div>
  );
};
