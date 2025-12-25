import React, { useState } from 'react';
import { Modal, Button, Select, Checkbox, Alert } from '@/components/ui';
import styles from './ExportReportModal.module.css';

interface ExportReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportId: string;
  reportName: string;
}

export const ExportReportModal: React.FC<ExportReportModalProps> = ({
  isOpen,
  onClose,
  reportId,
  reportName,
}) => {
  const [format, setFormat] = useState<'csv' | 'pdf' | 'xlsx' | 'json'>('pdf');
  const [includeCharts, setIncludeCharts] = useState(true);
  const [includeRawData, setIncludeRawData] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleExport = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `/api/enterprise/analytics/reports/${reportId}/export`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            format,
            includeCharts,
            includeRawData,
          }),
        },
      );

      const data = await response.json();

      if (data.success) {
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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Export: ${reportName}`}
      size="md"
    >
      <div className={styles.content}>
        {error && <Alert variant="danger">{error}</Alert>}

        <div className={styles.field}>
          <label className={styles.label}>Export Format</label>
          <Select
            value={format}
            onChange={(e) => setFormat(e.target.value as any)}
            options={[
              { value: 'pdf', label: 'PDF Document' },
              { value: 'csv', label: 'CSV (Comma Separated)' },
              { value: 'xlsx', label: 'Excel Spreadsheet' },
              { value: 'json', label: 'JSON Data' },
            ]}
          />
        </div>

        <div className={styles.options}>
          <Checkbox
            checked={includeCharts}
            onChange={(e) => setIncludeCharts(e.target.checked)}
            label="Include charts and visualizations"
          />
          <Checkbox
            checked={includeRawData}
            onChange={(e) => setIncludeRawData(e.target.checked)}
            label="Include raw data tables"
          />
        </div>

        <div className={styles.info}>
          <span className={styles.infoIcon}>ℹ️</span>
          <span>
            The export will be generated and downloaded automatically. Large reports
            may take a few moments to process.
          </span>
        </div>

        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleExport} loading={loading}>
            Export Report
          </Button>
        </div>
      </div>
    </Modal>
  );
};
