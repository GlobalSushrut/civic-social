import React, { useState } from 'react';
import { Modal, Button, Alert } from '@/components/ui';
import styles from './BulkImportModal.module.css';

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupId: string;
}

export const BulkImportModal: React.FC<BulkImportModalProps> = ({
  isOpen,
  onClose,
  groupId,
}) => {
  const [csvData, setCsvData] = useState('');
  const [mapping, setMapping] = useState<Record<string, string>>({
    email: 'email',
    name: 'name',
    role: 'role',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<any[]>([]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setCsvData(text);
      parsePreview(text);
    };
    reader.readAsText(file);
  };

  const parsePreview = (text: string) => {
    const lines = text.split('\n').filter((line) => line.trim());
    if (lines.length < 2) return;

    const headers = lines[0].split(',').map((h) => h.trim());
    const rows = lines.slice(1, 6).map((line) => {
      const values = line.split(',').map((v) => v.trim());
      const row: Record<string, string> = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      return row;
    });

    setPreview(rows);
  };

  const handleImport = async () => {
    if (!csvData) {
      setError('Please upload a CSV file');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/enterprise/groups/${groupId}/bulk-import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          csvData,
          mapping,
        }),
      });

      const data = await response.json();

      if (data.success) {
        onClose();
        setCsvData('');
        setPreview([]);
      } else {
        setError(data.error || 'Import failed');
      }
    } catch (err) {
      setError('Import failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Bulk Import Members" size="lg">
      <div className={styles.content}>
        {error && <Alert variant="danger">{error}</Alert>}

        <div className={styles.uploadSection}>
          <label className={styles.uploadLabel}>
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className={styles.fileInput}
            />
            <div className={styles.uploadBox}>
              <span className={styles.uploadIcon}>📁</span>
              <span className={styles.uploadText}>
                {csvData ? 'File uploaded' : 'Click to upload CSV file'}
              </span>
              <span className={styles.uploadHint}>
                CSV file with headers: email, name, role
              </span>
            </div>
          </label>
        </div>

        {preview.length > 0 && (
          <>
            <div className={styles.mappingSection}>
              <h3 className={styles.sectionTitle}>Field Mapping</h3>
              <div className={styles.mappingGrid}>
                <div className={styles.mappingItem}>
                  <label>CSV Column for Email</label>
                  <select
                    value={mapping.email}
                    onChange={(e) => setMapping({ ...mapping, email: e.target.value })}
                    className={styles.select}
                  >
                    {Object.keys(preview[0]).map((key) => (
                      <option key={key} value={key}>
                        {key}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.mappingItem}>
                  <label>CSV Column for Name</label>
                  <select
                    value={mapping.name}
                    onChange={(e) => setMapping({ ...mapping, name: e.target.value })}
                    className={styles.select}
                  >
                    {Object.keys(preview[0]).map((key) => (
                      <option key={key} value={key}>
                        {key}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.mappingItem}>
                  <label>CSV Column for Role</label>
                  <select
                    value={mapping.role}
                    onChange={(e) => setMapping({ ...mapping, role: e.target.value })}
                    className={styles.select}
                  >
                    {Object.keys(preview[0]).map((key) => (
                      <option key={key} value={key}>
                        {key}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className={styles.previewSection}>
              <h3 className={styles.sectionTitle}>Preview (First 5 rows)</h3>
              <div className={styles.previewTable}>
                <table>
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Name</th>
                      <th>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((row, index) => (
                      <tr key={index}>
                        <td>{row[mapping.email]}</td>
                        <td>{row[mapping.name]}</td>
                        <td>{row[mapping.role]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        <div className={styles.actions}>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleImport} loading={loading} disabled={!csvData}>
            Import Members
          </Button>
        </div>
      </div>
    </Modal>
  );
};
