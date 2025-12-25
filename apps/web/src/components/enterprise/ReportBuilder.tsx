import React, { useState } from 'react';
import { Card, Button, Input, Checkbox, Select } from '@/components/ui';
import styles from './ReportBuilder.module.css';

interface ReportBuilderProps {
  groupId: string;
  onSave: (report: any) => void;
  onCancel: () => void;
}

export const ReportBuilder: React.FC<ReportBuilderProps> = ({
  groupId,
  onSave,
  onCancel,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [metrics, setMetrics] = useState<string[]>(['totalMembers']);
  const [dimensions, setDimensions] = useState<string[]>(['date']);
  const [schedule, setSchedule] = useState<'none' | 'daily' | 'weekly' | 'monthly'>('none');
  const [recipients, setRecipients] = useState('');

  const availableMetrics = [
    { value: 'totalMembers', label: 'Total Members' },
    { value: 'activeMembers', label: 'Active Members' },
    { value: 'newMembers', label: 'New Members' },
    { value: 'totalPosts', label: 'Total Posts' },
    { value: 'totalComments', label: 'Total Comments' },
    { value: 'engagementRate', label: 'Engagement Rate' },
    { value: 'retentionRate', label: 'Retention Rate' },
  ];

  const availableDimensions = [
    { value: 'date', label: 'Date' },
    { value: 'role', label: 'Role' },
    { value: 'location', label: 'Location' },
    { value: 'contentType', label: 'Content Type' },
  ];

  const toggleMetric = (metric: string) => {
    setMetrics((prev) =>
      prev.includes(metric) ? prev.filter((m) => m !== metric) : [...prev, metric],
    );
  };

  const toggleDimension = (dimension: string) => {
    setDimensions((prev) =>
      prev.includes(dimension)
        ? prev.filter((d) => d !== dimension)
        : [...prev, dimension],
    );
  };

  const handleSave = () => {
    const report = {
      name,
      description,
      metrics,
      dimensions,
      schedule: schedule !== 'none' ? {
        frequency: schedule,
        recipients: recipients.split(',').map(e => e.trim()).filter(e => e),
      } : undefined,
    };
    onSave(report);
  };

  return (
    <Card className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Create Custom Report</h3>
        <p className={styles.subtitle}>
          Build a custom analytics report with your chosen metrics
        </p>
      </div>

      <div className={styles.form}>
        <div className={styles.field}>
          <label className={styles.label}>Report Name</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Monthly Member Growth"
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Description</label>
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what this report shows..."
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Metrics</label>
          <div className={styles.checkboxGrid}>
            {availableMetrics.map((metric) => (
              <Checkbox
                key={metric.value}
                checked={metrics.includes(metric.value)}
                onChange={() => toggleMetric(metric.value)}
                label={metric.label}
              />
            ))}
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Dimensions</label>
          <div className={styles.checkboxGrid}>
            {availableDimensions.map((dimension) => (
              <Checkbox
                key={dimension.value}
                checked={dimensions.includes(dimension.value)}
                onChange={() => toggleDimension(dimension.value)}
                label={dimension.label}
              />
            ))}
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Schedule (Optional)</label>
          <Select
            value={schedule}
            onChange={(e) => setSchedule(e.target.value as any)}
            options={[
              { value: 'none', label: 'No Schedule' },
              { value: 'daily', label: 'Daily' },
              { value: 'weekly', label: 'Weekly' },
              { value: 'monthly', label: 'Monthly' },
            ]}
          />
        </div>

        {schedule !== 'none' && (
          <div className={styles.field}>
            <label className={styles.label}>Email Recipients</label>
            <Input
              value={recipients}
              onChange={(e) => setRecipients(e.target.value)}
              placeholder="email1@example.com, email2@example.com"
            />
            <span className={styles.hint}>Separate multiple emails with commas</span>
          </div>
        )}

        <div className={styles.actions}>
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={!name || metrics.length === 0 || dimensions.length === 0}
          >
            Create Report
          </Button>
        </div>
      </div>
    </Card>
  );
};
