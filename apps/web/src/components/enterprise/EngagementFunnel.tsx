import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui';
import { FunnelChart } from '@/components/charts';
import styles from './EngagementFunnel.module.css';

interface EngagementFunnelProps {
  groupId: string;
  startDate: Date;
  endDate: Date;
}

export const EngagementFunnel: React.FC<EngagementFunnelProps> = ({
  groupId,
  startDate,
  endDate,
}) => {
  const [funnel, setFunnel] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFunnel();
  }, [groupId, startDate, endDate]);

  const fetchFunnel = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      });

      const response = await fetch(
        `/api/enterprise/groups/${groupId}/analytics/funnel?${params}`,
      );
      const data = await response.json();

      if (data.success) {
        setFunnel(data.funnel);
      }
    } catch (error) {
      console.error('Failed to fetch funnel:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !funnel) {
    return <div className={styles.loading}>Loading funnel...</div>;
  }

  const funnelData = funnel.stages.map((stage: any) => ({
    label: stage.name,
    value: stage.count,
  }));

  return (
    <Card className={styles.container}>
      <h3 className={styles.title}>Engagement Funnel</h3>
      
      <FunnelChart data={funnelData} height={400} />

      <div className={styles.insights}>
        <h4 className={styles.insightsTitle}>Drop-off Analysis</h4>
        <div className={styles.dropoffList}>
          {funnel.dropoffAnalysis.map((item: any, index: number) => (
            <div key={index} className={styles.dropoffItem}>
              <span className={styles.dropoffStage}>
                {item.from} → {item.to}
              </span>
              <span className={styles.dropoffValue}>
                {item.dropoff.toFixed(1)}% drop-off
              </span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};
