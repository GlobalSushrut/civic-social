import React from 'react';
import { Modal, Button, Alert } from '@/components/ui';
import styles from './APIKeyRevokeModal.module.css';

interface APIKeyRevokeModalProps {
  isOpen: boolean;
  onClose: () => void;
  keyName: string;
  onConfirm: () => void;
}

export const APIKeyRevokeModal: React.FC<APIKeyRevokeModalProps> = ({ isOpen, onClose, keyName, onConfirm }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Revoke API Key">
      <div className={styles.content}>
        <Alert variant="warning">This action cannot be undone!</Alert>
        <p>Are you sure you want to revoke the API key "{keyName}"?</p>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" onClick={onConfirm}>Revoke Key</Button>
        </div>
      </div>
    </Modal>
  );
};
