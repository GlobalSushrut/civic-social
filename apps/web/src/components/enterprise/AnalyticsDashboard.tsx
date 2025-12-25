import React, { useState, useEffect } from 'react';
import { Card, StatCard } from '@/components/ui';
import styles from './AnalyticsDashboard.module.css';

interface AnalyticsDashboardProps {
  groupId: string;
  startDate: Date;
  endDate: Date;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  groupId,
  startDate,
  endDate,
}) => {
  const [dashboard, setDashboard] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, [groupId, startDate, endDate]);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      });

      const response = await fetch(
        `/api/enterprise/groups/${groupId}/analytics/dashboard?${params}`,
      );
      const data = await response.json();

      if (data.success) {
        setDashboard(data.dashboard);
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !dashboard) {
    return <div className={styles.loading}>Loading analytics...</div>;
  }

  return (
    <div className={styles.container}>
      {/* Overview Stats */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Overview</h2>
        <div className={styles.statsGrid}>
          <StatCard
            title="Total Members"
            value={dashboard.overview.totalMembers.toLocaleString()}
            change={{ value: dashboard.overview.growthRate, trend: 'up' }}
            icon="👥"
            color="blue"
          />
          <StatCard
            title="Active Members"
            value={dashboard.overview.activeMembers.toLocaleString()}
            description="Last 30 days"
            icon="⚡"
            color="green"
          />
          <StatCard
            title="Total Posts"
            value={dashboard.overview.totalPosts.toLocaleString()}
            icon="📝"
            color="purple"
          />
          <StatCard
            title="Total Engagement"
            value={dashboard.overview.totalEngagement.toLocaleString()}
            description={`${dashboard.engagement.engagementRate}% rate`}
            icon="💬"
            color="yellow"
          />
        </div>
      </div>

      {/* Engagement Trends */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Engagement Trends</h2>
        <div className={styles.chartsGrid}>
          <Card className={styles.chartCard}>
            <h3 className={styles.chartTitle}>Posts Per Day</h3>
            <div className={styles.chartPlaceholder}>
              <span>📊 Chart: {dashboard.engagement.postsPerDay.length} data points</span>
            </div>
          </Card>

          <Card className={styles.chartCard}>
            <h3 className={styles.chartTitle}>Comments Per Day</h3>
            <div className={styles.chartPlaceholder}>
              <span>📊 Chart: {dashboard.engagement.commentsPerDay.length} data points</span>
            </div>
          </Card>
        </div>
      </div>

      {/* Top Content */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Top Performing Content</h2>
        <Card>
          <div className={styles.topContent}>
            {dashboard.content.topPosts.map((post: any, index: number) => (
              <div key={post.id} className={styles.topItem}>
                <span className={styles.rank}>#{index + 1}</span>
                <div className={styles.topItemContent}>
                  <div className={styles.topItemTitle}>{post.title}</div>
                  <div className={styles.topItemMeta}>
                    {post.engagement} engagements
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Top Contributors */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Top Contributors</h2>
        <Card>
          <div className={styles.topContent}>
            {dashboard.content.topContributors.map((contributor: any, index: number) => (
              <div key={contributor.userId} className={styles.topItem}>
                <span className={styles.rank}>#{index + 1}</span>
                <div className={styles.topItemContent}>
                  <div className={styles.topItemTitle}>{contributor.name}</div>
                  <div className={styles.topItemMeta}>
                    {contributor.contributions} contributions
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Geography */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Member Distribution</h2>
        <Card>
          <div className={styles.geography}>
            {dashboard.geography.membersByLocation.map((location: any) => (
              <div key={location.location} className={styles.geoItem}>
                <span className={styles.geoLocation}>{location.location}</span>
                <div className={styles.geoBar}>
                  <div
                    className={styles.geoBarFill}
                    style={{
                      width: `${(location.count / dashboard.overview.totalMembers) * 100}%`,
                    }}
                  />
                </div>
                <span className={styles.geoCount}>{location.count}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
