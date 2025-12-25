import React, { useState } from 'react';
import { Card, Textarea, Select, Button, Alert } from '@/components/ui';
import styles from './FeedbackForm.module.css';

interface FeedbackFormProps {
  onSubmit: (feedback: any) => void;
  onCancel?: () => void;
}

export const FeedbackForm: React.FC<FeedbackFormProps> = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    type: 'suggestion',
    message: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (data.success) {
        onSubmit(data.feedback);
      } else {
        setError(data.error || 'Failed to submit feedback');
      }
    } catch (err) {
      setError('Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={styles.container}>
      <h2 className={styles.title}>Send Feedback</h2>
      <p className={styles.subtitle}>Help us improve by sharing your thoughts</p>

      {error && <Alert variant="danger">{error}</Alert>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label>Feedback Type</label>
          <Select
            value={formData.type}
            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
            options={[
              { value: 'suggestion', label: 'Suggestion' },
              { value: 'bug', label: 'Bug Report' },
              { value: 'question', label: 'Question' },
              { value: 'other', label: 'Other' },
            ]}
          />
        </div>

        <div className={styles.field}>
          <label>Message</label>
          <Textarea
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            rows={6}
            placeholder="Tell us what's on your mind..."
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
            Submit Feedback
          </Button>
        </div>
      </form>
    </Card>
  );
};
