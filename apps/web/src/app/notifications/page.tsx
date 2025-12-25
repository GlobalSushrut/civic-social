'use client';

import { useState } from 'react';
import { NotificationCard } from '@/components/cards/NotificationCard';
import { Tabs } from '@/components/ui/Tabs';
import styles from './notifications.module.css';

const MOCK_NOTIFICATIONS = [
  {
    id: '1',
    type: 'issue_resolved' as const,
    title: 'Issue Resolved',
    body: 'The broken streetlight on Main Street has been fixed',
    actorName: 'City Authority',
    read: false,
    priority: 'medium' as const,
    createdAt: '2 hours ago',
  },
  {
    id: '2',
    type: 'issue_confirmed' as const,
    title: 'Issue Confirmed',
    body: 'Your report about water leak has been confirmed by 5 people',
    read: false,
    priority: 'high' as const,
    createdAt: '5 hours ago',
  },
  {
    id: '3',
    type: 'discussion_reply' as const,
    title: 'New Reply',
    body: 'Someone replied to your discussion about road repairs',
    actorName: 'John Doe',
    read: true,
    priority: 'low' as const,
    createdAt: '1 day ago',
  },
];

export default function Notifications() {
  const [activeTab, setActiveTab] = useState('all');
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  const handleMarkRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const tabs = [
    { id: 'all', label: 'All', count: notifications.length },
    { id: 'unread', label: 'Unread', count: notifications.filter(n => !n.read).length },
  ];

  const filteredNotifications = activeTab === 'unread'
    ? notifications.filter(n => !n.read)
    : notifications;

  return (
    <main className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>🔔 Notifications</h1>
      </div>

      <Tabs
        tabs={tabs.map(t => ({ id: t.id, label: `${t.label} (${t.count})` }))}
        defaultTab={activeTab}
        onChange={setActiveTab}
        variant="pills"
        fullWidth
      />

      <div className={styles.list}>
        {filteredNotifications.length === 0 ? (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}>📭</span>
            <p className={styles.emptyText}>No notifications</p>
          </div>
        ) : (
          filteredNotifications.map((notification) => (
            <NotificationCard
              key={notification.id}
              {...notification}
              onClick={() => console.log('View:', notification.id)}
              onMarkRead={() => handleMarkRead(notification.id)}
            />
          ))
        )}
      </div>
    </main>
  );
}
