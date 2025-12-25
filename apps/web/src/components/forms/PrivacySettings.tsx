import React, { useState } from 'react';
import { Card, Select, Checkbox, Button, Alert } from '@/components/ui';
import styles from './PrivacySettings.module.css';

interface PrivacySettingsProps {
  userId: string;
  initialSettings?: any;
  onSave: (settings: any) => void;
}

export const PrivacySettings: React.FC<PrivacySettingsProps> = ({
  userId,
  initialSettings,
  onSave,
}) => {
  const [settings, setSettings] = useState(initialSettings || {
    profileVisibility: 'public',
    showEmail: false,
    showLocation: true,
    allowMessages: 'everyone',
    allowGroupInvites: true,
    showActivity: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/users/${userId}/privacy`, {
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
      <h2 className={styles.title}>Privacy Settings</h2>
      {error && <Alert variant="danger">{error}</Alert>}

      <div className={styles.form}>
        <div className={styles.field}>
          <label>Profile Visibility</label>
          <Select
            value={settings.profileVisibility}
            onChange={(e) => setSettings({ ...settings, profileVisibility: e.target.value })}
            options={[
              { value: 'public', label: 'Public - Anyone can see' },
              { value: 'members', label: 'Members Only' },
              { value: 'private', label: 'Private - Only you' },
            ]}
          />
        </div>

        <div className={styles.field}>
          <label>Who can send you messages?</label>
          <Select
            value={settings.allowMessages}
            onChange={(e) => setSettings({ ...settings, allowMessages: e.target.value })}
            options={[
              { value: 'everyone', label: 'Everyone' },
              { value: 'members', label: 'Group Members Only' },
              { value: 'none', label: 'No One' },
            ]}
          />
        </div>

        <div className={styles.checkboxes}>
          <Checkbox
            checked={settings.showEmail}
            onChange={(e) => setSettings({ ...settings, showEmail: e.target.checked })}
            label="Show email on profile"
          />
          <Checkbox
            checked={settings.showLocation}
            onChange={(e) => setSettings({ ...settings, showLocation: e.target.checked })}
            label="Show location on profile"
          />
          <Checkbox
            checked={settings.allowGroupInvites}
            onChange={(e) => setSettings({ ...settings, allowGroupInvites: e.target.checked })}
            label="Allow group invitations"
          />
          <Checkbox
            checked={settings.showActivity}
            onChange={(e) => setSettings({ ...settings, showActivity: e.target.checked })}
            label="Show activity status"
          />
        </div>

        <div className={styles.actions}>
          <Button onClick={handleSave} loading={loading}>
            Save Settings
          </Button>
        </div>
      </div>
    </Card>
  );
};
