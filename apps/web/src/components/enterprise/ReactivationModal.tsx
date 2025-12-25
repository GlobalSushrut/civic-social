import React, { useState } from 'react';
import { Modal, Button, Alert } from '@/components/ui';
import styles from './ReactivationModal.module.css';

interface ReactivationModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscriptionId: string;
  planName: string;
  onConfirm: () => void;
}

export const ReactivationModal: React.FC<ReactivationModalProps> = ({
  isOpen,
  onClose,
  subscriptionId,
  planName,
  onConfirm,
}) => {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Reactivate Subscription"
      size="md"
    >
      <div className={styles.content}>
        <Alert variant="success">
          Welcome back! Reactivate your subscription to continue using premium
          features.
        </Alert>

        <div className={styles.info}>
          <h4 className={styles.infoTitle}>What happens next:</h4>
          <ul className={styles.infoList}>
            <li>Your <strong>{planName}</strong> subscription will be reactivated</li>
            <li>You'll regain immediate access to all premium features</li>
            <li>Billing will resume at the end of your current period</li>
            <li>No charges will be made today</li>
          </ul>
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} loading={loading}>
            Reactivate Subscription
          </Button>
        </div>
      </div>
    </Modal>
  );
};
