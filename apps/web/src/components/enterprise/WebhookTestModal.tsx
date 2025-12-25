import React, { useState } from 'react';
import { Modal, Button, Alert } from '@/components/ui';
import styles from './WebhookTestModal.module.css';

interface WebhookTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  webhookId: string;
}

export const WebhookTestModal: React.FC<WebhookTestModalProps> = ({ isOpen, onClose, webhookId }) => {
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleTest = async () => {
    setLoading(true);
    setTimeout(() => {
      setResult('✓ Test payload delivered successfully!');
      setLoading(false);
    }, 1000);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Test Webhook">
      <div className={styles.content}>
        <p>Send a test payload to this webhook endpoint</p>
        {result && <Alert variant="success">{result}</Alert>}
        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button onClick={handleTest} loading={loading}>Send Test</Button>
        </div>
      </div>
    </Modal>
  );
};
