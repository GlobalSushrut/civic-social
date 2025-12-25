import React, { useState } from 'react';
import { Card, Input, Textarea, Button, Alert } from '@/components/ui';
import styles from './MessageComposeForm.module.css';

interface MessageComposeFormProps {
  recipientId?: string;
  onSuccess: (message: any) => void;
  onCancel?: () => void;
}

export const MessageComposeForm: React.FC<MessageComposeFormProps> = ({
  recipientId,
  onSuccess,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    to: recipientId || '',
    subject: '',
    body: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (data.success) {
        onSuccess(data.message);
      } else {
        setError(data.error || 'Failed to send message');
      }
    } catch (err) {
      setError('Failed to send message');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={styles.container}>
      <h2 className={styles.title}>New Message</h2>
      {error && <Alert variant="danger">{error}</Alert>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label>To</label>
          <Input
            value={formData.to}
            onChange={(e) => setFormData({ ...formData, to: e.target.value })}
            placeholder="Username or email"
            required
          />
        </div>

        <div className={styles.field}>
          <label>Subject</label>
          <Input
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            placeholder="Message subject"
            required
          />
        </div>

        <div className={styles.field}>
          <label>Message</label>
          <Textarea
            value={formData.body}
            onChange={(e) => setFormData({ ...formData, body: e.target.value })}
            rows={8}
            placeholder="Type your message..."
            required
          />
        </div>

        <div className={styles.actions}>
          {onCancel && (
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" loading={loading}>
            Send Message
          </Button>
        </div>
      </form>
    </Card>
  );
};
