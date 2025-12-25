import React, { useState } from 'react';
import { Card, Textarea, Select, Button, Alert } from '@/components/ui';
import styles from './ReportForm.module.css';

interface ReportFormProps {
  contentId: string;
  contentType: 'post' | 'comment' | 'user';
  onSubmit: (report: any) => void;
  onCancel?: () => void;
}

export const ReportForm: React.FC<ReportFormProps> = ({
  contentId,
  contentType,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    reason: 'spam',
    details: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentId,
          contentType,
          ...formData,
        }),
      });
      const data = await response.json();
      if (data.success) {
        onSubmit(data.report);
      } else {
        setError(data.error || 'Failed to submit report');
      }
    } catch (err) {
      setError('Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={styles.container}>
      <h2 className={styles.title}>Report Content</h2>
      <p className={styles.subtitle}>Help us keep the community safe</p>

      {error && <Alert variant="danger">{error}</Alert>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label>Reason for Report</label>
          <Select
            value={formData.reason}
            onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
            options={[
              { value: 'spam', label: 'Spam' },
              { value: 'harassment', label: 'Harassment' },
              { value: 'hate_speech', label: 'Hate Speech' },
              { value: 'violence', label: 'Violence' },
              { value: 'misinformation', label: 'Misinformation' },
              { value: 'other', label: 'Other' },
            ]}
          />
        </div>

        <div className={styles.field}>
          <label>Additional Details (Optional)</label>
          <Textarea
            value={formData.details}
            onChange={(e) => setFormData({ ...formData, details: e.target.value })}
            rows={4}
            placeholder="Provide more context..."
          />
        </div>

        <div className={styles.info}>
          <span className={styles.infoIcon}>ℹ️</span>
          <span>Reports are reviewed by our moderation team within 24 hours.</span>
        </div>

        <div className={styles.actions}>
          {onCancel && (
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" variant="danger" loading={loading}>
            Submit Report
          </Button>
        </div>
      </form>
    </Card>
  );
};
