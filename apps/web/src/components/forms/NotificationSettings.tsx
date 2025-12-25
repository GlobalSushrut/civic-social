import React, { useState } from 'react';
import { Card, Checkbox, Button, Alert } from '@/components/ui';
import styles from './NotificationSettings.module.css';

interface NotificationSettingsProps {
  userId: string;
  initialSettings?: any;
  onSave: (settings: any) => void;
}

export const NotificationSettings: React.FC<NotificationSettingsProps> = ({
  userId,
  initialSettings,
  onSave,
}) => {
  const [settings, setSettings] = useState(initialSettings || {
    email: {
      newMessage: true,
      newComment: true,
      newFollower: true,
      groupInvite: true,
      weeklyDigest: false,
    },
    push: {
      newMessage: true,
      newComment: false,
      newFollower: true,
      groupInvite: true,
    },
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/users/${userId}/notifications`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      const data = await response.json();
      if (data.success) {
        onSave(data.settings);
      } else {
        setError(data.error || 'Failed to save settings');
      }
    } catch (err) {
      setError('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={styles.container}>
      <h2 className={styles.title}>Notification Settings</h2>
      {error && <Alert variant="danger">{error}</Alert>}

      <div className={styles.sections}>
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Email Notifications</h3>
          <div className={styles.options}>
            <Checkbox
              checked={settings.email.newMessage}
              onChange={(e) => setSettings({
                ...settings,
                email: { ...settings.email, newMessage: e.target.checked },
              })}
              label="New messages"
            />
            <Checkbox
              checked={settings.email.newComment}
              onChange={(e) => setSettings({
                ...settings,
                email: { ...settings.email, newComment: e.target.checked },
              })}
              label="New comments on your posts"
            />
            <Checkbox
              checked={settings.email.newFollower}
              onChange={(e) => setSettings({
                ...settings,
                email: { ...settings.email, newFollower: e.target.checked },
              })}
              label="New followers"
            />
            <Checkbox
              checked={settings.email.groupInvite}
              onChange={(e) => setSettings({
                ...settings,
                email: { ...settings.email, groupInvite: e.target.checked },
              })}
              label="Group invitations"
            />
            <Checkbox
              checked={settings.email.weeklyDigest}
              onChange={(e) => setSettings({
                ...settings,
                email: { ...settings.email, weeklyDigest: e.target.checked },
              })}
              label="Weekly digest"
            />
          </div>
        </div>

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Push Notifications</h3>
          <div className={styles.options}>
            <Checkbox
              checked={settings.push.newMessage}
              onChange={(e) => setSettings({
                ...settings,
                push: { ...settings.push, newMessage: e.target.checked },
              })}
              label="New messages"
            />
            <Checkbox
              checked={settings.push.newComment}
              onChange={(e) => setSettings({
                ...settings,
                push: { ...settings.push, newComment: e.target.checked },
              })}
              label="New comments"
            />
            <Checkbox
              checked={settings.push.newFollower}
              onChange={(e) => setSettings({
                ...settings,
                push: { ...settings.push, newFollower: e.target.checked },
              })}
              label="New followers"
            />
            <Checkbox
              checked={settings.push.groupInvite}
              onChange={(e) => setSettings({
                ...settings,
                push: { ...settings.push, groupInvite: e.target.checked },
              })}
              label="Group invitations"
            />
          </div>
        </div>
      </div>

      <div className={styles.actions}>
        <Button onClick={handleSave} loading={loading}>
          Save Settings
        </Button>
      </div>
    </Card>
  );
};
