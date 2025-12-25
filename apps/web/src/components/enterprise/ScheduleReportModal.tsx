import React, { useState } from 'react';
import { Modal, Button, Select, Input, Alert } from '@/components/ui';
import styles from './ScheduleReportModal.module.css';

interface ScheduleReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportId: string;
  onSuccess: () => void;
}

export const ScheduleReportModal: React.FC<ScheduleReportModalProps> = ({
  isOpen,
  onClose,
  reportId,
  onSuccess,
}) => {
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [recipients, setRecipients] = useState('');
  const [time, setTime] = useState('09:00');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSchedule = async () => {
    if (!recipients) {
      setError('Please enter at least one recipient email');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `/api/enterprise/analytics/reports/${reportId}/schedule`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            frequency,
            recipients: recipients.split(',').map(e => e.trim()),
            time,
          }),
        },
      );

      const data = await response.json();

      if (data.success) {
        onSuccess();
        onClose();
      } else {
        setError(data.error || 'Failed to schedule report');
      }
    } catch (err) {
      setError('Failed to schedule report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Schedule Report"
      size="md"
    >
      <div className={styles.content}>
        {error && <Alert variant="danger">{error}</Alert>}

        <div className={styles.field}>
          <label className={styles.label}>Frequency</label>
          <Select
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as any)}
            options={[
              { value: 'daily', label: 'Daily' },
              { value: 'weekly', label: 'Weekly (Mondays)' },
              { value: 'monthly', label: 'Monthly (1st of month)' },
            ]}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Time</label>
          <Input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
          <span className={styles.hint}>Time in your local timezone</span>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Recipients</label>
          <Input
            value={recipients}
            onChange={(e) => setRecipients(e.target.value)}
            placeholder="email1@example.com, email2@example.com"
          />
          <span className={styles.hint}>Separate multiple emails with commas</span>
        </div>

        <div className={styles.preview}>
          <h4 className={styles.previewTitle}>Schedule Preview</h4>
          <p className={styles.previewText}>
            This report will be sent <strong>{frequency}</strong> at{' '}
            <strong>{time}</strong> to {recipients.split(',').length} recipient(s).
          </p>
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSchedule} loading={loading}>
            Schedule Report
          </Button>
        </div>
      </div>
    </Modal>
  );
};
