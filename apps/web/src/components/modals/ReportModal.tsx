import React, { useState } from 'react';
import { Modal, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Alert } from '@/components/ui/Alert';
import styles from './ReportModal.module.css';

export interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { reason: string; details: string }) => void;
  contentType: 'issue' | 'discussion' | 'question' | 'user';
  contentTitle: string;
}

const REPORT_REASONS = [
  { value: 'spam', label: '🚫 Spam or Misleading' },
  { value: 'harassment', label: '😠 Harassment or Hate Speech' },
  { value: 'violence', label: '⚠️ Violence or Dangerous Content' },
  { value: 'misinformation', label: '❌ False Information' },
  { value: 'inappropriate', label: '🔞 Inappropriate Content' },
  { value: 'copyright', label: '©️ Copyright Violation' },
  { value: 'other', label: '📌 Other' },
];

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  contentType,
  contentTitle,
}) => {
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');

  const handleSubmit = () => {
    if (!reason || !details.trim()) return;

    onSubmit({
      reason,
      details: details.trim(),
    });

    setReason('');
    setDetails('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Report Content" size="md">
      <ModalBody>
        <div className={styles.content}>
          <Alert variant="warning" title="Report for Moderation">
            Reports are reviewed by moderators. False reports may affect your reputation.
          </Alert>

          <div className={styles.contentInfo}>
            <span className={styles.contentLabel}>Reporting {contentType}:</span>
            <span className={styles.contentTitle}>{contentTitle}</span>
          </div>

          <Select
            label="Reason for Report"
            options={REPORT_REASONS}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Select a reason"
            required
          />

          <Textarea
            label="Additional Details"
            placeholder="Provide specific details about why you're reporting this content..."
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            rows={5}
            required
            helperText="Be specific and provide evidence if possible"
          />

          <div className={styles.guidelines}>
            <h4 className={styles.guidelinesTitle}>What happens next?</h4>
            <ul className={styles.guidelinesList}>
              <li>Moderators will review your report within 24 hours</li>
              <li>The content may be hidden during review</li>
              <li>You'll be notified of the outcome</li>
              <li>Repeated false reports may result in penalties</li>
            </ul>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="danger" onClick={handleSubmit} disabled={!reason || !details.trim()}>
          🚨 Submit Report
        </Button>
      </ModalFooter>
    </Modal>
  );
};
