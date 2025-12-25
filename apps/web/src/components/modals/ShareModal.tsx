import React, { useState } from 'react';
import { Modal, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Toast } from '@/components/ui/Toast';
import styles from './ShareModal.module.css';

export interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  url: string;
  description?: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  title,
  url,
  description,
}) => {
  const [showToast, setShowToast] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setShowToast(true);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleShare = (platform: string) => {
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(title);
    const encodedDescription = encodeURIComponent(description || '');

    let shareUrl = '';

    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`;
        break;
      case 'telegram':
        shareUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`;
        break;
      case 'email':
        shareUrl = `mailto:?subject=${encodedTitle}&body=${encodedDescription}%0A%0A${encodedUrl}`;
        break;
    }

    if (shareUrl) {
      window.open(shareUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose} title="Share" size="sm">
        <ModalBody>
          <div className={styles.content}>
            <div className={styles.preview}>
              <h4 className={styles.previewTitle}>{title}</h4>
              {description && <p className={styles.previewDescription}>{description}</p>}
            </div>

            <div className={styles.linkSection}>
              <Input
                value={url}
                readOnly
                rightIcon={
                  <button onClick={handleCopyLink} className={styles.copyButton}>
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                      <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                    </svg>
                  </button>
                }
              />
            </div>

            <div className={styles.platforms}>
              <h4 className={styles.platformsTitle}>Share on:</h4>
              <div className={styles.platformGrid}>
                <button
                  onClick={() => handleShare('twitter')}
                  className={styles.platformButton}
                  style={{ backgroundColor: '#1DA1F2' }}
                >
                  <span className={styles.platformIcon}>🐦</span>
                  <span>Twitter</span>
                </button>

                <button
                  onClick={() => handleShare('facebook')}
                  className={styles.platformButton}
                  style={{ backgroundColor: '#4267B2' }}
                >
                  <span className={styles.platformIcon}>📘</span>
                  <span>Facebook</span>
                </button>

                <button
                  onClick={() => handleShare('whatsapp')}
                  className={styles.platformButton}
                  style={{ backgroundColor: '#25D366' }}
                >
                  <span className={styles.platformIcon}>💬</span>
                  <span>WhatsApp</span>
                </button>

                <button
                  onClick={() => handleShare('telegram')}
                  className={styles.platformButton}
                  style={{ backgroundColor: '#0088cc' }}
                >
                  <span className={styles.platformIcon}>✈️</span>
                  <span>Telegram</span>
                </button>

                <button
                  onClick={() => handleShare('email')}
                  className={styles.platformButton}
                  style={{ backgroundColor: '#6b7280' }}
                >
                  <span className={styles.platformIcon}>📧</span>
                  <span>Email</span>
                </button>
              </div>
            </div>
          </div>
        </ModalBody>

        <ModalFooter>
          <Button variant="secondary" onClick={onClose} fullWidth>
            Close
          </Button>
        </ModalFooter>
      </Modal>

      {showToast && (
        <Toast
          message="Link copied to clipboard!"
          variant="success"
          onClose={() => setShowToast(false)}
          duration={2000}
        />
      )}
    </>
  );
};
