import React, { useState, useEffect } from 'react';
import { Card, StatCard } from '@/components/ui';
import { LineChart, BarChart } from '@/components/charts';
import styles from './APIUsageDashboard.module.css';

interface APIUsageDashboardProps {
  groupId: string;
  startDate: Date;
  endDate: Date;
}

export const APIUsageDashboard: React.FC<APIUsageDashboardProps> = ({
  groupId,
  startDate,
  endDate,
}) => {
  const [usage, setUsage] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsage();
  }, [groupId, startDate, endDate]);

  const fetchUsage = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      });

      const response = await fetch(
        `/api/enterprise/groups/${groupId}/api-usage?${params}`,
      );
      const data = await response.json();

      if (data.success) {
        setUsage(data.usage);
      }
    } catch (error) {
      console.error('Failed to fetch API usage:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !usage) {
    return <div className={styles.loading}>Loading API usage...</div>;
  }

  const endpointData = usage.requestsByEndpoint.map((item: any) => ({
    label: item.endpoint.replace('/api/', ''),
    value: item.count,
  }));

  const keyData = usage.requestsByKey.map((item: any) => ({
    label: item.keyName,
    value: item.count,
  }));

  return (
    <div className={styles.container}>
      <div className={styles.stats}>
        <StatCard
          title="Total Requests"
          value={usage.totalRequests.toLocaleString()}
          icon="🔌"
          color="blue"
        />
        <StatCard
          title="Error Rate"
          value={`${usage.errorRate.toFixed(2)}%`}
          icon="⚠️"
          color={usage.errorRate > 5 ? 'red' : 'green'}
        />
        <StatCard
          title="Avg Response Time"
          value={`${usage.avgResponseTime}ms`}
          icon="⚡"
          color="purple"
        />
      </div>

      <div className={styles.charts}>
        <Card className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Requests by Endpoint</h3>
          <BarChart data={endpointData} height={300} horizontal />
        </Card>

        <Card className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Requests by API Key</h3>
          <BarChart data={keyData} height={300} />
        </Card>
      </div>
    </div>
  );
};
