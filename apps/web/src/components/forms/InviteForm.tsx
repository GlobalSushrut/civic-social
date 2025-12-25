import React, { useState } from 'react';
import { Card, Input, Textarea, Button, Alert } from '@/components/ui';
import styles from './InviteForm.module.css';

interface InviteFormProps {
  groupId: string;
  onSuccess: (invite: any) => void;
  onCancel?: () => void;
}

export const InviteForm: React.FC<InviteFormProps> = ({
  groupId,
  onSuccess,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    email: '',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/groups/${groupId}/invite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        onSuccess(data.invite);
        setFormData({ email: '', message: '' });
      } else {
        setError(data.error || 'Failed to send invite');
      }
    } catch (err) {
      setError('Failed to send invite');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={styles.container}>
      <h2 className={styles.title}>Invite Member</h2>

      {error && <Alert variant="danger">{error}</Alert>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label>Email Address *</label>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="member@example.com"
            required
          />
        </div>

        <div className={styles.field}>
          <label>Personal Message (Optional)</label>
          <Textarea
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            rows={4}
            placeholder="Add a personal note to your invitation..."
          />
        </div>

        <div className={styles.actions}>
          {onCancel && (
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" loading={loading}>
            Send Invitation
          </Button>
        </div>
      </form>
    </Card>
  );
};
