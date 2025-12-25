'use client';

import { useEffect, useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { IssueCard } from '@/components/cards/IssueCard';
import { Alert } from '@/components/ui/Alert';
import { apiFetch } from '@/lib/apiClient';
import styles from './groups.module.css';

type GroupSummary = {
  id: string;
  name: string;
  jurisdiction: string;
  memberCount: number;
  tier?: string;
};

type GroupMembership = {
  group: GroupSummary & {
    privacy?: string;
    membershipType?: string;
    requiresApproval?: boolean;
    isActive?: boolean;
  };
  membership: {
    id: string;
    role: string;
    status: string;
  };
  canManage: boolean;
};

type SelectedGroup = GroupSummary & {
  isMember?: boolean;
  isAdmin?: boolean;
  canManage?: boolean;
  membershipStatus?: string;
};

// Mock group posts
const MOCK_POSTS = [
  {
    id: 'post1',
    authorName: 'John Doe',
    authorAvatar: '',
    content: 'Noticed the streetlight on 5th Avenue is out. Should we report this to the city?',
    createdAt: '2 hours ago',
    status: 'approved' as const,
    reactions: 5,
  },
  {
    id: 'post2',
    authorName: 'Sarah Wilson',
    authorAvatar: '',
    content: 'Great news! The pothole on Main Street has been fixed. Thanks everyone for confirming!',
    createdAt: '5 hours ago',
    status: 'public' as const,
    reactions: 12,
  },
  {
    id: 'post3',
    authorName: 'Mike Chen',
    authorAvatar: '',
    content: 'Reminder: Community cleanup this Saturday at 9 AM. Meet at the park entrance.',
    createdAt: '1 day ago',
    status: 'approved' as const,
    reactions: 8,
  },
];

// Mock issues for group
const MOCK_GROUP_ISSUES = [
  {
    id: 'issue1',
    title: 'Streetlight out on 5th Avenue',
    description: 'Needs immediate attention',
    category: 'road' as const,
    status: 'open' as const,
    severity: 'medium' as const,
    location: '5th Avenue',
    distance: '0.2 km',
    confirmCount: 8,
    disputeCount: 0,
    evidenceCount: 2,
    createdAt: '2 hours ago',
    userRole: 'user' as const,
  },
];

// Mock members
const MOCK_MEMBERS = [
  { id: '1', name: 'John Doe', role: 'admin', joinedAt: '6 months ago', issuesReported: 12 },
  { id: '2', name: 'Sarah Wilson', role: 'verifier', joinedAt: '4 months ago', issuesReported: 8 },
  { id: '3', name: 'Mike Chen', role: 'member', joinedAt: '2 months ago', issuesReported: 3 },
];

export default function GroupsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [allGroups, setAllGroups] = useState<GroupSummary[]>([]);
  const [memberships, setMemberships] = useState<GroupMembership[]>([]);

  const myActiveMemberships = useMemo(
    () => memberships.filter((m) => m.membership.status === 'active'),
    [memberships],
  );

  const myGroupIds = useMemo(
    () => new Set(memberships.map((m) => m.group.id)),
    [memberships],
  );

  const myGroups = useMemo(
    () => myActiveMemberships.map((m) => ({
      ...m.group,
      isMember: true,
      isAdmin: m.membership.role === 'admin',
      canManage: m.canManage,
      membershipStatus: m.membership.status,
    })),
    [myActiveMemberships],
  );

  const availableGroups = useMemo(
    () => allGroups.filter((g) => !myGroupIds.has(g.id)),
    [allGroups, myGroupIds],
  );

  const [selectedGroup, setSelectedGroup] = useState<SelectedGroup | null>(null);
  const [activeTab, setActiveTab] = useState('feed');
  const [showJoinModal, setShowJoinModal] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [groupsRes, membershipsRes] = await Promise.all([
        apiFetch<{ success: true; groups: GroupSummary[] }>('/groups', { auth: true }),
        apiFetch<{ success: true; memberships: GroupMembership[] }>('/groups/my-memberships', { auth: true }),
      ]);
      setAllGroups(groupsRes.groups || []);
      setMemberships((membershipsRes.memberships || []) as any);

      const firstMembership = (membershipsRes.memberships || []).find(
        (m) => m.membership.status === 'active',
      );

      if (firstMembership) {
        setSelectedGroup({
          ...firstMembership.group,
          isMember: true,
          isAdmin: firstMembership.membership.role === 'admin',
          canManage: firstMembership.canManage,
          membershipStatus: firstMembership.membership.status,
        });
      } else {
        const firstGroup = groupsRes.groups && groupsRes.groups.length > 0 ? groupsRes.groups[0] : null;
        setSelectedGroup(
          firstGroup
            ? {
                ...firstGroup,
                isMember: false,
                isAdmin: false,
                canManage: false,
              }
            : null,
        );
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to load groups';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const joinGroup = async (groupId: string) => {
    try {
      await apiFetch(`/groups/${groupId}/join`, { method: 'POST', auth: true, body: {} });
      await load();
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to join group';
      setError(msg);
    }
  };

  const tabs = [
    { id: 'feed', label: '📝 Feed' },
    { id: 'issues', label: '🚨 Issues' },
    { id: 'marketplace', label: '🛒 Marketplace' },
    { id: 'members', label: '👥 Members' },
    { id: 'analytics', label: '📊 Stats' },
  ];

  return (
    <div className={styles.container}>
      {error && (
        <div style={{ padding: '0 16px' }}>
          <Alert variant="danger" title="Groups">{error}</Alert>
        </div>
      )}
      {/* Groups Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <h2 className={styles.sidebarTitle}>My Groups</h2>
          <Button size="sm" variant="ghost">
            ➕
          </Button>
        </div>

        {/* My Groups */}
        <div className={styles.groupsList}>
          {myGroups.map((group) => (
            <button
              key={group.id}
              className={`${styles.groupItem} ${selectedGroup?.id === group.id ? styles.groupItemActive : ''}`}
              onClick={() => setSelectedGroup(group)}
            >
              <div className={styles.groupIcon}>🏘️</div>
              <div className={styles.groupInfo}>
                <div className={styles.groupName}>{group.name}</div>
                <div className={styles.groupMeta}>
                  <span className={styles.memberCount}>👥 {group.memberCount}</span>
                  {group.isAdmin && <Badge variant="warning" size="sm">Admin</Badge>}
                  {group.canManage && !group.isAdmin && <Badge variant="verified" size="sm">Owner</Badge>}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Available Groups */}
        {availableGroups.length > 0 && (
          <>
            <div className={styles.sidebarDivider} />
            <div className={styles.sidebarHeader}>
              <h3 className={styles.sidebarSubtitle}>Discover</h3>
            </div>
            <div className={styles.groupsList}>
              {availableGroups.map((group) => (
                <div key={group.id} className={styles.groupItem}>
                  <div className={styles.groupIcon}>🏘️</div>
                  <div className={styles.groupInfo}>
                    <div className={styles.groupName}>{group.name}</div>
                    <div className={styles.groupMeta}>
                      <span className={styles.memberCount}>👥 {group.memberCount}</span>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={loading}
                    onClick={() => joinGroup(group.id)}
                  >
                    Join
                  </Button>
                </div>
              ))}
            </div>
          </>
        )}
      </aside>

      {/* Main Feed */}
      <main className={styles.main}>
        {loading && !selectedGroup && (
          <div style={{ padding: 24 }}>
            <Card>
              <div style={{ padding: 16 }}>Loading groups…</div>
            </Card>
          </div>
        )}

        {!selectedGroup && !loading && (
          <div style={{ padding: 24 }}>
            <Card>
              <div style={{ padding: 16 }}>No groups found.</div>
            </Card>
          </div>
        )}

        {selectedGroup && (
          <>
            {/* Group Header */}
            <div className={styles.groupHeader}>
              <div className={styles.groupHeaderInfo}>
                <h1 className={styles.groupTitle}># {selectedGroup.name}</h1>
                <p className={styles.groupJurisdiction}>{selectedGroup.jurisdiction}</p>
              </div>
              <div className={styles.groupHeaderActions}>
                <Button size="sm" variant="ghost">
                  👥 {selectedGroup.memberCount} members
                </Button>
                {selectedGroup.canManage && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => (window.location.href = `/groups/${selectedGroup.id}/manage`)}
                  >
                    ⚙️ Manage
                  </Button>
                )}
              </div>
            </div>

        {/* Quick Stats */}
        <div className={styles.statsGrid}>
          <Card className={styles.statCard}>
            <div className={styles.statValue}>12</div>
            <div className={styles.statLabel}>Active Issues</div>
          </Card>
          <Card className={styles.statCard}>
            <div className={styles.statValue}>24</div>
            <div className={styles.statLabel}>Members</div>
          </Card>
          <Card className={styles.statCard}>
            <div className={styles.statValue}>8</div>
            <div className={styles.statLabel}>Resolved This Month</div>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs
          tabs={tabs}
          defaultTab={activeTab}
          onChange={setActiveTab}
          variant="line"
          fullWidth
        />

        {/* Tab Content */}
        <div className={styles.tabContent}>
          {/* Feed Tab */}
          {activeTab === 'feed' && (
            <div className={styles.feed}>
              {MOCK_POSTS.map((post) => (
                <Card key={post.id} className={styles.postCard}>
                  <div className={styles.postHeader}>
                    <Avatar name={post.authorName} size="md" />
                    <div className={styles.postMeta}>
                      <span className={styles.authorName}>{post.authorName}</span>
                      <span className={styles.postTime}>{post.createdAt}</span>
                    </div>
                    {post.status === 'public' && (
                      <Badge variant="success" size="sm">✓ Public</Badge>
                    )}
                    {post.status === 'approved' && (
                      <Badge variant="info" size="sm">Approved</Badge>
                    )}
                  </div>
                  <p className={styles.postContent}>{post.content}</p>
                  <div className={styles.postActions}>
                    <button className={styles.actionButton}>
                      👍 {post.reactions}
                    </button>
                    <button className={styles.actionButton}>
                      💬 Reply
                    </button>
                    {selectedGroup.isAdmin && post.status === 'approved' && (
                      <button className={styles.actionButton}>
                        📢 Publish to Public
                      </button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Issues Tab */}
          {activeTab === 'issues' && (
            <div className={styles.issuesTab}>
              <div className={styles.issuesHeader}>
                <h3 className={styles.tabTitle}>Issues in {selectedGroup.jurisdiction}</h3>
                <Button size="sm">Filter</Button>
              </div>
              {MOCK_GROUP_ISSUES.map((issue) => (
                <IssueCard key={issue.id} {...issue} />
              ))}
            </div>
          )}

          {/* Members Tab */}
          {activeTab === 'members' && (
            <div className={styles.membersTab}>
              <div className={styles.membersHeader}>
                <h3 className={styles.tabTitle}>Group Members ({MOCK_MEMBERS.length})</h3>
                {selectedGroup.isAdmin && (
                  <Button size="sm">Invite</Button>
                )}
              </div>
              {MOCK_MEMBERS.map((member) => (
                <Card key={member.id} className={styles.memberCard}>
                  <Avatar name={member.name} size="lg" />
                  <div className={styles.memberInfo}>
                    <div className={styles.memberName}>{member.name}</div>
                    <div className={styles.memberMeta}>
                      <Badge variant={member.role === 'admin' ? 'warning' : member.role === 'verifier' ? 'verified' : 'default'}>
                        {member.role}
                      </Badge>
                      <span className={styles.memberJoined}>Joined {member.joinedAt}</span>
                    </div>
                    <div className={styles.memberStats}>
                      {member.issuesReported} issues reported
                    </div>
                  </div>
                  {selectedGroup.isAdmin && member.role !== 'admin' && (
                    <Button size="sm" variant="ghost">Manage</Button>
                  )}
                </Card>
              ))}
            </div>
          )}

          {/* Marketplace Tab */}
          {activeTab === 'marketplace' && (
            <div className={styles.marketplaceTab}>
              <Card className={styles.marketplaceHeader}>
                <div className={styles.marketplaceHeaderContent}>
                  <h3 className={styles.marketplaceTitle}>🛒 Group Marketplace</h3>
                  <p className={styles.marketplaceDescription}>
                    Create listings for products or services. All listings need admin approval before appearing in the public marketplace.
                  </p>
                </div>
                {selectedGroup.isMember && (
                  <Button>+ Create Listing</Button>
                )}
              </Card>

              {/* Pending Listings (Admin View) */}
              {selectedGroup.isAdmin && (
                <Card className={styles.pendingListingsCard}>
                  <h4 className={styles.sectionTitle}>⏳ Pending Approval</h4>
                  <div className={styles.pendingList}>
                    <div className={styles.pendingItem}>
                      <div className={styles.pendingInfo}>
                        <span className={styles.pendingTitle}>Used Laptop - Dell XPS 13</span>
                        <span className={styles.pendingAuthor}>by John Doe</span>
                      </div>
                      <div className={styles.pendingActions}>
                        <Button size="sm" variant="success">✓ Approve</Button>
                        <Button size="sm" variant="danger">✗ Reject</Button>
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              {/* Active Listings */}
              <div className={styles.listingsSection}>
                <h4 className={styles.sectionTitle}>Active Listings</h4>
                <p className={styles.sectionDescription}>
                  {selectedGroup.isMember 
                    ? "Your group's approved listings that appear in the public marketplace."
                    : "No active listings yet. Create your first listing to get started!"}
                </p>
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className={styles.analyticsTab}>
              <h3 className={styles.tabTitle}>Group Analytics</h3>
              <div className={styles.analyticsGrid}>
                <Card className={styles.analyticsCard}>
                  <div className={styles.analyticsValue}>45</div>
                  <div className={styles.analyticsLabel}>Total Issues Reported</div>
                </Card>
                <Card className={styles.analyticsCard}>
                  <div className={styles.analyticsValue}>32</div>
                  <div className={styles.analyticsLabel}>Issues Resolved</div>
                </Card>
                <Card className={styles.analyticsCard}>
                  <div className={styles.analyticsValue}>12</div>
                  <div className={styles.analyticsLabel}>Currently Active</div>
                </Card>
                <Card className={styles.analyticsCard}>
                  <div className={styles.analyticsValue}>24</div>
                  <div className={styles.analyticsLabel}>Active Members</div>
                </Card>
              </div>
            </div>
          )}
        </div>

            {/* New Post Input */}
            <div className={styles.newPostSection}>
              <Card className={styles.newPostCard}>
                <div className={styles.newPostInput}>
                  <Avatar name="You" size="md" />
                  <input
                    type="text"
                    placeholder="Share with your community..."
                    className={styles.postInput}
                    readOnly
                    onClick={() => console.log('Open post modal')}
                  />
                </div>
              </Card>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
