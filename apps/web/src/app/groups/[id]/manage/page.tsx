'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { Tabs, Button, StatCard, Table, Badge, Alert, Input, Select, Textarea, Toggle, Card } from '@/components/ui';
import { apiFetch } from '@/lib/apiClient';
import styles from './manage.module.css';

type ManageOverview = {
  group: {
    id: string;
    name: string;
    slug: string;
    jurisdiction: string;
    requiresApproval: boolean;
    memberCount: number;
    subscriptionStatus: string | null;
  };
  counts: {
    pendingMembers: number;
    activeMembers: number;
    leadership: number;
    leadershipMax: number;
  };
  billing: {
    threshold: number;
    monthlyFeeUsd: number;
    requiresMaintenanceFee: boolean;
    maintenancePaid: boolean;
    blockedReason: string | null;
  };
  limits: {
    memberMax: number;
  };
};

type ManageMember = {
  id: string;
  profileId: string;
  role: string;
  permissions: string[];
  status: string;
  joinedAt: string;
};

type ManageCategory = {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  displayOrder?: number;
  isActive?: boolean;
};

type GroupDetails = {
  id: string;
  name: string;
  slug: string;
  type?: string;
  description?: string;
  jurisdiction: string;
  address?: string;
  privacy: string;
  membershipType: string;
  tier: string;
  businessType?: string;
  domain?: string;
  dataPrivacyLevel: string;
  showInNearbyFeed: boolean;
  isActive: boolean;
};

