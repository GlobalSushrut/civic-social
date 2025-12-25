import React, { useState } from 'react';
import { Card, Input, Textarea, Select, Button, Checkbox, Alert } from '@/components/ui';
import styles from './GroupCreateForm.module.css';

interface GroupCreateFormProps {
  onSuccess: (group: any) => void;
  onCancel: () => void;
}

export const GroupCreateForm: React.FC<GroupCreateFormProps> = ({
  onSuccess,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    privacy: 'public',
    allowMemberInvites: true,
    requireApproval: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        onSuccess(data.group);
      } else {
        setError(data.error || 'Failed to create group');
      }
    } catch (err) {
      setError('Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={styles.container}>
      <h2 className={styles.title}>Create New Group</h2>
      <p className={styles.subtitle}>Start a community around your interests</p>

      {error && <Alert variant="danger">{error}</Alert>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label className={styles.label}>Group Name *</label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter group name"
            required
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Description *</label>
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={4}
            placeholder="What is your group about?"
            required
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Category</label>
          <Select
            value={formData.category}
            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            options={[
              { value: '', label: 'Select a category' },
              { value: 'technology', label: 'Technology' },
              { value: 'business', label: 'Business' },
              { value: 'education', label: 'Education' },
              { value: 'entertainment', label: 'Entertainment' },
              { value: 'sports', label: 'Sports' },
              { value: 'other', label: 'Other' },
            ]}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Privacy</label>
          <Select
            value={formData.privacy}
            onChange={(e) => setFormData({ ...formData, privacy: e.target.value })}
            options={[
              { value: 'public', label: 'Public - Anyone can join' },
              { value: 'private', label: 'Private - Invite only' },
            ]}
          />
        </div>

        <div className={styles.checkboxes}>
          <Checkbox
            checked={formData.allowMemberInvites}
            onChange={(e) => setFormData({ ...formData, allowMemberInvites: e.target.checked })}
            label="Allow members to invite others"
          />
          <Checkbox
            checked={formData.requireApproval}
            onChange={(e) => setFormData({ ...formData, requireApproval: e.target.checked })}
            label="Require approval for new members"
          />
        </div>

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Create Group
          </Button>
        </div>
      </form>
    </Card>
  );
};
