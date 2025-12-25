import React, { useState } from 'react';
import { Modal, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { Alert } from '@/components/ui/Alert';
import styles from './CreateDiscussionModal.module.css';

export interface CreateDiscussionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (content: string, mediaFiles?: File[]) => void;
  issueTitle: string;
  isReply?: boolean;
  parentContent?: string;
}

export const CreateDiscussionModal: React.FC<CreateDiscussionModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  issueTitle,
  isReply = false,
  parentContent,
}) => {
  const [content, setContent] = useState('');
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);

  const handleSubmit = () => {
    if (!content.trim()) return;
    onSubmit(content.trim(), mediaFiles.length > 0 ? mediaFiles : undefined);
    setContent('');
    setMediaFiles([]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setMediaFiles(Array.from(e.target.files));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isReply ? 'Reply to Discussion' : 'Start Discussion'}
      size="md"
    >
      <ModalBody>
        <div className={styles.content}>
          <Alert variant="info" title="Discussion Forum">
            {isReply
              ? 'Add your thoughts to this discussion thread.'
              : 'Start a discussion about this issue. Discussions replace traditional comments with structured conversations.'}
          </Alert>

          <div className={styles.issueInfo}>
            <span className={styles.issueLabel}>About:</span>
            <span className={styles.issueTitle}>{issueTitle}</span>
          </div>

          {isReply && parentContent && (
            <div className={styles.parentPost}>
              <span className={styles.parentLabel}>Replying to:</span>
              <p className={styles.parentContent}>{parentContent}</p>
            </div>
          )}

          <Textarea
            label="Your Message"
            placeholder={
              isReply
                ? 'Share your thoughts on this discussion...'
                : 'Start a discussion about this issue...'
            }
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={6}
            required
            helperText={`${content.length}/2000 characters`}
          />

          <div className={styles.mediaSection}>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={handleFileChange}
              className={styles.fileInput}
              id="media-upload"
            />
            <label htmlFor="media-upload">
              <Button
                variant="secondary"
                icon={
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                  </svg>
                }
              >
                Attach Media
              </Button>
            </label>
            {mediaFiles.length > 0 && (
              <p className={styles.mediaCount}>
                {mediaFiles.length} file(s) selected
              </p>
            )}
          </div>

          <div className={styles.guidelines}>
            <h4 className={styles.guidelinesTitle}>Discussion Guidelines:</h4>
            <ul className={styles.guidelinesList}>
              <li>Be respectful and constructive</li>
              <li>Stay on topic about the issue</li>
              <li>Provide evidence when making claims</li>
              <li>No personal attacks or harassment</li>
            </ul>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={!content.trim()}>
          💬 {isReply ? 'Post Reply' : 'Start Discussion'}
        </Button>
      </ModalFooter>
    </Modal>
  );
};
