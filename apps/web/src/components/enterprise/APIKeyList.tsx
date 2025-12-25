import React, { useState, useEffect } from 'react';
import { Card, Button, Badge, ConfirmDialog } from '@/components/ui';
import styles from './APIKeyList.module.css';

interface APIKey {
  id: string;
  name: string;
  key: string;
  secret: string;
  scopes: string[];
  rateLimit: number;
  status: string;
  lastUsed?: Date;
  usageCount: number;
  createdAt: Date;
  expiresAt?: Date;
}

interface APIKeyListProps {
  groupId: string;
  onCreateKey: () => void;
}

export const APIKeyList: React.FC<APIKeyListProps> = ({ groupId, onCreateKey }) => {
  const [apiKeys, setApiKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [revokeKey, setRevokeKey] = useState<string | null>(null);

  useEffect(() => {
    fetchAPIKeys();
  }, [groupId]);

  const fetchAPIKeys = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/enterprise/groups/${groupId}/api-keys`);
      const data = await response.json();

      if (data.success) {
        setApiKeys(data.apiKeys);
      }
    } catch (error) {
      console.error('Failed to fetch API keys:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (keyId: string) => {
    try {
      await fetch(`/api/enterprise/api-keys/${keyId}`, {
        method: 'DELETE',
      });

      setApiKeys(apiKeys.filter((key) => key.id !== keyId));
      setRevokeKey(null);
    } catch (error) {
      console.error('Failed to revoke key:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="success">Active</Badge>;
      case 'revoked':
        return <Badge variant="danger">Revoked</Badge>;
      case 'expired':
        return <Badge variant="warning">Expired</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading API keys...</div>;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>API Keys</h2>
          <p className={styles.subtitle}>Manage API keys for programmatic access</p>
        </div>
        <Button onClick={onCreateKey}>Generate New Key</Button>
      </div>

      {apiKeys.length === 0 ? (
        <Card className={styles.emptyState}>
          <div className={styles.emptyIcon}>🔑</div>
          <h3>No API Keys</h3>
          <p>Create your first API key to get started</p>
          <Button onClick={onCreateKey}>Generate API Key</Button>
        </Card>
      ) : (
        <div className={styles.keysList}>
          {apiKeys.map((apiKey) => (
            <Card key={apiKey.id} className={styles.keyCard}>
              <div className={styles.keyHeader}>
                <div>
                  <div className={styles.keyName}>{apiKey.name}</div>
                  <div className={styles.keyMeta}>
                    Created {new Date(apiKey.createdAt).toLocaleDateString()}
                  </div>
                </div>
                {getStatusBadge(apiKey.status)}
              </div>

              <div className={styles.keyDetails}>
                <div className={styles.keyField}>
                  <label>API Key</label>
                  <code className={styles.keyValue}>{apiKey.key}</code>
                </div>

                <div className={styles.keyStats}>
                  <div className={styles.stat}>
                    <span className={styles.statLabel}>Rate Limit</span>
                    <span className={styles.statValue}>
                      {apiKey.rateLimit.toLocaleString()}/hour
                    </span>
                  </div>

                  <div className={styles.stat}>
                    <span className={styles.statLabel}>Usage</span>
                    <span className={styles.statValue}>
                      {apiKey.usageCount.toLocaleString()} calls
                    </span>
                  </div>

                  <div className={styles.stat}>
                    <span className={styles.statLabel}>Last Used</span>
                    <span className={styles.statValue}>
                      {apiKey.lastUsed
                        ? new Date(apiKey.lastUsed).toLocaleDateString()
                        : 'Never'}
                    </span>
                  </div>
                </div>

                <div className={styles.keyScopes}>
                  <label>Scopes</label>
                  <div className={styles.scopesList}>
                    {apiKey.scopes.map((scope) => (
                      <Badge key={scope} variant="info">
                        {scope}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {apiKey.status === 'active' && (
                <div className={styles.keyActions}>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => setRevokeKey(apiKey.id)}
                  >
                    Revoke Key
                  </Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!revokeKey}
        title="Revoke API Key"
        message="Are you sure you want to revoke this API key? This action cannot be undone and will immediately stop all API requests using this key."
        confirmLabel="Revoke Key"
        onConfirm={() => revokeKey && handleRevoke(revokeKey)}
        onCancel={() => setRevokeKey(null)}
        type="danger"
      />
    </div>
  );
};
