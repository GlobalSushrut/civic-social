'use client';

import { useState, useEffect } from 'react';
import styles from './CentralManagementDashboard.module.css';
import { ReputationDashboard } from './ReputationDashboard';

interface GlobalStats {
  total_groups: number;
  active_groups: number;
  suspended_groups: number;
  total_members: number;
  avg_members_per_group: number;
  new_groups_30d: number;
  active_7d: number;
}

interface RegionStats {
  region: string;
  group_count: number;
  member_count: number;
}

interface HealthStatus {
  healthy: number;
  warning: number;
  critical: number;
  needs_intervention: number;
}

export default function CentralManagementDashboard() {
  const [globalStats, setGlobalStats] = useState<GlobalStats | null>(null);
  const [regionStats, setRegionStats] = useState<RegionStats[]>([]);
  const [healthStatus, setHealthStatus] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'bulk' | 'health' | 'policy' | 'reputation'>('overview');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API calls
      const [stats, regions, health] = await Promise.all([
        fetch('/api/central/analytics/global').then(r => r.json()),
        fetch('/api/central/analytics/regions').then(r => r.json()),
        fetch('/api/central/health-check').then(r => r.json()),
      ]);

      setGlobalStats(stats.global);
      setRegionStats(regions.topRegions);
      setHealthStatus(health);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Central Management Dashboard</h1>
        <p className={styles.subtitle}>Managing 1M+ Groups Globally</p>
      </div>

      <div className={styles.tabs}>
        <button
          className={activeTab === 'overview' ? styles.tabActive : styles.tab}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={activeTab === 'bulk' ? styles.tabActive : styles.tab}
          onClick={() => setActiveTab('bulk')}
        >
          Bulk Operations
        </button>
        <button
          className={activeTab === 'health' ? styles.tabActive : styles.tab}
          onClick={() => setActiveTab('health')}
        >
          Health Monitor
        </button>
        <button
          className={activeTab === 'policy' ? styles.tabActive : styles.tab}
          onClick={() => setActiveTab('policy')}
        >
          Policy Management
        </button>
        <button
          className={activeTab === 'reputation' ? styles.tabActive : styles.tab}
          onClick={() => setActiveTab('reputation')}
        >
          Reputation Kernel
        </button>
      </div>

      {activeTab === 'overview' && (
        <OverviewTab globalStats={globalStats} regionStats={regionStats} healthStatus={healthStatus} />
      )}

      {activeTab === 'bulk' && <BulkOperationsTab />}

      {activeTab === 'health' && <HealthMonitorTab healthStatus={healthStatus} />}

      {activeTab === 'policy' && <PolicyManagementTab />}
      
      {activeTab === 'reputation' && <ReputationKernelTab />}
    </div>
  );
}

