import React, { useState } from 'react';
import { Card, Input, Textarea, Button, Alert } from '@/components/ui';
import styles from './PostCreateForm.module.css';

interface PostCreateFormProps {
  groupId: string;
  onSuccess: (post: any) => void;
  onCancel: () => void;
}

export const PostCreateForm: React.FC<PostCreateFormProps> = ({
  groupId,
  onSuccess,
  onCancel,
}) => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    attachments: [] as File[],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFormData({
        ...formData,
        attachments: Array.from(e.target.files),
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('content', formData.content);
      formDataToSend.append('groupId', groupId);
      
      formData.attachments.forEach((file) => {
        formDataToSend.append('attachments', file);
      });

      const response = await fetch('/api/posts', {
        method: 'POST',
        body: formDataToSend,
      });

      const data = await response.json();

      if (data.success) {
        onSuccess(data.post);
      } else {
        setError(data.error || 'Failed to create post');
      }
    } catch (err) {
      setError('Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={styles.container}>
      <h2 className={styles.title}>Create Post</h2>

      {error && <Alert variant="danger">{error}</Alert>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label className={styles.label}>Title *</label>
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Give your post a title"
            required
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Content *</label>
          <Textarea
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            rows={8}
            placeholder="What's on your mind?"
            required
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Attachments</label>
          <input
            type="file"
            multiple
            onChange={handleFileChange}
            className={styles.fileInput}
            accept="image/*,video/*,.pdf,.doc,.docx"
          />
          {formData.attachments.length > 0 && (
            <div className={styles.fileList}>
              {formData.attachments.map((file, index) => (
                <div key={index} className={styles.fileItem}>
                  📎 {file.name}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={styles.actions}>
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Post
          </Button>
        </div>
      </form>
    </Card>
  );
};
