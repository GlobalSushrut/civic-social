import React, { useState } from 'react';
import { Card, Button, Badge } from '@/components/ui';
import styles from './ReportList.module.css';

interface Report {
  id: string;
  name: string;
  description: string;
  schedule?: {
    frequency: string;
    recipients: string[];
  };
  lastRun?: Date;
  createdAt: Date;
}

interface ReportListProps {
  groupId: string;
  onCreateReport: () => void;
  onViewReport: (reportId: string) => void;
}

export const ReportList: React.FC<ReportListProps> = ({
  groupId,
  onCreateReport,
  onViewReport,
}) => {
  const [reports] = useState<Report[]>([
    {
      id: '1',
      name: 'Monthly Member Growth',
      description: 'Track member growth and retention metrics',
      schedule: { frequency: 'monthly', recipients: ['admin@example.com'] },
      lastRun: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    },
    {
      id: '2',
      name: 'Weekly Engagement Report',
      description: 'Content engagement and activity metrics',
      schedule: { frequency: 'weekly', recipients: ['team@example.com'] },
      lastRun: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
    },
  ]);

  const getFrequencyBadge = (frequency: string) => {
    const variants: Record<string, any> = {
      daily: 'info',
      weekly: 'success',
      monthly: 'warning',
    };
    return <Badge variant={variants[frequency] || 'default'}>{frequency}</Badge>;
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Custom Reports</h2>
          <p className={styles.subtitle}>View and manage your scheduled reports</p>
        </div>
        <Button onClick={onCreateReport}>Create Report</Button>
      </div>

      <div className={styles.reportsList}>
        {reports.map((report) => (
          <Card key={report.id} className={styles.reportCard}>
            <div className={styles.reportHeader}>
              <div className={styles.reportInfo}>
                <h3 className={styles.reportName}>{report.name}</h3>
                <p className={styles.reportDescription}>{report.description}</p>
              </div>
              {report.schedule && getFrequencyBadge(report.schedule.frequency)}
            </div>

            <div className={styles.reportMeta}>
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Last Run:</span>
                <span className={styles.metaValue}>
                  {report.lastRun
                    ? new Date(report.lastRun).toLocaleDateString()
                    : 'Never'}
                </span>
              </div>
              {report.schedule && (
                <div className={styles.metaItem}>
                  <span className={styles.metaLabel}>Recipients:</span>
                  <span className={styles.metaValue}>
                    {report.schedule.recipients.length}
                  </span>
                </div>
              )}
            </div>

            <div className={styles.reportActions}>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => onViewReport(report.id)}
              >
                View Report
              </Button>
              <Button size="sm" variant="secondary">
                Edit
              </Button>
              <Button size="sm" variant="secondary">
                Run Now
              </Button>
            </div>
          </Card>
        ))}

        {reports.length === 0 && (
          <Card className={styles.empty}>
            <span className={styles.emptyIcon}>📊</span>
            <h3>No Reports Yet</h3>
            <p>Create your first custom report</p>
            <Button onClick={onCreateReport}>Create Report</Button>
          </Card>
        )}
      </div>
    </div>
  );
};
