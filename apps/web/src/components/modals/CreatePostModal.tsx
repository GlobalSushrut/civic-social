import React, { useEffect, useMemo, useState } from 'react';
import { Modal, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { apiFetch } from '@/lib/apiClient';
import styles from './CreatePostModal.module.css';

export interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  groupId?: string;
}

type MyGroup = {
  id: string;
  name: string;
  jurisdiction?: string;
};

const POST_TYPES = [
  { value: 'discussion', label: '💬 Discussion', description: 'Start a conversation' },
  { value: 'question', label: '❓ Question', description: 'Ask the community' },
  { value: 'announcement', label: '📢 Announcement', description: 'Share important news' },
  { value: 'event', label: '📅 Event', description: 'Organize an event' },
  { value: 'poll', label: '📊 Poll', description: 'Get community opinion' },
  { value: 'help', label: '🆘 Help Needed', description: 'Request assistance' },
  { value: 'appreciation', label: '🙏 Appreciation', description: 'Thank someone' },
];

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  groupId,
}) => {
  const [myGroups, setMyGroups] = useState<MyGroup[]>([]);
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [groupsError, setGroupsError] = useState<string | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');

  const [postType, setPostType] = useState('discussion');
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (groupId) {
      setSelectedGroupId(groupId);
      return;
    }

    let cancelled = false;
    setGroupsLoading(true);
    setGroupsError(null);
    apiFetch<{ success: boolean; groups: MyGroup[]; error?: string }>(
      '/groups/my',
      { auth: true },
    )
      .then((res) => {
        if (cancelled) return;
        if (!res.success) {
          setGroupsError(res.error || 'Failed to load groups');
          setMyGroups([]);
          return;
        }
        const groups = res.groups || [];
        setMyGroups(groups);
        if (groups.length > 0) {
          setSelectedGroupId((prev) => prev || groups[0].id);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setGroupsError('Failed to load groups');
        setMyGroups([]);
      })
      .finally(() => {
        if (cancelled) return;
        setGroupsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [groupId, isOpen]);

  const groupOptions = useMemo(() => {
    return myGroups.map((g) => ({
      value: g.id,
      label: g.jurisdiction ? `${g.name} — ${g.jurisdiction}` : g.name,
    }));
  }, [myGroups]);

  const selectedType = POST_TYPES.find(t => t.value === postType);
  const charLimit = 280;
  const remainingChars = charLimit - content.length;

  const handleSubmit = () => {
    const gid = groupId || selectedGroupId;
    if (!gid) return;

    const postData: any = {
      groupId: gid,
      type: postType,
      content,
      title: title || undefined,
    };

    if (postType === 'poll') {
      postData.pollOptions = pollOptions.filter(o => o.trim());
    }

    if (postType === 'event') {
      postData.eventDate = eventDate;
      postData.eventLocation = eventLocation;
    }

    onSubmit(postData);
    handleReset();
  };

  const handleReset = () => {
    setContent('');
    setTitle('');
    setPollOptions(['', '']);
    setEventDate('');
    setEventLocation('');
    onClose();
  };

  const addPollOption = () => {
    if (pollOptions.length < 6) {
      setPollOptions([...pollOptions, '']);
    }
  };

  const updatePollOption = (index: number, value: string) => {
    const updated = [...pollOptions];
    updated[index] = value;
    setPollOptions(updated);
  };

  const removePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      setPollOptions(pollOptions.filter((_, i) => i !== index));
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleReset} title="Create Post" size="lg">
      <ModalBody>
        <div className={styles.content}>
          {!groupId && (
            <>
              {groupsError && (
                <div style={{ marginBottom: 8 }}>{groupsError}</div>
              )}
              <Select
                label="Group"
                options={groupOptions}
                value={selectedGroupId}
                onChange={(e) => setSelectedGroupId(e.target.value)}
                placeholder={groupsLoading ? 'Loading your groups…' : 'Select a group'}
                required
              />
              {!groupsLoading && myGroups.length === 0 && !groupsError && (
                <div style={{ marginBottom: 8 }}>
                  You are not a member of any group. Join a SURVA group before posting.
                </div>
              )}
            </>
          )}

          {/* Post Type Selector */}
          <div className={styles.typeSelector}>
            <label className={styles.label}>Post Type</label>
            <div className={styles.typeGrid}>
              {POST_TYPES.map((type) => (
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
            <p className={styles.typeDescription}>{selectedType?.description}</p>
          </div>

          {/* Title (for certain types) */}
          {['announcement', 'event', 'question'].includes(postType) && (
            <Input
              label="Title"
              placeholder={`Enter ${postType} title...`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          )}

          {/* Main Content */}
          <div className={styles.textareaWrapper}>
            <label className={styles.label}>
              Message
              <span className={styles.charCount}>
                {remainingChars} / {charLimit}
              </span>
            </label>
            <textarea
              className={styles.textarea}
              placeholder={`What would you like to share? (Max ${charLimit} characters)`}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={charLimit}
              rows={4}
              required
            />
          </div>

          {/* Poll Options */}
          {postType === 'poll' && (
            <div className={styles.pollSection}>
              <label className={styles.label}>Poll Options</label>
              {pollOptions.map((option, index) => (
                <div key={index} className={styles.pollOption}>
                  <Input
                    placeholder={`Option ${index + 1}`}
                    value={option}
                    onChange={(e) => updatePollOption(index, e.target.value)}
                    required
                  />
                  {pollOptions.length > 2 && (
                    <button
                      className={styles.removeButton}
                      onClick={() => removePollOption(index)}
                      type="button"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
              {pollOptions.length < 6 && (
                <Button variant="ghost" size="sm" onClick={addPollOption}>
                  + Add Option
                </Button>
              )}
            </div>
          )}

          {/* Event Details */}
          {postType === 'event' && (
            <div className={styles.eventSection}>
              <Input
                label="Event Date & Time"
                type="datetime-local"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                required
              />
              <Input
                label="Location"
                placeholder="Where will this take place?"
                value={eventLocation}
                onChange={(e) => setEventLocation(e.target.value)}
                required
              />
            </div>
          )}

          {/* Guidelines */}
          <div className={styles.guidelines}>
            <p className={styles.guidelineTitle}>Community Guidelines:</p>
            <ul className={styles.guidelineList}>
              <li>✓ Be respectful and constructive</li>
              <li>✓ Stay on topic and relevant to your community</li>
              <li>✓ No spam, harassment, or inappropriate content</li>
            </ul>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleReset}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={!(groupId || selectedGroupId) || !content.trim() || (postType === 'poll' && pollOptions.filter(o => o.trim()).length < 2)}
        >
          Post to Community
        </Button>
      </ModalFooter>
    </Modal>
  );
};
