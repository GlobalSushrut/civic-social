import React, { useState } from 'react';
import { Modal, Button, Checkbox, Select, Alert } from '@/components/ui';
import styles from './BulkExportModal.module.css';

interface BulkExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
}

export const BulkExportModal: React.FC<BulkExportModalProps> = ({
  isOpen,
  onClose,
  groupId,
}) => {
  const [format, setFormat] = useState<'csv' | 'json' | 'xlsx'>('csv');
  const [fields, setFields] = useState<string[]>([
    'email',
    'name',
    'role',
    'joinedAt',
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const availableFields = [
    { value: 'email', label: 'Email' },
    { value: 'name', label: 'Name' },
    { value: 'role', label: 'Role' },
    { value: 'status', label: 'Status' },
    { value: 'joinedAt', label: 'Joined Date' },
    { value: 'lastActive', label: 'Last Active' },
    { value: 'userId', label: 'User ID' },
  ];

  const toggleField = (field: string) => {
    setFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field],
    );
  };

  const handleExport = async () => {
    if (fields.length === 0) {
      setError('Please select at least one field');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/enterprise/groups/${groupId}/bulk-export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format, fields }),
      });

      const data = await response.json();

      if (data.success) {
        // Download file
        window.open(data.url, '_blank');
        onClose();
      } else {
        setError(data.error || 'Export failed');
      }
    } catch (err) {
      setError('Export failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Export Members" size="md">
      <div className={styles.content}>
        {error && <Alert variant="danger">{error}</Alert>}

        <div className={styles.field}>
          <label className={styles.label}>Export Format</label>
          <Select
            value={format}
            onChange={(e) => setFormat(e.target.value as any)}
            options={[
              { value: 'csv', label: 'CSV (Comma Separated)' },
              { value: 'json', label: 'JSON' },
              { value: 'xlsx', label: 'Excel (XLSX)' },
            ]}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Fields to Export</label>
          <div className={styles.checkboxList}>
            {availableFields.map((field) => (
              <Checkbox
                key={field.value}
                checked={fields.includes(field.value)}
                onChange={() => toggleField(field.value)}
                label={field.label}
              />
            ))}
          </div>
        </div>

        <div className={styles.info}>
          <span className={styles.infoIcon}>ℹ️</span>
          <span>
            The export will include all members matching your current filters. The
            download link will expire in 24 hours.
          </span>
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleExport} loading={loading}>
            Export Members
          </Button>
        </div>
      </div>
    </Modal>
  );
};
