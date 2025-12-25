import React from 'react';
import { Drawer, Badge, Button, Avatar } from '@/components/ui';
import { MemberActivityTimeline } from './MemberActivityTimeline';
import styles from './MemberDetailDrawer.module.css';

interface Member {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: string;
  status: string;
  joinedAt: Date;
  lastActive?: Date;
}

interface MemberDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  member: Member | null;
  groupId: string;
}

export const MemberDetailDrawer: React.FC<MemberDetailDrawerProps> = ({
  isOpen,
  onClose,
  member,
  groupId,
}) => {
  if (!member) return null;

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'owner': return 'authority';
      case 'admin': return 'verified';
      case 'moderator': return 'info';
      default: return 'default';
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'suspended': return 'warning';
      case 'banned': return 'danger';
      default: return 'default';
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Member Details"
      position="right"
      size="lg"
    >
      <div className={styles.container}>
        <div className={styles.profile}>
          <Avatar name={member.name} size="lg" />
          <div className={styles.profileInfo}>
            <h2 className={styles.name}>{member.name}</h2>
            <div className={styles.email}>{member.email}</div>
            <div className={styles.badges}>
              <Badge variant={getRoleBadgeVariant(member.role)}>
                {member.role}
              </Badge>
              <Badge variant={getStatusBadgeVariant(member.status)}>
                {member.status}
              </Badge>
            </div>
          </div>
        </div>

        <div className={styles.stats}>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Joined</div>
            <div className={styles.statValue}>
              {new Date(member.joinedAt).toLocaleDateString()}
            </div>
          </div>
          <div className={styles.stat}>
            <div className={styles.statLabel}>Last Active</div>
            <div className={styles.statValue}>
              {member.lastActive
                ? new Date(member.lastActive).toLocaleDateString()
                : 'Never'}
            </div>
          </div>
        </div>

        <div className={styles.actions}>
          <Button size="sm" variant="secondary">
            Change Role
          </Button>
          <Button size="sm" variant="secondary">
            Send Message
          </Button>
          <Button size="sm" variant="danger">
            Remove
          </Button>
        </div>

        <div className={styles.timeline}>
          <MemberActivityTimeline userId={member.userId} groupId={groupId} />
        </div>
      </div>
    </Drawer>
  );
};
