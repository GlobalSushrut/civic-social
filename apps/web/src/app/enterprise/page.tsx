'use client';

import { useState } from 'react';
import { Tabs, Button } from '@/components/ui';
import {
  BulkInviteModal,
  BulkImportModal,
  BulkExportModal,
  MemberListTable,
  SegmentBuilder,
  AnalyticsDashboard,
  APIKeyList,
  APIKeyCreateModal,
  WebhookList,
  BillingDashboard,
} from '@/components/enterprise';
import styles from './enterprise.module.css';

export default function EnterprisePage() {
  const [activeTab, setActiveTab] = useState('members');
  const [showBulkInvite, setShowBulkInvite] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [showBulkExport, setShowBulkExport] = useState(false);
  const [showSegmentBuilder, setShowSegmentBuilder] = useState(false);
  const [showAPIKeyCreate, setShowAPIKeyCreate] = useState(false);

  const groupId = 'demo-group-id'; // Replace with actual group ID

  const tabs = [
    { id: 'members', label: 'Members' },
    { id: 'analytics', label: 'Analytics' },
    { id: 'api', label: 'API Access' },
    { id: 'webhooks', label: 'Webhooks' },
    { id: 'billing', label: 'Billing' },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Enterprise Dashboard</h1>
          <p className={styles.subtitle}>
            Advanced tools for managing your business group
          </p>
        </div>
      </div>

      <Tabs tabs={tabs} defaultTab={activeTab} onChange={setActiveTab} />

      <div className={styles.content}>
        {activeTab === 'members' && (
          <div className={styles.membersTab}>
            <div className={styles.tabHeader}>
              <h2>Member Management</h2>
              <div className={styles.tabActions}>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowBulkExport(true)}
                >
                  Export
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowBulkImport(true)}
                >
                  Import
                </Button>
                <Button size="sm" onClick={() => setShowBulkInvite(true)}>
                  Bulk Invite
                </Button>
                <Button size="sm" onClick={() => setShowSegmentBuilder(true)}>
                  Create Segment
                </Button>
              </div>
            </div>

            {showSegmentBuilder ? (
              <SegmentBuilder
                onSave={(segment) => {
                  console.log('Segment created:', segment);
                  setShowSegmentBuilder(false);
                }}
                onCancel={() => setShowSegmentBuilder(false)}
              />
            ) : (
              <MemberListTable
                groupId={groupId}
                onMemberClick={(member) => console.log('View member:', member)}
                onBulkAction={(action, ids) =>
                  console.log('Bulk action:', action, ids)
                }
              />
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className={styles.analyticsTab}>
            <AnalyticsDashboard
              groupId={groupId}
              startDate={new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)}
              endDate={new Date()}
            />
          </div>
        )}

        {activeTab === 'api' && (
          <div className={styles.apiTab}>
            <APIKeyList
              groupId={groupId}
              onCreateKey={() => setShowAPIKeyCreate(true)}
            />
          </div>
        )}

        {activeTab === 'webhooks' && (
          <div className={styles.webhooksTab}>
            <WebhookList
              groupId={groupId}
              onCreateWebhook={() => console.log('Create webhook')}
              onEditWebhook={(webhook) => console.log('Edit webhook:', webhook)}
            />
          </div>
        )}

        {activeTab === 'billing' && (
          <div className={styles.billingTab}>
            <BillingDashboard groupId={groupId} />
          </div>
        )}
      </div>

      {/* Modals */}
      <BulkInviteModal
        isOpen={showBulkInvite}
        onClose={() => setShowBulkInvite(false)}
        groupId={groupId}
      />

      <BulkImportModal
        isOpen={showBulkImport}
        onClose={() => setShowBulkImport(false)}
        groupId={groupId}
      />

      <BulkExportModal
        isOpen={showBulkExport}
        onClose={() => setShowBulkExport(false)}
        groupId={groupId}
      />

      <APIKeyCreateModal
        isOpen={showAPIKeyCreate}
        onClose={() => setShowAPIKeyCreate(false)}
        groupId={groupId}
        onSuccess={(key) => {
          console.log('API key created:', key);
          setShowAPIKeyCreate(false);
        }}
      />
    </div>
  );
}
