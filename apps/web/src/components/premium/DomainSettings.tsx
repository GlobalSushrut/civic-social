import React, { useState } from 'react';
import { Card, Input, Button, Alert, Badge } from '@/components/ui';
import styles from './DomainSettings.module.css';

interface DomainSettingsProps {
  groupId: string;
  currentDomain?: string;
  onSave: (domain: string) => void;
}

export const DomainSettings: React.FC<DomainSettingsProps> = ({
  groupId,
  currentDomain,
  onSave,
}) => {
  const [domain, setDomain] = useState(currentDomain || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [verified, setVerified] = useState(false);

  const handleVerify = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/groups/${groupId}/domain/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain }),
      });

      const data = await response.json();
      if (data.success) {
        setVerified(true);
        onSave(domain);
      } else {
        setError(data.error || 'Verification failed');
      }
    } catch (err) {
      setError('Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={styles.container}>
      <h2 className={styles.title}>Custom Domain</h2>
      <p className={styles.subtitle}>Use your own domain for your group</p>

      {error && <Alert variant="danger">{error}</Alert>}

      <div className={styles.form}>
        <div className={styles.field}>
          <label>Domain Name</label>
          <div className={styles.inputGroup}>
            <Input
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="community.yourdomain.com"
            />
            {verified && <Badge variant="success">Verified</Badge>}
          </div>
        </div>

        <div className={styles.instructions}>
          <h4>Setup Instructions:</h4>
          <ol>
            <li>Add a CNAME record to your DNS settings</li>
            <li>Point it to: <code>groups.yourplatform.com</code></li>
            <li>Wait for DNS propagation (up to 48 hours)</li>
            <li>Click "Verify Domain" below</li>
          </ol>
        </div>

        <div className={styles.actions}>
          <Button onClick={handleVerify} loading={loading}>
            Verify Domain
          </Button>
        </div>
      </div>
    </Card>
  );
};
