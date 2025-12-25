import React, { useState } from 'react';
import { Modal, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { Checkbox } from '@/components/ui/Checkbox';
import { Badge } from '@/components/ui/Badge';
import styles from './CreateGroupPostModal.module.css';

export interface CreateGroupPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  userRole: 'member' | 'admin' | 'verifier';
  groupName: string;
}

const POST_TYPES = {
  member: [
    { value: 'discussion', label: '💬 Discussion', description: 'Start a conversation with group members' },
  ],
  verifier: [
    { value: 'discussion', label: '💬 Discussion', description: 'Start a conversation' },
    { value: 'verification', label: '✓ Verification Post', description: 'Verify an issue or event' },
  ],
  admin: [
    { value: 'discussion', label: '💬 Discussion', description: 'Start a conversation' },
    { value: 'verification', label: '✓ Verification Post', description: 'Verify an issue' },
    { value: 'announcement', label: '📢 Announcement', description: 'Official group announcement' },
  ],
};

export const CreateGroupPostModal: React.FC<CreateGroupPostModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  userRole,
  groupName,
}) => {
  const [postType, setPostType] = useState('discussion');
  const [content, setContent] = useState('');
  const [publishToNearby, setPublishToNearby] = useState(false);
  const [isGroupOnly, setIsGroupOnly] = useState(true);

  const availableTypes = POST_TYPES[userRole] || POST_TYPES.member;
  const charLimit = 500;
  const remainingChars = charLimit - content.length;

  const handleSubmit = () => {
    const postData = {
      type: postType,
      content,
      publishToNearby: publishToNearby && (userRole === 'admin' || userRole === 'verifier'),
      isGroupOnly,
      groupName,
      userRole,
    };

    onSubmit(postData);
    handleReset();
  };

  const handleReset = () => {
    setContent('');
    setPostType('discussion');
    setPublishToNearby(false);
    setIsGroupOnly(true);
    onClose();
  };

  const getPostTypeInfo = () => {
    const type = availableTypes.find(t => t.value === postType);
    return type || availableTypes[0];
  };

  return (
    <Modal isOpen={isOpen} onClose={handleReset} title={`Post to ${groupName}`} size="lg">
      <ModalBody>
        <div className={styles.content}>
          {/* Role Badge */}
          <div className={styles.roleSection}>
            <span className={styles.roleLabel}>Posting as:</span>
            {userRole === 'admin' && <Badge variant="warning">🛡️ Admin</Badge>}
            {userRole === 'verifier' && <Badge variant="verified">✓ Verifier</Badge>}
            {userRole === 'member' && <Badge variant="default">👤 Member</Badge>}
          </div>

          {/* Post Type Selector */}
          {availableTypes.length > 1 && (
            <div className={styles.typeSelector}>
              <label className={styles.label}>Post Type</label>
              <div className={styles.typeGrid}>
                {availableTypes.map((type) => (
                  <button
                    key={type.value}
                    className={`${styles.typeButton} ${postType === type.value ? styles.typeButtonActive : ''}`}
                    onClick={() => setPostType(type.value)}
                  >
                    <span className={styles.typeIcon}>{type.label.split(' ')[0]}</span>
                    <span className={styles.typeName}>{type.label.split(' ').slice(1).join(' ')}</span>
                  </button>
                ))}
              </div>
              <p className={styles.typeDescription}>{getPostTypeInfo().description}</p>
            </div>
          )}

          {/* Content */}
          <div className={styles.textareaWrapper}>
            <label className={styles.label}>
              Message
              <span className={styles.charCount}>
                {remainingChars} / {charLimit}
              </span>
            </label>
            <textarea
              className={styles.textarea}
              placeholder={`Share with ${groupName}... (Max ${charLimit} characters)`}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={charLimit}
              rows={6}
              required
            />
          </div>

          {/* Visibility Options */}
          <div className={styles.visibilitySection}>
            <label className={styles.label}>Visibility</label>
            
            {/* Group Only Option */}
            <div className={styles.visibilityOption}>
              <Checkbox
                label="Group members only"
                checked={isGroupOnly}
                onChange={(e) => {
                  setIsGroupOnly(e.target.checked);
                  if (e.target.checked) setPublishToNearby(false);
                }}
              />
              <p className={styles.optionDescription}>
                Only visible to members of {groupName}
              </p>
            </div>

            {/* Publish to Nearby (Admin/Verifier only) */}
            {(userRole === 'admin' || userRole === 'verifier') && (
              <div className={styles.visibilityOption}>
                <Checkbox
                  label="Publish to Nearby feed"
                  checked={publishToNearby}
                  onChange={(e) => {
                    setPublishToNearby(e.target.checked);
                    if (e.target.checked) setIsGroupOnly(false);
                  }}
                  disabled={isGroupOnly}
                />
                <p className={styles.optionDescription}>
                  {userRole === 'admin' 
                    ? '🛡️ As admin, you can publish directly to the public Nearby feed'
                    : '✓ As verifier, this post will be reviewed before publishing'
                  }
                </p>
              </div>
            )}
          </div>

          {/* Info Box */}
          <div className={styles.infoBox}>
            <div className={styles.infoIcon}>ℹ️</div>
            <div className={styles.infoContent}>
              <p className={styles.infoTitle}>Post Guidelines:</p>
              <ul className={styles.infoList}>
                <li>Stay focused on local civic issues</li>
                <li>Be respectful and constructive</li>
                <li>Provide evidence when reporting issues</li>
                {postType === 'verification' && (
                  <li><strong>Verification posts require evidence and location</strong></li>
                )}
                {postType === 'announcement' && (
                  <li><strong>Announcements are pinned and highlighted</strong></li>
                )}
              </ul>
            </div>
          </div>

          {/* Preview */}
          {content && (
            <div className={styles.preview}>
              <label className={styles.label}>Preview</label>
              <div className={styles.previewCard}>
                <div className={styles.previewHeader}>
                  <Badge variant={userRole === 'admin' ? 'warning' : userRole === 'verifier' ? 'verified' : 'default'}>
                    {userRole === 'admin' && '🛡️ Admin'}
                    {userRole === 'verifier' && '✓ Verifier'}
                    {userRole === 'member' && '👤 Member'}
                  </Badge>
                  {postType === 'announcement' && <Badge variant="info">📢 Announcement</Badge>}
                  {publishToNearby && <Badge variant="success">🌍 Public</Badge>}
                  {isGroupOnly && <Badge variant="default">🔒 Group Only</Badge>}
                </div>
                <p className={styles.previewContent}>{content}</p>
              </div>
            </div>
          )}
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleReset}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={!content.trim()}
        >
          {publishToNearby ? 'Post & Publish' : 'Post to Group'}
        </Button>
      </ModalFooter>
    </Modal>
  );
};
