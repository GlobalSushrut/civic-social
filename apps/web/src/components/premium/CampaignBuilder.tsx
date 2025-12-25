import React, { useState } from 'react';
import { Card, Input, Textarea, Select, Button, Alert } from '@/components/ui';
import styles from './CampaignBuilder.module.css';

interface CampaignBuilderProps {
  groupId: string;
  onSuccess: (campaign: any) => void;
  onCancel?: () => void;
}

export const CampaignBuilder: React.FC<CampaignBuilderProps> = ({
  groupId,
  onSuccess,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    body: '',
    segment: 'all',
    scheduledFor: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/groups/${groupId}/campaigns`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (data.success) {
        onSuccess(data.campaign);
      } else {
        setError(data.error || 'Failed to create campaign');
      }
    } catch (err) {
      setError('Failed to create campaign');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={styles.container}>
      <h2 className={styles.title}>Create Email Campaign</h2>
      {error && <Alert variant="danger">{error}</Alert>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label>Campaign Name</label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Internal name for this campaign"
            required
          />
        </div>

        <div className={styles.field}>
          <label>Email Subject</label>
          <Input
            value={formData.subject}
            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            placeholder="What will recipients see?"
            required
          />
        </div>

        <div className={styles.field}>
          <label>Email Body</label>
          <Textarea
            value={formData.body}
            onChange={(e) => setFormData({ ...formData, body: e.target.value })}
            rows={10}
            placeholder="Write your email message..."
            required
          />
        </div>

        <div className={styles.field}>
          <label>Target Segment</label>
          <Select
            value={formData.segment}
            onChange={(e) => setFormData({ ...formData, segment: e.target.value })}
            options={[
              { value: 'all', label: 'All Members' },
              { value: 'active', label: 'Active Members' },
              { value: 'inactive', label: 'Inactive Members' },
            ]}
          />
        </div>

        <div className={styles.field}>
          <label>Schedule (Optional)</label>
          <Input
            type="datetime-local"
            value={formData.scheduledFor}
            onChange={(e) => setFormData({ ...formData, scheduledFor: e.target.value })}
          />
          <span className={styles.hint}>Leave empty to send immediately</span>
        </div>

        <div className={styles.actions}>
          {onCancel && (
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" loading={loading}>
            {formData.scheduledFor ? 'Schedule Campaign' : 'Send Now'}
          </Button>
        </div>
      </form>
    </Card>
  );
};
