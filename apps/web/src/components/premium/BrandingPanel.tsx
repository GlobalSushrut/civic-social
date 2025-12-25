import React, { useState } from 'react';
import { Card, Input, Button, Alert } from '@/components/ui';
import styles from './BrandingPanel.module.css';

interface BrandingPanelProps {
  groupId: string;
  initialSettings?: {
    primaryColor: string;
    secondaryColor: string;
    logo?: string;
    favicon?: string;
  };
  onSave: (settings: any) => void;
}

export const BrandingPanel: React.FC<BrandingPanelProps> = ({
  groupId,
  initialSettings,
  onSave,
}) => {
  const [settings, setSettings] = useState(initialSettings || {
    primaryColor: '#3b82f6',
    secondaryColor: '#10b981',
    logo: '',
    favicon: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/groups/${groupId}/branding`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      const data = await response.json();

      if (data.success) {
        onSave(data.settings);
      } else {
        setError(data.error || 'Failed to save branding');
      }
    } catch (err) {
      setError('Failed to save branding');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={styles.container}>
      <h2 className={styles.title}>Custom Branding</h2>
      <p className={styles.subtitle}>Customize your group's appearance</p>

      {error && <Alert variant="danger">{error}</Alert>}

      <div className={styles.form}>
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Colors</h3>
          
          <div className={styles.colorFields}>
            <div className={styles.field}>
              <label className={styles.label}>Primary Color</label>
              <div className={styles.colorInput}>
                <input
                  type="color"
                  value={settings.primaryColor}
                  onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                  className={styles.colorPicker}
                />
                <Input
                  value={settings.primaryColor}
                  onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                  placeholder="#3b82f6"
                />
              </div>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Secondary Color</label>
              <div className={styles.colorInput}>
                <input
                  type="color"
                  value={settings.secondaryColor}
                  onChange={(e) => setSettings({ ...settings, secondaryColor: e.target.value })}
                  className={styles.colorPicker}
                />
                <Input
                  value={settings.secondaryColor}
                  onChange={(e) => setSettings({ ...settings, secondaryColor: e.target.value })}
                  placeholder="#10b981"
                />
              </div>
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Logo & Assets</h3>
          
          <div className={styles.field}>
            <label className={styles.label}>Logo URL</label>
            <Input
              value={settings.logo}
              onChange={(e) => setSettings({ ...settings, logo: e.target.value })}
              placeholder="https://example.com/logo.png"
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>Favicon URL</label>
            <Input
              value={settings.favicon}
              onChange={(e) => setSettings({ ...settings, favicon: e.target.value })}
              placeholder="https://example.com/favicon.ico"
            />
          </div>
        </div>

        <div className={styles.preview}>
          <h3 className={styles.sectionTitle}>Preview</h3>
          <div 
            className={styles.previewBox}
            style={{
              borderColor: settings.primaryColor,
              background: `linear-gradient(135deg, ${settings.primaryColor}20, ${settings.secondaryColor}20)`,
            }}
          >
            <div 
              className={styles.previewButton}
              style={{ backgroundColor: settings.primaryColor }}
            >
              Primary Button
            </div>
            <div 
              className={styles.previewButton}
              style={{ backgroundColor: settings.secondaryColor }}
            >
              Secondary Button
            </div>
          </div>
        </div>

        <div className={styles.actions}>
          <Button onClick={handleSave} loading={loading}>
            Save Branding
          </Button>
        </div>
      </div>
    </Card>
  );
};
