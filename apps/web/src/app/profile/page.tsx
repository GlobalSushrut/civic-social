'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import styles from './profile.module.css';

// Mock user data
const MOCK_USER = {
  id: 'user123',
  displayName: 'John Doe',
  profileAddress: '0x7f9fade1c0d57a7af66ab4ead79fade1c0d57a7af66ab4ead7c2c2eb7b11a91385',
  verificationLevel: 0, // 0=generic, 1=voter, 2=council, 3=authority
  bio: 'Active community member interested in local civic issues.',
  avatarHash: '',
  reputation: 5,
  trustScore: 0.75,
  confirmations: 12,
  disputes: 3,
  evidenceAdded: 5,
  groupsJoined: 2,
  postsCount: 0,
  joinedAt: '3 months ago',
};

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showVerificationModal, setShowVerificationModal] = useState(false);

  const tabs = [
    { id: 'overview', label: '📊 Overview' },
    { id: 'activity', label: '📈 Activity' },
    { id: 'verification', label: '✓ Verification' },
    { id: 'settings', label: '⚙️ Settings' },
  ];

  const getVerificationBadge = () => {
    switch (MOCK_USER.verificationLevel) {
      case 0:
        return { icon: '🟢', label: 'Generic Profile', color: 'default', level: 'Level 0' };
      case 1:
        return { icon: '✓', label: 'Voter Verified', color: 'success', level: 'Level 1' };
      case 2:
        return { icon: '🛡️', label: 'Council Member', color: 'warning', level: 'Level 2' };
      case 3:
        return { icon: '🏛️', label: 'Authority', color: 'authority', level: 'Level 3' };
      default:
        return { icon: '🟢', label: 'Generic Profile', color: 'default', level: 'Level 0' };
    }
  };

  const badge = getVerificationBadge();

  return (
    <main className={styles.container}>
      {/* Profile Header */}
      <Card className={styles.headerCard}>
        <div className={styles.profileHeader}>
          <Avatar name={MOCK_USER.displayName} size="xl" />
          <div className={styles.profileInfo}>
            <div className={styles.nameSection}>
              <h1 className={styles.displayName}>{MOCK_USER.displayName}</h1>
              <Badge variant={badge.color as any}>
                {badge.icon} {badge.label}
              </Badge>
            </div>
            <p className={styles.bio}>{MOCK_USER.bio}</p>
            <div className={styles.profileAddress}>
              <span className={styles.addressLabel}>Profile Address:</span>
              <code className={styles.address}>{MOCK_USER.profileAddress.slice(0, 20)}...</code>
              <button className={styles.copyButton}>📋 Copy</button>
            </div>
          </div>
          <Button variant="secondary">Edit Profile</Button>
        </div>
      </Card>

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
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className={styles.overviewTab}>
            {/* Stats Grid */}
            <div className={styles.statsGrid}>
              <Card className={styles.statCard}>
                <div className={styles.statValue}>{MOCK_USER.reputation}/10</div>
                <div className={styles.statLabel}>Reputation</div>
              </Card>
              <Card className={styles.statCard}>
                <div className={styles.statValue}>{(MOCK_USER.trustScore * 100).toFixed(0)}%</div>
                <div className={styles.statLabel}>Trust Score</div>
              </Card>
              <Card className={styles.statCard}>
                <div className={styles.statValue}>{MOCK_USER.confirmations}</div>
                <div className={styles.statLabel}>Confirmations</div>
              </Card>
              <Card className={styles.statCard}>
                <div className={styles.statValue}>{MOCK_USER.groupsJoined}</div>
                <div className={styles.statLabel}>Groups Joined</div>
              </Card>
            </div>

            {/* Verification Status */}
            <Card className={styles.verificationCard}>
              <h3 className={styles.cardTitle}>Verification Status</h3>
              <div className={styles.verificationStatus}>
                <div className={styles.currentLevel}>
                  <span className={styles.levelBadge}>{badge.icon}</span>
                  <div>
                    <div className={styles.levelName}>{badge.label}</div>
                    <div className={styles.levelDescription}>{badge.level}</div>
                  </div>
                </div>

                <div className={styles.permissions}>
                  <h4 className={styles.permissionsTitle}>Your Permissions:</h4>
                  <ul className={styles.permissionsList}>
                    <li className={styles.permissionItem}>✓ View content</li>
                    <li className={styles.permissionItem}>✓ Confirm/Dispute issues</li>
                    <li className={styles.permissionItem}>✓ Add evidence</li>
                    {MOCK_USER.verificationLevel >= 1 && (
                      <>
                        <li className={styles.permissionItem}>✓ Join SURVA groups</li>
                        <li className={styles.permissionItem}>✓ Post in groups</li>
                        <li className={styles.permissionItem}>✓ Vote on verifications</li>
                      </>
                    )}
                    {MOCK_USER.verificationLevel >= 2 && (
                      <>
                        <li className={styles.permissionItem}>✓ Create groups</li>
                        <li className={styles.permissionItem}>✓ Approve posts</li>
                        <li className={styles.permissionItem}>✓ Publish to Nearby</li>
                      </>
                    )}
                    {MOCK_USER.verificationLevel >= 3 && (
                      <>
                        <li className={styles.permissionItem}>✓ Post to Verified feed</li>
                        <li className={styles.permissionItem}>✓ Mark issues resolved</li>
                        <li className={styles.permissionItem}>✓ Official statements</li>
                      </>
                    )}
                  </ul>
                </div>

                {MOCK_USER.verificationLevel < 3 && (
                  <Button onClick={() => setShowVerificationModal(true)}>
                    Apply for Higher Verification
                  </Button>
                )}
              </div>
            </Card>

            {/* Activity Summary */}
            <Card className={styles.activityCard}>
              <h3 className={styles.cardTitle}>Activity Summary</h3>
              <div className={styles.activityGrid}>
                <div className={styles.activityItem}>
                  <span className={styles.activityIcon}>✓</span>
                  <span className={styles.activityCount}>{MOCK_USER.confirmations}</span>
                  <span className={styles.activityLabel}>Confirmations</span>
                </div>
                <div className={styles.activityItem}>
                  <span className={styles.activityIcon}>✗</span>
                  <span className={styles.activityCount}>{MOCK_USER.disputes}</span>
                  <span className={styles.activityLabel}>Disputes</span>
                </div>
                <div className={styles.activityItem}>
                  <span className={styles.activityIcon}>📎</span>
                  <span className={styles.activityCount}>{MOCK_USER.evidenceAdded}</span>
                  <span className={styles.activityLabel}>Evidence Added</span>
                </div>
                <div className={styles.activityItem}>
                  <span className={styles.activityIcon}>💬</span>
                  <span className={styles.activityCount}>{MOCK_USER.postsCount}</span>
                  <span className={styles.activityLabel}>Posts</span>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Activity Tab */}
        {activeTab === 'activity' && (
          <div className={styles.activityTab}>
            <Card className={styles.activityHistoryCard}>
              <h3 className={styles.cardTitle}>Recent Activity</h3>
              <div className={styles.activityList}>
                <div className={styles.activityHistoryItem}>
                  <span className={styles.activityHistoryIcon}>✓</span>
                  <div className={styles.activityHistoryContent}>
                    <div className={styles.activityHistoryText}>Confirmed issue: Broken streetlight</div>
                    <div className={styles.activityHistoryTime}>2 hours ago</div>
                  </div>
                </div>
                <div className={styles.activityHistoryItem}>
                  <span className={styles.activityHistoryIcon}>📎</span>
                  <div className={styles.activityHistoryContent}>
                    <div className={styles.activityHistoryText}>Added evidence to water leak issue</div>
                    <div className={styles.activityHistoryTime}>5 hours ago</div>
                  </div>
                </div>
                <div className={styles.activityHistoryItem}>
                  <span className={styles.activityHistoryIcon}>👥</span>
                  <div className={styles.activityHistoryContent}>
                    <div className={styles.activityHistoryText}>Joined Downtown SURVA group</div>
                    <div className={styles.activityHistoryTime}>1 day ago</div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Verification Tab */}
        {activeTab === 'verification' && (
          <div className={styles.verificationTab}>
            <Card className={styles.verificationOptionsCard}>
              <h3 className={styles.cardTitle}>Verification Levels</h3>
              
              {/* Level 0 */}
              <div className={`${styles.levelCard} ${MOCK_USER.verificationLevel >= 0 ? styles.levelCardActive : ''}`}>
                <div className={styles.levelHeader}>
                  <span className={styles.levelIcon}>🟢</span>
                  <div>
                    <div className={styles.levelTitle}>Generic Profile</div>
                    <div className={styles.levelSubtitle}>Level 0 - Default</div>
                  </div>
                  {MOCK_USER.verificationLevel >= 0 && (
                    <Badge variant="success">✓ Current</Badge>
                  )}
                </div>
                <ul className={styles.levelFeatures}>
                  <li>View content</li>
                  <li>Confirm/Dispute issues</li>
                  <li>Add evidence</li>
                </ul>
              </div>

              {/* Level 1 */}
              <div className={`${styles.levelCard} ${MOCK_USER.verificationLevel >= 1 ? styles.levelCardActive : ''}`}>
                <div className={styles.levelHeader}>
                  <span className={styles.levelIcon}>✓</span>
                  <div>
                    <div className={styles.levelTitle}>Voter Verified</div>
                    <div className={styles.levelSubtitle}>Level 1 - Community Voted</div>
                  </div>
                  {MOCK_USER.verificationLevel === 1 && (
                    <Badge variant="success">✓ Current</Badge>
                  )}
                  {MOCK_USER.verificationLevel < 1 && (
                    <Button size="sm">Apply</Button>
                  )}
                </div>
                <ul className={styles.levelFeatures}>
                  <li>All Level 0 features</li>
                  <li>Join SURVA groups</li>
                  <li>Post in groups</li>
                  <li>Vote on verifications</li>
                </ul>
                {MOCK_USER.verificationLevel < 1 && (
                  <div className={styles.levelRequirements}>
                    <strong>Requirements:</strong> Identity proof + Location proof + 100 community votes
                  </div>
                )}
              </div>

              {/* Level 2 */}
              <div className={`${styles.levelCard} ${MOCK_USER.verificationLevel >= 2 ? styles.levelCardActive : ''}`}>
                <div className={styles.levelHeader}>
                  <span className={styles.levelIcon}>🛡️</span>
                  <div>
                    <div className={styles.levelTitle}>Council Member</div>
                    <div className={styles.levelSubtitle}>Level 2 - Company Verified</div>
                  </div>
                  {MOCK_USER.verificationLevel === 2 && (
                    <Badge variant="warning">✓ Current</Badge>
                  )}
                  {MOCK_USER.verificationLevel < 2 && MOCK_USER.verificationLevel >= 1 && (
                    <Button size="sm">Apply</Button>
                  )}
                </div>
                <ul className={styles.levelFeatures}>
                  <li>All Level 1 features</li>
                  <li>Create SURVA groups</li>
                  <li>Approve posts</li>
                  <li>Publish to Nearby</li>
                </ul>
                {MOCK_USER.verificationLevel < 2 && (
                  <div className={styles.levelRequirements}>
                    <strong>Requirements:</strong> Level 1 + KYC documents + Company verification
                  </div>
                )}
              </div>

              {/* Level 3 */}
              <div className={`${styles.levelCard} ${MOCK_USER.verificationLevel >= 3 ? styles.levelCardActive : ''}`}>
                <div className={styles.levelHeader}>
                  <span className={styles.levelIcon}>🏛️</span>
                  <div>
                    <div className={styles.levelTitle}>Authority</div>
                    <div className={styles.levelSubtitle}>Level 3 - Official Status</div>
                  </div>
                  {MOCK_USER.verificationLevel === 3 && (
                    <Badge variant="authority">✓ Current</Badge>
                  )}
                  {MOCK_USER.verificationLevel < 3 && (
                    <Button size="sm">Apply</Button>
                  )}
                </div>
                <ul className={styles.levelFeatures}>
                  <li>All Level 2 features</li>
                  <li>Post to Verified feed</li>
                  <li>Mark issues resolved</li>
                  <li>Official statements</li>
                </ul>
                {MOCK_USER.verificationLevel < 3 && (
                  <div className={styles.levelRequirements}>
                    <strong>Requirements:</strong> Official credentials (Government, Business, Professional, etc.)
                  </div>
                )}
              </div>
            </Card>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className={styles.settingsTab}>
            <Card className={styles.settingsCard}>
              <h3 className={styles.cardTitle}>Security</h3>
              <div className={styles.settingsList}>
                <Button variant="secondary">Export Private Key</Button>
                <Button variant="secondary">Backup Seed Phrase</Button>
                <Button variant="secondary">Change Password</Button>
              </div>
            </Card>

            <Card className={styles.settingsCard}>
              <h3 className={styles.cardTitle}>Account</h3>
              <div className={styles.settingsList}>
                <Button variant="secondary">Edit Profile</Button>
                <Button variant="secondary">Privacy Settings</Button>
                <Button variant="danger">Delete Account</Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </main>
  );
}
