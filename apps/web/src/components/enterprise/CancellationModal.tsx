import React, { useState } from 'react';
import { Modal, Button, Checkbox, Textarea, Alert } from '@/components/ui';
import styles from './CancellationModal.module.css';

interface CancellationModalProps {
  isOpen: boolean;
  onClose: () => void;
  subscriptionId: string;
  onConfirm: (immediate: boolean, reason: string) => void;
}

export const CancellationModal: React.FC<CancellationModalProps> = ({
  isOpen,
  onClose,
  subscriptionId,
  onConfirm,
}) => {
  const [immediate, setImmediate] = useState(false);
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm(immediate, reason);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Cancel Subscription"
      size="md"
    >
      <div className={styles.content}>
        <Alert variant="warning">
          Are you sure you want to cancel your subscription? You'll lose access to
          all premium features.
        </Alert>

        <div className={styles.field}>
          <label className={styles.label}>
            Why are you canceling? (Optional)
          </label>
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Help us improve by sharing your feedback..."
            rows={4}
          />
        </div>

        <div className={styles.options}>
          <Checkbox
            checked={immediate}
            onChange={(e) => setImmediate(e.target.checked)}
            label="Cancel immediately (instead of at period end)"
          />
          <p className={styles.hint}>
            {immediate
              ? 'Your subscription will be canceled immediately and you will lose access to premium features.'
              : 'Your subscription will remain active until the end of your current billing period.'}
          </p>
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Keep Subscription
          </Button>
          <Button variant="danger" onClick={handleConfirm} loading={loading}>
            Cancel Subscription
          </Button>
        </div>
      </div>
    </Modal>
  );
};
