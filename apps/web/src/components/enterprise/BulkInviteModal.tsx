import React, { useState } from 'react';
import { Modal, Button, Textarea, Select, Alert } from '@/components/ui';
import styles from './BulkInviteModal.module.css';

interface BulkInviteModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
}

export const BulkInviteModal: React.FC<BulkInviteModalProps> = ({
  isOpen,
  onClose,
  groupId,
}) => {
  const [emails, setEmails] = useState('');
  const [role, setRole] = useState('member');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    const emailList = emails
      .split(/[\n,;]/)
      .map((e) => e.trim())
      .filter((e) => e);

    if (emailList.length === 0) {
      setError('Please enter at least one email address');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`/api/enterprise/groups/${groupId}/bulk-invite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emails: emailList,
          role,
          message,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(true);
        setTimeout(() => {
          onClose();
          setEmails('');
          setMessage('');
          setSuccess(false);
        }, 2000);
      } else {
        setError(data.error || 'Failed to send invitations');
      }
    } catch (err) {
      setError('Failed to send invitations');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Bulk Invite Members" size="lg">
      <div className={styles.content}>
        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">Invitations sent successfully!</Alert>}

        <div className={styles.field}>
          <label className={styles.label}>
            Email Addresses
            <span className={styles.hint}>
              (Enter one per line, or separate with commas)
            </span>
          </label>
          <Textarea
            value={emails}
            onChange={(e) => setEmails(e.target.value)}
            placeholder="john@example.com&#10;jane@example.com&#10;bob@example.com"
            rows={8}
          />
          <div className={styles.count}>
            {emails.split(/[\n,;]/).filter((e) => e.trim()).length} email(s)
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Role</label>
          <Select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            options={[
              { value: 'member', label: 'Member' },
              { value: 'moderator', label: 'Moderator' },
              { value: 'admin', label: 'Admin' },
            ]}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>
            Custom Message <span className={styles.optional}>(Optional)</span>
          </label>
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Add a personal message to the invitation..."
            rows={3}
          />
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            Send Invitations
          </Button>
        </div>
      </div>
    </Modal>
  );
};
