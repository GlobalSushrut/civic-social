import React, { useState } from 'react';
import { Modal, Button, Select, Alert } from '@/components/ui';
import styles from './BulkRoleChangeModal.module.css';

interface BulkRoleChangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
  memberIds: string[];
  onSuccess: () => void;
}

export const BulkRoleChangeModal: React.FC<BulkRoleChangeModalProps> = ({
  isOpen,
  onClose,
  groupId,
  memberIds,
  onSuccess,
}) => {
  const [newRole, setNewRole] = useState('member');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `/api/enterprise/groups/${groupId}/bulk-role-change`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            memberIds,
            newRole,
          }),
        },
      );

      const data = await response.json();

      if (data.success) {
        onSuccess();
        onClose();
      } else {
        setError(data.error || 'Failed to change roles');
      }
    } catch (err) {
      setError('Failed to change roles');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Change Member Roles"
      size="md"
    >
      <div className={styles.content}>
        {error && <Alert variant="danger">{error}</Alert>}

        <div className={styles.info}>
          <span className={styles.infoIcon}>ℹ️</span>
          <span>
            You are about to change the role for <strong>{memberIds.length}</strong>{' '}
            member(s)
          </span>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>New Role</label>
          <Select
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            options={[
              { value: 'member', label: 'Member' },
              { value: 'moderator', label: 'Moderator' },
              { value: 'admin', label: 'Admin' },
            ]}
          />
          <span className={styles.hint}>
            This will update the role for all selected members
          </span>
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            Change Roles
          </Button>
        </div>
      </div>
    </Modal>
  );
};
