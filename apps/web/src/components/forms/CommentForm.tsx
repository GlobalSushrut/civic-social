import React, { useState } from 'react';
import { Textarea, Button, Alert } from '@/components/ui';
import styles from './CommentForm.module.css';

interface CommentFormProps {
  postId: string;
  parentId?: string;
  onSuccess: (comment: any) => void;
  onCancel?: () => void;
  placeholder?: string;
}

export const CommentForm: React.FC<CommentFormProps> = ({
  postId,
  parentId,
  onSuccess,
  onCancel,
  placeholder = 'Write a comment...',
}) => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId, parentId, content }),
      });

      const data = await response.json();

      if (data.success) {
        setContent('');
        onSuccess(data.comment);
      } else {
        setError(data.error || 'Failed to post comment');
      }
    } catch (err) {
      setError('Failed to post comment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      {error && <Alert variant="danger">{error}</Alert>}
      
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={placeholder}
        rows={3}
        disabled={loading}
      />
      
      <div className={styles.actions}>
        {onCancel && (
          <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" size="sm" loading={loading} disabled={!content.trim()}>
          Comment
        </Button>
      </div>
    </form>
  );
};
