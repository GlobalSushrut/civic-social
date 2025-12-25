import React, { useState } from 'react';
import { Modal, Button, Input, Checkbox, Alert } from '@/components/ui';
import styles from './APIKeyCreateModal.module.css';

interface APIKeyCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
  onSuccess: (apiKey: any) => void;
}

export const APIKeyCreateModal: React.FC<APIKeyCreateModalProps> = ({
  isOpen,
  onClose,
  groupId,
  onSuccess,
}) => {
  const [name, setName] = useState('');
  const [scopes, setScopes] = useState<string[]>(['read:members']);
  const [rateLimit, setRateLimit] = useState('1000');
  const [expiresIn, setExpiresIn] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdKey, setCreatedKey] = useState<any>(null);

  const availableScopes = [
    { value: 'read:members', label: 'Read Members' },
    { value: 'write:members', label: 'Write Members' },
    { value: 'read:posts', label: 'Read Posts' },
    { value: 'write:posts', label: 'Write Posts' },
    { value: 'read:analytics', label: 'Read Analytics' },
    { value: 'admin', label: 'Admin Access' },
  ];

  const toggleScope = (scope: string) => {
    setScopes((prev) =>
      prev.includes(scope) ? prev.filter((s) => s !== scope) : [...prev, scope],
    );
  };

  const handleCreate = async () => {
    if (!name) {
      setError('Please enter a name for the API key');
      return;
    }

    if (scopes.length === 0) {
      setError('Please select at least one scope');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/enterprise/groups/${groupId}/api-keys`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          scopes,
          rateLimit: parseInt(rateLimit),
          expiresIn: expiresIn ? parseInt(expiresIn) : undefined,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setCreatedKey(data.apiKey);
        onSuccess(data.apiKey);
      } else {
        setError(data.error || 'Failed to create API key');
      }
    } catch (err) {
      setError('Failed to create API key');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setName('');
    setScopes(['read:members']);
    setRateLimit('1000');
    setExpiresIn('');
    setCreatedKey(null);
    setError('');
    onClose();
  };

  if (createdKey) {
    return (
      <Modal isOpen={isOpen} onClose={handleClose} title="API Key Created" size="md">
        <div className={styles.content}>
          <Alert variant="success">
            API key created successfully! Make sure to copy your secret key now. You
            won't be able to see it again.
          </Alert>

          <div className={styles.keyDisplay}>
            <div className={styles.keyField}>
              <label>API Key</label>
              <code className={styles.keyValue}>{createdKey.key}</code>
            </div>

            <div className={styles.keyField}>
              <label>Secret Key</label>
              <code className={styles.keyValue}>{createdKey.secret}</code>
            </div>
          </div>

          <div className={styles.warning}>
            <span className={styles.warningIcon}>⚠️</span>
            <span>
              Store these keys securely. The secret key will not be shown again.
            </span>
          </div>

          <div className={styles.actions}>
            <Button onClick={handleClose}>Done</Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Generate API Key" size="md">
      <div className={styles.content}>
        {error && <Alert variant="danger">{error}</Alert>}

        <div className={styles.field}>
          <label className={styles.label}>Key Name</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Production API Key"
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Scopes</label>
          <div className={styles.scopesList}>
            {availableScopes.map((scope) => (
              <Checkbox
                key={scope.value}
                checked={scopes.includes(scope.value)}
                onChange={() => toggleScope(scope.value)}
                label={scope.label}
              />
            ))}
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Rate Limit (requests/hour)</label>
          <Input
            type="number"
            value={rateLimit}
            onChange={(e) => setRateLimit(e.target.value)}
            placeholder="1000"
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>
            Expires In (days) <span className={styles.optional}>(Optional)</span>
          </label>
          <Input
            type="number"
            value={expiresIn}
            onChange={(e) => setExpiresIn(e.target.value)}
            placeholder="Leave empty for no expiration"
          />
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleCreate} loading={loading}>
            Generate Key
          </Button>
        </div>
      </div>
    </Modal>
  );
};
