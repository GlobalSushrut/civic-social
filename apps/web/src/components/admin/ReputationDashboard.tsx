import React, { useState, useEffect } from 'react';
import { Card, Badge, Progress, Spinner } from '@/components/ui';
import { Tabs, TabPanel } from '@/components/ui/Tabs';
import ContextualReputationView from './ContextualReputationView';
import styles from './ReputationDashboard.module.css';

interface ReputationMetrics {
  trustScore: number;
  confidence: number;
  reputationBand: string;
  metrics: {
    [key: string]: number;
  };
  riskFlags: {
    [key: string]: boolean;
  };
}

interface ReputationDashboardProps {
  entityType: 'admin' | 'group';
  entityId: string;
}

export const ReputationDashboard: React.FC<ReputationDashboardProps> = ({
  entityType,
  entityId,
}) => {
  const [metrics, setMetrics] = useState<ReputationMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchReputationData();
  }, [entityType, entityId]);

  const fetchReputationData = async () => {
    setLoading(true);
    try {
      // In a real implementation, this would be an API call
      // const response = await fetch(`/api/reputation-kernel/${entityType}/${entityId}`);
      // const data = await response.json();
      
      // Mock data for now
      const mockData: ReputationMetrics = {
        trustScore: entityType === 'admin' ? 78 : 65,
        confidence: 0.85,
        reputationBand: entityType === 'admin' ? 'A' : 'B',
        metrics: entityType === 'admin' 
          ? {
              approvalAccuracy: 0.92,
              disputeOutcomeScore: 0.85,
              responseTimeSLA: 0.78,
              evidenceQualityScore: 82,
              abusePenalty: 0,
            }
          : {
              memberConfirmationRate: 0.72,
              disputeRate: 12.5,
              repeatOffenderRate: 0.03,
              moderatorDiversity: 0.68,
              stabilityScore: 75,
            },
        riskFlags: {},
      };
      
      setMetrics(mockData);
    } catch (error) {
      console.error('Failed to fetch reputation data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getBandColor = (band: string) => {
    switch (band) {
      case 'S': return 'success';
      case 'A': return 'success';
      case 'B': return 'default';
      case 'C': return 'warning';
      case 'D': return 'danger';
      default: return 'default';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'success';
    if (score >= 75) return 'success';
    if (score >= 60) return 'default';
    if (score >= 40) return 'warning';
    return 'danger';
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <Spinner size="lg" />
        <p>Loading reputation data...</p>
      </div>
    );
  }

  if (!metrics) {
    return (
      <Card className={styles.errorCard}>
        <h3>Error Loading Reputation Data</h3>
        <p>Unable to load reputation metrics. Please try again later.</p>
      </Card>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          {entityType === 'admin' ? 'Admin Reputation' : 'Group Reputation'}
        </h2>
        <Badge 
          variant={getBandColor(metrics.reputationBand)}
          className={styles.bandBadge}
        >
          Tier {metrics.reputationBand}
        </Badge>
      </div>

      <div className={styles.scoreCard}>
        <div className={styles.scoreContainer}>
          <div className={styles.scoreCircle} data-score={getScoreColor(metrics.trustScore)}>
            <span className={styles.scoreValue}>{Math.round(metrics.trustScore)}</span>
          </div>
          <div className={styles.scoreLabels}>
            <div className={styles.scoreLabel}>Trust Score</div>
            <div className={styles.confidenceLabel}>
              Confidence: {Math.round(metrics.confidence * 100)}%
            </div>
          </div>
        </div>
        <div className={styles.scoreSummary}>
          {entityType === 'admin' ? (
            <p>This admin is performing at <strong>Tier {metrics.reputationBand}</strong> level, with high approval accuracy and good response times.</p>
          ) : (
            <p>This group is performing at <strong>Tier {metrics.reputationBand}</strong> level, with good member engagement and moderate dispute rates.</p>
          )}
        </div>
      </div>

      <div className={styles.tabs}>
        <Tabs
          tabs={[
            { id: 'overview', label: 'Overview' },
            { id: 'metrics', label: 'Detailed Metrics' },
            { id: 'contextual', label: 'Contextual View' },
            { id: 'history', label: 'History' },
            ...(Object.keys(metrics.riskFlags).length > 0 ? [{
              id: 'risks',
              label: 'Risk Flags (' + Object.keys(metrics.riskFlags).length + ')'
            }] : [])
          ]}
          defaultTab={activeTab}
          onChange={setActiveTab}
          variant="line"
          className={styles.tabsList}
        />
        
        <TabPanel tabId="overview" activeTab={activeTab} className={styles.tabContent}>
          <div className={styles.metricsGrid}>
            {entityType === 'admin' ? (
              <>
                <MetricCard 
                  title="Approval Accuracy" 
                  value={metrics.metrics.approvalAccuracy * 100} 
                  format="percent"
                  description="Percentage of decisions later confirmed as correct"
                />
                <MetricCard 
                  title="Dispute Outcomes" 
                  value={metrics.metrics.disputeOutcomeScore * 100} 
                  format="percent"
                  description="Percentage of disputes where admin's decision was upheld"
                />
                <MetricCard 
                  title="Response Time" 
                  value={metrics.metrics.responseTimeSLA * 100} 
                  format="percent"
                  description="SLA compliance for response times"
                />
                <MetricCard 
                  title="Evidence Quality" 
                  value={metrics.metrics.evidenceQualityScore} 
                  format="score"
                  description="Quality score for evidence provided in decisions"
                />
              </>
            ) : (
              <>
                <MetricCard 
                  title="Member Confirmation" 
                  value={metrics.metrics.memberConfirmationRate * 100} 
                  format="percent"
                  description="Percentage of posts confirmed by members"
                />
                <MetricCard 
                  title="Dispute Rate" 
                  value={metrics.metrics.disputeRate} 
                  format="rate"
                  description="Disputes per 1,000 posts"
                  inverted
                />
                <MetricCard 
                  title="Repeat Offenders" 
                  value={metrics.metrics.repeatOffenderRate * 100} 
                  format="percent"
                  description="Percentage of users with multiple violations"
                  inverted
                />
                <MetricCard 
                  title="Moderator Diversity" 
                  value={metrics.metrics.moderatorDiversity * 100} 
                  format="percent"
                  description="Diversity of moderation actions across moderators"
                />
              </>
            )}
          </div>
        </TabPanel>
        
        <TabPanel tabId="metrics" activeTab={activeTab} className={styles.tabContent}>
          <div className={styles.detailedMetrics}>
            <h3>Detailed Metrics Coming Soon</h3>
            <p>Expanded metrics and analytics will be available in the next update.</p>
          </div>
        </TabPanel>
        
        <TabPanel tabId="contextual" activeTab={activeTab} className={styles.tabContent}>
          <ContextualReputationView entityType={entityType} entityId={entityId} />
        </TabPanel>
        
        <TabPanel tabId="history" activeTab={activeTab} className={styles.tabContent}>
          <div className={styles.historyChart}>
            <h3>Reputation History</h3>
            <p>Historical trend data will be available in the next update.</p>
          </div>
        </TabPanel>
        
        {Object.keys(metrics.riskFlags).length > 0 && (
          <TabPanel tabId="risks" activeTab={activeTab} className={styles.tabContent}>
            <div className={styles.riskFlags}>
              <h3>Risk Flags</h3>
              <ul className={styles.riskList}>
                {Object.entries(metrics.riskFlags).map(([key, value]) => (
                  value && (
                    <li key={key} className={styles.riskItem}>
                      <Badge variant="default" className={styles.riskBadge}>!</Badge>
                      <div className={styles.riskInfo}>
                        <strong>{key.replace(/_/g, ' ')}</strong>
                        <p>This risk flag indicates potential issues that require attention.</p>
                      </div>
                    </li>
                  )
                ))}
              </ul>
            </div>
          </TabPanel>
        )}
      </div>
    </div>
  );
};

interface MetricCardProps {
  title: string;
  value: number;
  format: 'percent' | 'score' | 'rate';
  description: string;
  inverted?: boolean;
}

const MetricCard: React.FC<MetricCardProps> = ({ 
  title, 
  value, 
  format, 
  description,
  inverted = false,
}) => {
  const getProgressColor = (val: number, isInverted: boolean) => {
    if (isInverted) {
      if (val < 5) return 'success';
      if (val < 20) return 'default';
      if (val < 50) return 'warning';
      return 'danger';
    } else {
      if (val >= 90) return 'success';
      if (val >= 70) return 'default';
      if (val >= 50) return 'warning';
      return 'danger';
    }
  };

  const formatValue = (val: number, fmt: string) => {
    switch (fmt) {
      case 'percent':
        return `${Math.round(val)}%`;
      case 'score':
        return Math.round(val).toString();
      case 'rate':
        return val.toFixed(1);
      default:
        return val.toString();
    }
  };

  const progressValue = format === 'rate' ? Math.min(100, value * 2) : value;
  const color = getProgressColor(value, inverted);

  return (
    <div className={styles.metricCard}>
      <div className={styles.metricHeader}>
        <h4 className={styles.metricTitle}>{title}</h4>
        <span className={styles.metricValue} data-color={color}>
          {formatValue(value, format)}
        </span>
      </div>
      <Progress 
        value={progressValue} 
        max={100} 
        variant={color}
        className={styles.metricProgress}
      />
      <p className={styles.metricDescription}>{description}</p>
    </div>
  );
};