export default function GroupManagePage() {
  const params = useParams();
  const groupId = params.id as string;
  
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [overview, setOverview] = useState<ManageOverview | null>(null);
  const [pendingMembers, setPendingMembers] = useState<ManageMember[]>([]);
  const [activeMembers, setActiveMembers] = useState<ManageMember[]>([]);

  const [categories, setCategories] = useState<ManageCategory[]>([]);
  const [newCategory, setNewCategory] = useState<{ name: string; description: string; icon: string }>({
    name: '',
    description: '',
    icon: '',
  });

  const [groupDetails, setGroupDetails] = useState<GroupDetails | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<Partial<GroupDetails> | null>(null);

  const canShowBillingBlock = overview?.billing?.blockedReason && overview?.billing?.requiresMaintenanceFee;

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const ov = await apiFetch<{ success: true; overview: ManageOverview }>(
        `/groups/${groupId}/manage/overview`,
        { auth: true },
      );
      setOverview(ov.overview);

      const [pendingRes, activeRes, categoriesRes, groupRes] = await Promise.all([
        apiFetch<{ success: true; members: ManageMember[] }>(`/groups/${groupId}/manage/members`, {
          auth: true,
          query: { status: 'pending' },
        }),
        apiFetch<{ success: true; members: ManageMember[] }>(`/groups/${groupId}/manage/members`, {
          auth: true,
          query: { status: 'active' },
        }),
        apiFetch<{ success: true; categories: ManageCategory[] }>(`/groups/${groupId}/manage/categories`, {
          auth: true,
        }),
        apiFetch<{ success: true; group: GroupDetails }>(`/groups/${groupId}`, {
          auth: true,
        }),
      ]);
      setPendingMembers(pendingRes.members || []);
      setActiveMembers(activeRes.members || []);
      setCategories(categoriesRes.categories || []);
      setGroupDetails(groupRes.group);
      setSettingsDraft(groupRes.group);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to load group management data';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupId]);

  const tabs = useMemo(
    () => [
      { id: 'overview', label: 'Overview' },
      { id: 'approvals', label: 'Approvals' },
      { id: 'members', label: 'Members & Roles' },
      { id: 'jury', label: 'Jury' },
      { id: 'categories', label: 'Categories' },
      { id: 'settings', label: 'Settings' },
    ],
    [],
  );

  const approvePending = async (memberId: string, approved: boolean) => {
    try {
      await apiFetch(`/groups/${groupId}/manage/members/${memberId}/approve`, {
        method: 'POST',
        auth: true,
        body: { approved },
      });
      await loadAll();
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to update member status';
      setError(msg);
    }
  };

  const setRole = async (memberId: string, role: string) => {
    try {
      await apiFetch(`/groups/${groupId}/manage/members/${memberId}/role`, {
        method: 'POST',
        auth: true,
        body: { role },
      });
      await loadAll();
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to change role';
      setError(msg);
    }
  };

  const addCategory = async () => {
    try {
      await apiFetch(`/groups/${groupId}/manage/categories`, {
        method: 'POST',
        auth: true,
        body: {
          name: newCategory.name,
          description: newCategory.description || undefined,
          icon: newCategory.icon || undefined,
        },
      });
      setNewCategory({ name: '', description: '', icon: '' });
      await loadAll();
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to add category';
      setError(msg);
    }
  };

  const updateCategory = async (categoryId: string, patch: Partial<ManageCategory>) => {
    try {
      await apiFetch(`/groups/${groupId}/manage/categories/${categoryId}`, {
        method: 'PUT',
        auth: true,
        body: patch,
      });
      await loadAll();
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to update category';
      setError(msg);
    }
  };

  const deleteCategory = async (categoryId: string) => {
    try {
      await apiFetch(`/groups/${groupId}/manage/categories/${categoryId}/delete`, {
        method: 'POST',
        auth: true,
      });
      await loadAll();
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to delete category';
      setError(msg);
    }
  };

  const saveSettings = async () => {
    if (!settingsDraft) return;
    try {
      await apiFetch(`/groups/${groupId}/manage/settings`, {
        method: 'PUT',
        auth: true,
        body: {
          name: settingsDraft.name,
          description: settingsDraft.description,
          jurisdiction: settingsDraft.jurisdiction,
          address: settingsDraft.address,
          privacy: settingsDraft.privacy,
          membershipType: settingsDraft.membershipType,
          tier: settingsDraft.tier,
          businessType: settingsDraft.businessType,
          domain: settingsDraft.domain,
          dataPrivacyLevel: settingsDraft.dataPrivacyLevel,
          showInNearbyFeed: settingsDraft.showInNearbyFeed,
          isActive: settingsDraft.isActive,
        },
      });
      await loadAll();
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to save settings';
      setError(msg);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Group Management</h1>
          <p className={styles.subtitle}>{overview?.group?.name ? `# ${overview.group.name}` : 'Manage your group members and settings'}</p>
        </div>
        
        <div className={styles.actions}>
          <Button onClick={loadAll} disabled={loading}>Refresh</Button>
        </div>
      </div>

      {error && (
        <Alert variant="danger" title="Error">
          {error}
        </Alert>
      )}

      {canShowBillingBlock && (
        <Alert variant="warning" title="Maintenance fee required">
          {overview?.billing?.blockedReason}
        </Alert>
      )}

      {overview && overview.counts.leadership < 2 && (
        <Alert variant="warning" title="Leadership council minimum not met">
          Your group needs at least 2 leadership members (Admin/Owner/Jury). Promote an active member to Owner or Jury.
        </Alert>
      )}

      {/* Overview Stats */}
      <div className={styles.stats}>
        <StatCard
          title="Total Members"
          value={overview ? String(overview.group.memberCount) : loading ? '…' : '0'}
          description={overview ? `${overview.group.memberCount}/${overview.limits.memberMax}` : undefined}
          icon="👥"
          color="blue"
        />
        <StatCard
          title="Pending Approvals"
          value={overview ? String(overview.counts.pendingMembers) : loading ? '…' : '0'}
          description={overview?.group?.requiresApproval ? 'Requires approval' : 'Open join'}
          icon="⏳"
          color="yellow"
        />
        <StatCard
          title="Leadership"
          value={overview ? String(overview.counts.leadership) : loading ? '…' : '0'}
          description={overview ? `${overview.counts.leadership}/${overview.counts.leadershipMax}` : undefined}
          icon="👑"
          color="purple"
        />
        <StatCard
          title="Maintenance"
          value={overview ? (overview.billing.maintenancePaid ? 'Active' : 'Not Paid') : loading ? '…' : '—'}
          description={overview ? `$${overview.billing.monthlyFeeUsd}/month after ${overview.billing.threshold}+ members` : undefined}
          icon="💳"
          color={overview?.billing?.maintenancePaid ? 'green' : 'yellow'}
        />
      </div>

      {/* Tabs */}
      <Tabs
        tabs={tabs}
        defaultTab={activeTab}
        onChange={setActiveTab}
      />

      {/* Tab Content */}
      <div className={styles.tabContent}>
        {activeTab === 'overview' && (
          <div className={styles.analyticsTab}>
            <h2>Overview</h2>
            <p>Use the Approvals tab to accept new members and the Members & Roles tab to assign Owner/Jury roles.</p>
          </div>
        )}

        {activeTab === 'approvals' && (
          <div className={styles.membersTab}>
            <h2>Pending Approvals</h2>
            <Table
              loading={loading}
              data={pendingMembers}
              emptyMessage="No pending members"
              columns={[
                {
                  key: 'profileId',
                  header: 'Profile',
                  render: (m) => <span>{m.profileId}</span>,
                },
                {
                  key: 'role',
                  header: 'Role',
                  render: (m) => <Badge variant="info" size="sm">{m.role}</Badge>,
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  render: (m) => (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Button size="sm" variant="success" onClick={() => approvePending(m.id, true)}>
                        Approve
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => approvePending(m.id, false)}>
                        Reject
                      </Button>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        )}

        {activeTab === 'members' && (
          <div className={styles.membersTab}>
            <h2>Active Members & Roles</h2>
            <Table
              loading={loading}
              data={activeMembers}
              emptyMessage="No active members"
              columns={[
                {
                  key: 'profileId',
                  header: 'Profile',
                  render: (m) => <span>{m.profileId}</span>,
                },
                {
                  key: 'role',
                  header: 'Role',
                  render: (m) => {
                    const variant = m.role === 'admin' ? 'warning' : m.role === 'owner' ? 'verified' : m.role === 'jury' ? 'authority' : 'default';
                    return <Badge variant={variant as any} size="sm">{m.role}</Badge>;
                  },
                },
                {
                  key: 'setRole',
                  header: 'Set Role',
                  render: (m) => (
                    <select
                      value={m.role}
                      onChange={(e) => setRole(m.id, e.target.value)}
                      disabled={m.role === 'admin'}
                      style={{ padding: '6px 8px', border: '1px solid #d1d5db', borderRadius: 8 }}
                    >
                      <option value="admin">admin</option>
                      <option value="owner">owner</option>
                      <option value="jury">jury</option>
                      <option value="moderator">moderator</option>
                      <option value="member">member</option>
                      <option value="viewer">viewer</option>
                    </select>
                  ),
                },
              ]}
            />
          </div>
        )}

        {activeTab === 'jury' && (
          <div className={styles.membersTab}>
            <h2>Jury Panel</h2>
            <Table
              loading={loading}
              data={activeMembers.filter((m) => m.role === 'jury')}
              emptyMessage="No jury members"
              columns={[
                { key: 'profileId', header: 'Profile', render: (m) => <span>{m.profileId}</span> },
                { key: 'role', header: 'Role', render: (m) => <Badge variant="authority" size="sm">jury</Badge> },
              ]}
            />
            <p style={{ marginTop: 12, color: '#6b7280' }}>
              Jury members have special vote power. (Voting flows will be wired here next.)
            </p>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className={styles.membersTab}>
            <h2>Categories</h2>
            <p style={{ color: '#6b7280', marginTop: 6 }}>
              Categories are used to organize issues and workflows inside your group.
            </p>

            <div style={{ marginTop: 16, marginBottom: 16 }}>
              <Card variant="outlined" padding="md">
                <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 12 }}>
                  <Input
                    label="Icon"
                    value={newCategory.icon}
                    onChange={(e) => setNewCategory({ ...newCategory, icon: e.target.value })}
                    placeholder="📝"
                  />
                  <Input
                    label="Name"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                    placeholder="Maintenance"
                  />
                </div>
                <div style={{ marginTop: 12 }}>
                  <Input
                    fullWidth
                    label="Description (optional)"
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                    placeholder="What belongs in this category"
                  />
                </div>
                <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={addCategory}
                    disabled={loading || !newCategory.name.trim()}
                  >
                    Add Category
                  </Button>
                </div>
              </Card>
            </div>

            <Table
              loading={loading}
              data={categories}
              emptyMessage="No categories yet"
              columns={[
                {
                  key: 'icon',
                  header: 'Icon',
                  render: (c) => <span style={{ fontSize: 18 }}>{c.icon || '🏷️'}</span>,
                },
                {
                  key: 'name',
                  header: 'Name',
                  render: (c) => (
                    <Input
                      value={c.name}
                      onChange={(e) => {
                        const v = e.target.value;
                        setCategories((prev) => prev.map((x) => (x.id === c.id ? { ...x, name: v } : x)));
                      }}
                    />
                  ),
                },
                {
                  key: 'description',
                  header: 'Description',
                  render: (c) => (
                    <Input
                      value={c.description || ''}
                      onChange={(e) => {
                        const v = e.target.value;
                        setCategories((prev) => prev.map((x) => (x.id === c.id ? { ...x, description: v } : x)));
                      }}
                    />
                  ),
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  render: (c) => (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => updateCategory(c.id, { name: c.name, description: c.description, icon: c.icon })}
                      >
                        Save
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => deleteCategory(c.id)}>
                        Delete
                      </Button>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        )}

        {activeTab === 'settings' && (
          <div className={styles.settingsTab}>
            <h2>Settings</h2>
            {!settingsDraft ? (
              <p>Loading settings…</p>
            ) : (
              <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr', gap: 16, maxWidth: 720 }}>
                <Input
                  fullWidth
                  label="Group Name"
                  value={settingsDraft.name || ''}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, name: e.target.value })}
                />

                <Textarea
                  fullWidth
                  label="Description"
                  value={settingsDraft.description || ''}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, description: e.target.value })}
                  rows={4}
                />

                <Input
                  fullWidth
                  label="Jurisdiction"
                  value={settingsDraft.jurisdiction || ''}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, jurisdiction: e.target.value })}
                />

                <Input
                  fullWidth
                  label="Address"
                  value={settingsDraft.address || ''}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })}
                />

                <Select
                  fullWidth
                  label="Privacy"
                  value={String(settingsDraft.privacy || 'public')}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, privacy: e.target.value })}
                  options={[
                    { value: 'public', label: 'Public' },
                    { value: 'private', label: 'Private' },
                    { value: 'invite_only', label: 'Invite-only' },
                  ]}
                />

                <Select
                  fullWidth
                  label="Membership"
                  value={String(settingsDraft.membershipType || 'open')}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, membershipType: e.target.value })}
                  options={[
                    { value: 'open', label: 'Open' },
                    { value: 'approval_required', label: 'Approval required' },
                    { value: 'invite_only', label: 'Invite-only' },
                  ]}
                />

                <Select
                  fullWidth
                  label="Tier"
                  value={String(settingsDraft.tier || 'community')}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, tier: e.target.value })}
                  options={[
                    { value: 'community', label: 'Community' },
                    { value: 'star_business', label: 'Star Business' },
                  ]}
                />

                <Select
                  fullWidth
                  label="Business Type"
                  value={String(settingsDraft.businessType || '')}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, businessType: e.target.value })}
                  options={[
                    { value: '', label: '—' },
                    { value: 'company', label: 'Company' },
                    { value: 'rental_space', label: 'Rental Space' },
                    { value: 'business_association', label: 'Business Association' },
                    { value: 'service_provider', label: 'Service Provider' },
                    { value: 'educational', label: 'Educational' },
                    { value: 'other', label: 'Other' },
                  ]}
                />

                <Input
                  fullWidth
                  label="Domain"
                  value={settingsDraft.domain || ''}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, domain: e.target.value })}
                />

                <Select
                  fullWidth
                  label="Data Privacy Level"
                  value={String(settingsDraft.dataPrivacyLevel || 'open_source')}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, dataPrivacyLevel: e.target.value })}
                  options={[
                    { value: 'open_source', label: 'Open Source' },
                    { value: 'zk_private', label: 'ZK Private' },
                  ]}
                />

                <Toggle
                  checked={Boolean(settingsDraft.showInNearbyFeed)}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, showInNearbyFeed: e.target.checked })}
                  label="Show in Nearby Feed"
                  helperText={
                    overview && overview.counts.leadership < 2
                      ? 'Requires 2–10 leadership council members (Admin/Owner/Jury) before enabling.'
                      : 'If enabled, approved content can appear in nearby feed surfaces.'
                  }
                  disabled={Boolean(overview && overview.counts.leadership < 2)}
                />

                <Toggle
                  checked={Boolean(settingsDraft.isActive)}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, isActive: e.target.checked })}
                  label="Group Active"
                  helperText="Disable to suspend the group."
                />

                <div style={{ display: 'flex', gap: 12 }}>
                  <Button variant="secondary" onClick={() => setSettingsDraft(groupDetails)} disabled={loading}>
                    Reset
                  </Button>
                  <Button onClick={saveSettings} disabled={loading}>
                    Save Settings
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
