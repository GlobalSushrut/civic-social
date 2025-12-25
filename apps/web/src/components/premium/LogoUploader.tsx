import React, { useState } from 'react';
import { Card, Button, Alert } from '@/components/ui';
import styles from './LogoUploader.module.css';

interface LogoUploaderProps {
  currentLogo?: string;
  onUpload: (url: string) => void;
}

export const LogoUploader: React.FC<LogoUploaderProps> = ({
  currentLogo,
  onUpload,
}) => {
  const [preview, setPreview] = useState(currentLogo);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be less than 5MB');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('logo', file);

      const response = await fetch('/api/upload/logo', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        setPreview(data.url);
        onUpload(data.url);
      } else {
        setError(data.error || 'Upload failed');
      }
    } catch (err) {
      setError('Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={styles.container}>
      <h3 className={styles.title}>Logo</h3>
      
      {error && <Alert variant="danger">{error}</Alert>}

      <div className={styles.preview}>
        {preview ? (
          <img src={preview} alt="Logo" className={styles.logo} />
        ) : (
          <div className={styles.placeholder}>No logo uploaded</div>
        )}
      </div>

      <div className={styles.actions}>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className={styles.fileInput}
          id="logo-upload"
          disabled={loading}
        />
        <label htmlFor="logo-upload" className={styles.uploadButton}>
          {loading ? 'Uploading...' : 'Choose File'}
        </label>
      </div>

      <p className={styles.hint}>
        Recommended: 200x200px, PNG or SVG, max 5MB
      </p>
    </Card>
  );
};
