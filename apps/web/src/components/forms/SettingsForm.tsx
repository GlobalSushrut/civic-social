import React, { useState } from 'react';
import { Card, Input, Select, Checkbox, Button, Alert } from '@/components/ui';
import styles from './SettingsForm.module.css';

interface SettingsFormProps {
  userId: string;
  initialSettings?: any;
  onSave: (settings: any) => void;
}

export const SettingsForm: React.FC<SettingsFormProps> = ({
  userId,
  initialSettings,
  onSave,
}) => {
  const [settings, setSettings] = useState(initialSettings || {
    language: 'en',
    timezone: 'UTC',
    emailNotifications: true,
    pushNotifications: true,
    theme: 'light',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/users/${userId}/settings`, {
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
      <h2 className={styles.title}>Settings</h2>
      {error && <Alert variant="danger">{error}</Alert>}

      <div className={styles.form}>
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Preferences</h3>
          <div className={styles.field}>
            <label>Language</label>
            <Select
              value={settings.language}
              onChange={(e) => setSettings({ ...settings, language: e.target.value })}
              options={[
                { value: 'en', label: 'English' },
                { value: 'es', label: 'Spanish' },
                { value: 'fr', label: 'French' },
              ]}
            />
          </div>
          <div className={styles.field}>
            <label>Timezone</label>
            <Select
              value={settings.timezone}
              onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
              options={[
                { value: 'UTC', label: 'UTC' },
                { value: 'America/New_York', label: 'Eastern Time' },
                { value: 'America/Los_Angeles', label: 'Pacific Time' },
              ]}
            />
          </div>
          <div className={styles.field}>
            <label>Theme</label>
            <Select
              value={settings.theme}
              onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
              options={[
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
                { value: 'auto', label: 'Auto' },
              ]}
            />
          </div>
        </div>

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Notifications</h3>
          <Checkbox
            checked={settings.emailNotifications}
            onChange={(e) => setSettings({ ...settings, emailNotifications: e.target.checked })}
            label="Email notifications"
          />
          <Checkbox
            checked={settings.pushNotifications}
            onChange={(e) => setSettings({ ...settings, pushNotifications: e.target.checked })}
            label="Push notifications"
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