function OverviewTab({ globalStats, regionStats, healthStatus }: any) {
  return (
    <div className={styles.overviewTab}>
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>🌐</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{globalStats?.total_groups?.toLocaleString()}</div>
            <div className={styles.statLabel}>Total Groups</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}>✅</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{globalStats?.active_groups?.toLocaleString()}</div>
            <div className={styles.statLabel}>Active Groups</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}>👥</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{globalStats?.total_members?.toLocaleString()}</div>
            <div className={styles.statLabel}>Total Members</div>
          </div>
        </div>

        <div className={styles.statCard}>
          <div className={styles.statIcon}>📈</div>
          <div className={styles.statContent}>
            <div className={styles.statValue}>{globalStats?.new_groups_30d?.toLocaleString()}</div>
            <div className={styles.statLabel}>New Groups (30d)</div>
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <h3>Health Status</h3>
        <div className={styles.healthGrid}>
          <div className={`${styles.healthCard} ${styles.healthy}`}>
            <div className={styles.healthValue}>{healthStatus?.healthy}</div>
            <div className={styles.healthLabel}>Healthy</div>
          </div>
          <div className={`${styles.healthCard} ${styles.warning}`}>
            <div className={styles.healthValue}>{healthStatus?.warning}</div>
            <div className={styles.healthLabel}>Warning</div>
          </div>
          <div className={`${styles.healthCard} ${styles.critical}`}>
            <div className={styles.healthValue}>{healthStatus?.critical}</div>
            <div className={styles.healthLabel}>Critical</div>
          </div>
          <div className={`${styles.healthCard} ${styles.intervention}`}>
            <div className={styles.healthValue}>{healthStatus?.needs_intervention}</div>
            <div className={styles.healthLabel}>Needs Intervention</div>
          </div>
        </div>
      </div>

      <div className={styles.section}>
        <h3>Top Regions</h3>
        <div className={styles.regionList}>
          {regionStats?.map((region: RegionStats, index: number) => (
            <div key={index} className={styles.regionCard}>
              <div className={styles.regionRank}>#{index + 1}</div>
              <div className={styles.regionInfo}>
                <div className={styles.regionName}>{region.region}</div>
                <div className={styles.regionStats}>
                  {region.group_count} groups • {region.member_count?.toLocaleString()} members
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BulkOperationsTab() {
  const [operation, setOperation] = useState('');
  const [filters, setFilters] = useState({
    region: '',
    minMembers: '',
    maxMembers: '',
    status: '',
  });
  const [announcement, setAnnouncement] = useState('');
  const [reason, setReason] = useState('');

  const handleBulkOperation = async () => {
    try {
      const response = await fetch('/api/central/bulk-operation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          operation,
          filters,
          data: operation === 'send_announcement' ? { announcement } : { reason },
        }),
      });

      const result = await response.json();
      alert(`Operation queued! Job ID: ${result.jobId}\nAffected groups: ${result.affectedGroups}`);
    } catch (error) {
      console.error('Failed to execute bulk operation:', error);
    }
  };

  return (
    <div className={styles.bulkTab}>
      <div className={styles.bulkSection}>
        <h3>Bulk Operation</h3>
        <select
          className={styles.select}
          value={operation}
          onChange={(e) => setOperation(e.target.value)}
        >
          <option value="">Select operation...</option>
          <option value="suspend">Suspend Groups</option>
          <option value="activate">Activate Groups</option>
          <option value="send_announcement">Send Announcement</option>
          <option value="update_policy">Update Policy</option>
        </select>
      </div>

      <div className={styles.bulkSection}>
        <h3>Filters</h3>
        <div className={styles.filterGrid}>
          <input
            type="text"
            className={styles.input}
            placeholder="Region (e.g., California)"
            value={filters.region}
            onChange={(e) => setFilters({ ...filters, region: e.target.value })}
          />
          <input
            type="number"
            className={styles.input}
            placeholder="Min Members"
            value={filters.minMembers}
            onChange={(e) => setFilters({ ...filters, minMembers: e.target.value })}
          />
          <input
            type="number"
            className={styles.input}
            placeholder="Max Members"
            value={filters.maxMembers}
            onChange={(e) => setFilters({ ...filters, maxMembers: e.target.value })}
          />
          <select
            className={styles.select}
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">Any Status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {operation === 'send_announcement' && (
        <div className={styles.bulkSection}>
          <h3>Announcement</h3>
          <textarea
            className={styles.textarea}
            placeholder="Enter announcement message..."
            value={announcement}
            onChange={(e) => setAnnouncement(e.target.value)}
          />
        </div>
      )}

      {(operation === 'suspend' || operation === 'update_policy') && (
        <div className={styles.bulkSection}>
          <h3>Reason</h3>
          <textarea
            className={styles.textarea}
            placeholder="Enter reason..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>
      )}

      <button
        className={styles.executeButton}
        disabled={!operation}
        onClick={handleBulkOperation}
      >
        Execute Bulk Operation
      </button>

      <div className={styles.warning}>
        ⚠️ Bulk operations are queued and processed asynchronously. You'll receive a job ID to track progress.
      </div>
    </div>
  );
}

