import React, { useState, useEffect } from 'react';
import { Card, Badge } from '@/components/ui';
import styles from './RealTimeMetrics.module.css';

interface RealTimeMetricsProps {
  groupId: string;
}

export const RealTimeMetrics: React.FC<RealTimeMetricsProps> = ({ groupId }) => {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
    const interval = setInterval(fetchMetrics, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, [groupId]);

  const fetchMetrics = async () => {
    try {
      const response = await fetch(
        `/api/enterprise/groups/${groupId}/analytics/realtime`,
      );
      const data = await response.json();

      if (data.success) {
        setMetrics(data.metrics);
      }
    } catch (error) {
      console.error('Failed to fetch real-time metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !metrics) {
    return <div className={styles.loading}>Loading real-time metrics...</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>Real-Time Activity</h3>
        <div className={styles.liveBadge}>
          <span className={styles.liveDot}></span>
          Live
        </div>
      </div>

      <div className={styles.metricsGrid}>
        <Card className={styles.metricCard}>
          <div className={styles.metricValue}>{metrics.activeUsers}</div>
          <div className={styles.metricLabel}>Active Users</div>
        </Card>

        <Card className={styles.metricCard}>
          <div className={styles.metricValue}>
            {metrics.recentActivity.reduce((sum: number, a: any) => sum + a.count, 0)}
          </div>
          <div className={styles.metricLabel}>Actions (Last 5 min)</div>
        </Card>
      </div>

      <Card className={styles.activityCard}>
        <h4 className={styles.sectionTitle}>Current Activity</h4>
        <div className={styles.activityList}>
          {metrics.currentlyViewing.map((page: any) => (
            <div key={page.page} className={styles.activityItem}>
              <span className={styles.activityPage}>{page.page}</span>
              <Badge variant="info">{page.count} viewing</Badge>
            </div>
          ))}
        </div>
      </Card>

      <Card className={styles.activityCard}>
        <h4 className={styles.sectionTitle}>Recent Actions</h4>
        <div className={styles.actionsList}>
          {metrics.recentActivity.map((activity: any) => (
            <div key={activity.type} className={styles.actionItem}>
              <div className={styles.actionType}>
                {activity.type.replace(/_/g, ' ')}
              </div>
              <div className={styles.actionCount}>{activity.count}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card className={styles.healthCard}>
        <h4 className={styles.sectionTitle}>System Health</h4>
        <div className={styles.healthList}>
          {metrics.systemHealth.map((health: any) => (
            <div key={health.metric} className={styles.healthItem}>
              <div className={styles.healthMetric}>
                {health.metric.replace(/_/g, ' ')}
              </div>
              <div className={styles.healthValue}>
                <span>{health.value}</span>
                <Badge
                  variant={
                    health.status === 'good'
                      ? 'success'
                      : health.status === 'warning'
                      ? 'warning'
                      : 'danger'
                  }
                >
                  {health.status}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
