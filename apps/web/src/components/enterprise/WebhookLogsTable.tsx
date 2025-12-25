import React, { useState, useEffect } from 'react';
import { Card, Badge, Button } from '@/components/ui';
import styles from './WebhookLogsTable.module.css';

interface WebhookLog {
  id: string;
  event: string;
  timestamp: Date;
  success: boolean;
  statusCode?: number;
  attempts: number;
  response?: string;
}

interface WebhookLogsTableProps {
  webhookId: string;
  limit?: number;
}

export const WebhookLogsTable: React.FC<WebhookLogsTableProps> = ({
  webhookId,
  limit = 50,
}) => {
  const [logs, setLogs] = useState<WebhookLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState<WebhookLog | null>(null);

  useEffect(() => {
    fetchLogs();
  }, [webhookId]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/enterprise/webhooks/${webhookId}/logs?limit=${limit}`,
      );
      const data = await response.json();

      if (data.success) {
        setLogs(data.logs);
      }
    } catch (error) {
      console.error('Failed to fetch logs:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading logs...</div>;
  }

  return (
    <Card className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Webhook Logs</h3>
        <Button size="sm" variant="secondary" onClick={fetchLogs}>
          Refresh
        </Button>
      </div>

      <div className={styles.table}>
        <div className={styles.tableHeader}>
          <div className={styles.headerCell}>Event</div>
          <div className={styles.headerCell}>Timestamp</div>
          <div className={styles.headerCell}>Status</div>
          <div className={styles.headerCell}>Attempts</div>
          <div className={styles.headerCell}>Actions</div>
        </div>

        <div className={styles.tableBody}>
          {logs.map((log) => (
            <div key={log.id} className={styles.row}>
              <div className={styles.cell}>{log.event}</div>
              <div className={styles.cell}>
                {new Date(log.timestamp).toLocaleString()}
              </div>
              <div className={styles.cell}>
                <Badge variant={log.success ? 'success' : 'danger'}>
                  {log.success ? 'Success' : 'Failed'}
                  {log.statusCode && ` (${log.statusCode})`}
                </Badge>
              </div>
              <div className={styles.cell}>{log.attempts}</div>
              <div className={styles.cell}>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setSelectedLog(log)}
                >
                  Details
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {logs.length === 0 && (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}>📋</span>
          <p>No webhook logs yet</p>
        </div>
      )}

      {selectedLog && (
        <div className={styles.detailsOverlay} onClick={() => setSelectedLog(null)}>
          <div onClick={(e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation()}>
            <Card className={styles.detailsCard}>
              <h4>Log Details</h4>
              <pre className={styles.detailsContent}>
                {JSON.stringify(selectedLog, null, 2)}
              </pre>
              <Button onClick={() => setSelectedLog(null)}>Close</Button>
            </Card>
          </div>
        </div>
      )}
    </Card>
  );
};