function HealthMonitorTab({ healthStatus }: any) {
  return (
    <div className={styles.healthTab}>
      <div className={styles.healthOverview}>
        <h3>System Health Overview</h3>
        <div className={styles.healthMetrics}>
          <div className={styles.metric}>
            <div className={styles.metricLabel}>Healthy Groups</div>
            <div className={`${styles.metricValue} ${styles.metricHealthy}`}>
              {healthStatus?.healthy}
            </div>
          </div>
          <div className={styles.metric}>
            <div className={styles.metricLabel}>Warning</div>
            <div className={`${styles.metricValue} ${styles.metricWarning}`}>
              {healthStatus?.warning}
            </div>
          </div>
          <div className={styles.metric}>
            <div className={styles.metricLabel}>Critical</div>
            <div className={`${styles.metricValue} ${styles.metricCritical}`}>
              {healthStatus?.critical}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.interventionSection}>
        <h3>Groups Needing Intervention</h3>
        <div className={styles.interventionCount}>
          {healthStatus?.needs_intervention} groups require immediate attention
        </div>
        <button className={styles.viewButton}>View Details</button>
      </div>
    </div>
  );
}

function PolicyManagementTab() {
  const [policyName, setPolicyName] = useState('');
  const [appliesTo, setAppliesTo] = useState('all');

  return (
    <div className={styles.policyTab}>
      <div className={styles.policySection}>
        <h3>Create Global Policy</h3>
        <input
          type="text"
          className={styles.input}
          placeholder="Policy Name"
          value={policyName}
          onChange={(e) => setPolicyName(e.target.value)}
        />
        <select
          className={styles.select}
          value={appliesTo}
          onChange={(e) => setAppliesTo(e.target.value)}
        >
          <option value="all">All Groups</option>
          <option value="region">By Region</option>
          <option value="size">By Size</option>
        </select>
        <button className={styles.createButton}>Create Policy</button>
      </div>
    </div>
  );
}

function ReputationKernelTab() {
  const [selectedEntityType, setSelectedEntityType] = useState<'admin' | 'group'>('admin');
  const [selectedEntityId, setSelectedEntityId] = useState('');
  const [adminList, setAdminList] = useState<Array<{id: string, name: string}>>([]);
  const [groupList, setGroupList] = useState<Array<{id: string, name: string}>>([]);
  
  useEffect(() => {
    // In a real implementation, fetch admins and groups from API
    setAdminList([
      { id: 'admin1', name: 'John Admin' },
      { id: 'admin2', name: 'Sarah Moderator' },
      { id: 'admin3', name: 'Michael Supervisor' },
    ]);
    
    setGroupList([
      { id: 'group1', name: 'Community Support' },
      { id: 'group2', name: 'Tech Enthusiasts' },
      { id: 'group3', name: 'Local Business Network' },
    ]);
  }, []);
  
  return (
    <div className={styles.reputationTab}>
      <div className={styles.reputationControls}>
        <div className={styles.entityTypeSelector}>
          <button 
            className={selectedEntityType === 'admin' ? styles.entityTypeActive : styles.entityType}
            onClick={() => setSelectedEntityType('admin')}
          >
            Admin Reputation
          </button>
          <button 
            className={selectedEntityType === 'group' ? styles.entityTypeActive : styles.entityType}
            onClick={() => setSelectedEntityType('group')}
          >
            Group Reputation
          </button>
        </div>
        
        <select
          className={styles.entitySelector}
          value={selectedEntityId}
          onChange={(e) => setSelectedEntityId(e.target.value)}
        >
          <option value="">Select {selectedEntityType === 'admin' ? 'an admin' : 'a group'}...</option>
          {selectedEntityType === 'admin' ? (
            adminList.map(admin => (
              <option key={admin.id} value={admin.id}>{admin.name}</option>
            ))
          ) : (
            groupList.map(group => (
              <option key={group.id} value={group.id}>{group.name}</option>
            ))
          )}
        </select>
      </div>
      
      {selectedEntityId ? (
        <ReputationDashboard 
          entityType={selectedEntityType} 
          entityId={selectedEntityId} 
        />
      ) : (
        <div className={styles.emptyState}>
          <div className={styles.emptyStateIcon}>⭐</div>
          <h3>Select an entity to view reputation metrics</h3>
          <p>Choose an admin or group from the dropdown above to see their reputation data</p>
        </div>
      )}
    </div>
  );
}
