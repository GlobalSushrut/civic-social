import React, { useState } from 'react';
import { Modal, Button, Input, Checkbox, Alert } from '@/components/ui';
import styles from './WebhookCreateModal.module.css';

interface WebhookCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
  onSuccess: () => void;
}

export const WebhookCreateModal: React.FC<WebhookCreateModalProps> = ({
  isOpen,
  onClose,
  groupId,
  onSuccess,
}) => {
  const [url, setUrl] = useState('');
  const [events, setEvents] = useState<string[]>(['member.joined']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const availableEvents = [
    { value: 'member.joined', label: 'Member Joined' },
    { value: 'member.left', label: 'Member Left' },
    { value: 'post.created', label: 'Post Created' },
    { value: 'post.updated', label: 'Post Updated' },
    { value: 'post.deleted', label: 'Post Deleted' },
    { value: 'comment.created', label: 'Comment Created' },
    { value: 'issue.created', label: 'Issue Created' },
    { value: 'issue.resolved', label: 'Issue Resolved' },
  ];

  const toggleEvent = (event: string) => {
    setEvents((prev) =>
      prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event],
    );
  };

  const handleSubmit = async () => {
    if (!url) {
      setError('Please enter a webhook URL');
      return;
    }

    if (events.length === 0) {
      setError('Please select at least one event');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/enterprise/groups/${groupId}/webhooks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, events }),
      });

      const data = await response.json();

      if (data.success) {
        onSuccess();
        onClose();
        setUrl('');
        setEvents(['member.joined']);
      } else {
        setError(data.error || 'Failed to create webhook');
      }
    } catch (err) {
      setError('Failed to create webhook');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Webhook" size="md">
      <div className={styles.content}>
        {error && <Alert variant="danger">{error}</Alert>}

        <div className={styles.field}>
          <label className={styles.label}>Webhook URL</label>
          <Input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://your-domain.com/webhook"
            type="url"
          />
          <span className={styles.hint}>
            This URL will receive POST requests when events occur
          </span>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Events to Subscribe</label>
          <div className={styles.eventsList}>
            {availableEvents.map((event) => (
              <Checkbox
                key={event.value}
                checked={events.includes(event.value)}
                onChange={() => toggleEvent(event.value)}
                label={event.label}
              />
            ))}
          </div>
        </div>

        <div className={styles.info}>
          <span className={styles.infoIcon}>🔒</span>
          <div>
            <strong>Security:</strong> A secret key will be generated and included
            in the webhook signature header for verification.
          </div>
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            Create Webhook
          </Button>
        </div>
      </div>
    </Modal>
  );
};
