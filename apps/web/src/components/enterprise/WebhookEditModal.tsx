import React, { useState } from 'react';
import { Modal, Input, Button } from '@/components/ui';
import styles from './WebhookEditModal.module.css';

interface WebhookEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  webhook: { id: string; url: string; events: string[] };
  onSave: (webhook: any) => void;
}

export const WebhookEditModal: React.FC<WebhookEditModalProps> = ({ isOpen, onClose, webhook, onSave }) => {
  const [url, setUrl] = useState(webhook.url);
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Webhook">
      <div className={styles.content}>
        <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Webhook URL" />
        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave({ ...webhook, url })}>Save</Button>
        </div>
      </div>
    </Modal>
  );
};
