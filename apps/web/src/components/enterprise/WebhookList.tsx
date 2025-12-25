import React, { useState, useEffect } from 'react';
import { Card, Button, Badge } from '@/components/ui';
import styles from './WebhookList.module.css';

interface Webhook {
  id: string;
  url: string;
  events: string[];
  status: string;
  successCount: number;
  failureCount: number;
  lastTriggered?: Date;
  createdAt: Date;
}

interface WebhookListProps {
  groupId: string;
  onCreateWebhook: () => void;
  onEditWebhook: (webhook: Webhook) => void;
}

export const WebhookList: React.FC<WebhookListProps> = ({
  groupId,
  onCreateWebhook,
  onEditWebhook,
}) => {
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWebhooks();
  }, [groupId]);

  const fetchWebhooks = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/enterprise/groups/${groupId}/webhooks`);
      const data = await response.json();

      if (data.success) {
        setWebhooks(data.webhooks);
      }
    } catch (error) {
      console.error('Failed to fetch webhooks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTest = async (webhookId: string) => {
    try {
      const response = await fetch(`/api/enterprise/webhooks/${webhookId}/test`, {
        method: 'POST',
      });
      const data = await response.json();

      if (data.success) {
        alert('Webhook test successful!');
      } else {
        alert(`Webhook test failed: ${data.error}`);
      }
    } catch (error) {
      alert('Webhook test failed');
    }
  };

  const handleDelete = async (webhookId: string) => {
    if (!confirm('Are you sure you want to delete this webhook?')) return;

    try {
      await fetch(`/api/enterprise/webhooks/${webhookId}`, {
        method: 'DELETE',
      });

      setWebhooks(webhooks.filter((w) => w.id !== webhookId));
    } catch (error) {
      console.error('Failed to delete webhook:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="success">Active</Badge>;
      case 'paused':
        return <Badge variant="warning">Paused</Badge>;
      case 'failed':
        return <Badge variant="danger">Failed</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading webhooks...</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Webhooks</h2>
          <p className={styles.subtitle}>Receive real-time notifications for events</p>
        </div>
        <Button onClick={onCreateWebhook}>Create Webhook</Button>
      </div>

      {webhooks.length === 0 ? (
        <Card className={styles.emptyState}>
          <div className={styles.emptyIcon}>🔔</div>
          <h3>No Webhooks</h3>
          <p>Create your first webhook to receive event notifications</p>
          <Button onClick={onCreateWebhook}>Create Webhook</Button>
        </Card>
      ) : (
        <div className={styles.webhooksList}>
          {webhooks.map((webhook) => (
            <Card key={webhook.id} className={styles.webhookCard}>
              <div className={styles.webhookHeader}>
                <div className={styles.webhookUrl}>
                  <code>{webhook.url}</code>
                </div>
                {getStatusBadge(webhook.status)}
              </div>

              <div className={styles.webhookDetails}>
                <div className={styles.webhookEvents}>
                  <label>Events</label>
                  <div className={styles.eventsList}>
                    {webhook.events.map((event) => (
                      <Badge key={event} variant="info">
                        {event}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className={styles.webhookStats}>
                  <div className={styles.stat}>
                    <span className={styles.statValue}>{webhook.successCount}</span>
                    <span className={styles.statLabel}>Successful</span>
                  </div>

                  <div className={styles.stat}>
                    <span className={styles.statValue}>{webhook.failureCount}</span>
                    <span className={styles.statLabel}>Failed</span>
                  </div>

                  <div className={styles.stat}>
                    <span className={styles.statValue}>
                      {webhook.lastTriggered
                        ? new Date(webhook.lastTriggered).toLocaleDateString()
                        : 'Never'}
                    </span>
                    <span className={styles.statLabel}>Last Triggered</span>
                  </div>
                </div>
              </div>

              <div className={styles.webhookActions}>
                <Button size="sm" variant="secondary" onClick={() => handleTest(webhook.id)}>
                  Test
                </Button>
                <Button size="sm" variant="secondary" onClick={() => onEditWebhook(webhook)}>
                  Edit
                </Button>
                <Button size="sm" variant="danger" onClick={() => handleDelete(webhook.id)}>
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
