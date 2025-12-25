import React, { useState } from 'react';
import { Card, Input, Textarea, Button, Alert, Checkbox } from '@/components/ui';
import styles from './EventCreateForm.module.css';

interface EventCreateFormProps {
  groupId: string;
  onSuccess: (event: any) => void;
  onCancel?: () => void;
}

export const EventCreateForm: React.FC<EventCreateFormProps> = ({
  groupId,
  onSuccess,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    location: '',
    isOnline: false,
    maxAttendees: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/groups/${groupId}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          maxAttendees: formData.maxAttendees ? parseInt(formData.maxAttendees) : null,
        }),
      });

      const data = await response.json();

      if (data.success) {
        onSuccess(data.event);
      } else {
        setError(data.error || 'Failed to create event');
      }
    } catch (err) {
      setError('Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={styles.container}>
      <h2 className={styles.title}>Create Event</h2>

      {error && <Alert variant="danger">{error}</Alert>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label>Event Title *</label>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Give your event a name"
            required
          />
        </div>

        <div className={styles.field}>
          <label>Description *</label>
          <Textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={4}
            placeholder="What's this event about?"
            required
          />
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label>Start Date & Time *</label>
            <Input
              type="datetime-local"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              required
            />
          </div>

          <div className={styles.field}>
            <label>End Date & Time *</label>
            <Input
              type="datetime-local"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              required
            />
          </div>
        </div>

        <div className={styles.field}>
          <Checkbox
            checked={formData.isOnline}
            onChange={(e) => setFormData({ ...formData, isOnline: e.target.checked })}
            label="This is an online event"
          />
        </div>

        <div className={styles.field}>
          <label>Location {!formData.isOnline && '*'}</label>
          <Input
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            placeholder={formData.isOnline ? 'Meeting link' : 'Event venue'}
            required={!formData.isOnline}
          />
        </div>

        <div className={styles.field}>
          <label>Max Attendees (Optional)</label>
          <Input
            type="number"
            value={formData.maxAttendees}
            onChange={(e) => setFormData({ ...formData, maxAttendees: e.target.value })}
            placeholder="Leave empty for unlimited"
            min={1}
          />
        </div>

        <div className={styles.actions}>
          {onCancel && (
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" loading={loading}>
            Create Event
          </Button>
        </div>
      </form>
    </Card>
  );
};
