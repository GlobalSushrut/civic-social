import React, { useEffect, useMemo, useState } from 'react';
import { Modal, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Alert } from '@/components/ui/Alert';
import { apiFetch } from '@/lib/apiClient';
import styles from './CreateIssueModal.module.css';

export interface CreateIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: IssueFormData) => void;
  groupId?: string;
}

export interface IssueFormData {
  groupId: string;
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  location: GeolocationPosition;
  mediaFiles?: File[];
}

type MyGroup = {
  id: string;
  name: string;
  jurisdiction?: string;
};

const CATEGORIES = [
  { value: 'infrastructure', label: '🏗️ Infrastructure' },
  { value: 'safety', label: '🚨 Safety' },
  { value: 'environment', label: '🌳 Environment' },
  { value: 'health', label: '🏥 Health' },
  { value: 'education', label: '📚 Education' },
  { value: 'transport', label: '🚌 Transport' },
  { value: 'utilities', label: '💡 Utilities' },
  { value: 'other', label: '📌 Other' },
];

const PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

export const CreateIssueModal: React.FC<CreateIssueModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  groupId,
}) => {
  const [myGroups, setMyGroups] = useState<MyGroup[]>([]);
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [groupsError, setGroupsError] = useState<string | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [location, setLocation] = useState<GeolocationPosition | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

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

  const handleGetLocation = () => {
    setLocationLoading(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported');
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation(position);
        setLocationLoading(false);
      },
      (error) => {
        setLocationError(error.message);
        setLocationLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setMediaFiles(Array.from(e.target.files));
    }
  };

  const handleSubmit = () => {
    const gid = groupId || selectedGroupId;
    if (!gid || !title.trim() || !description.trim() || !category || !location) return;

    onSubmit({
      groupId: gid,
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      location,
      mediaFiles: mediaFiles.length > 0 ? mediaFiles : undefined,
    });

    // Reset form
    setTitle('');
    setDescription('');
    setCategory('');
    setPriority('medium');
    setMediaFiles([]);
    setLocation(null);
  };

  const isValid = (groupId || selectedGroupId) && title.trim() && description.trim() && category && location;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Report New Issue" size="lg">
      <ModalBody>
        <div className={styles.content}>
          <Alert variant="info" title="Evidence-Based Reporting">
            Report issues with your exact location. All reports are cryptographically signed
            and recorded for accountability.
          </Alert>

          {!groupId && (
            <>
              {groupsError && <Alert variant="danger">{groupsError}</Alert>}
              <Select
                label="Group"
                options={groupOptions}
                value={selectedGroupId}
                onChange={(e) => setSelectedGroupId(e.target.value)}
                placeholder={groupsLoading ? 'Loading your groups…' : 'Select a group'}
                required
              />
              {!groupsLoading && myGroups.length === 0 && !groupsError && (
                <Alert variant="warning">
                  You are not a member of any group. Join a SURVA group before reporting an issue.
                </Alert>
              )}
            </>
          )}

          <Input
            label="Issue Title"
            placeholder="Brief description of the issue"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <Textarea
            label="Detailed Description"
            placeholder="Provide detailed information about the issue..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            required
            helperText={`${description.length}/2000 characters`}
          />

          <div className={styles.row}>
            <Select
              label="Category"
              options={CATEGORIES}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Select category"
              required
            />

            <Select
              label="Priority"
              options={PRIORITIES}
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
              required
            />
          </div>

          <div className={styles.locationSection}>
            <h4 className={styles.sectionTitle}>Location Verification</h4>
            <p className={styles.sectionDescription}>
              Your exact location is required to report an issue
            </p>

            {!location && (
              <Button
                onClick={handleGetLocation}
                loading={locationLoading}
                fullWidth
                icon={
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                }
              >
                Capture Location
              </Button>
            )}

            {location && (
              <div className={styles.locationVerified}>
                <span className={styles.verifiedIcon}>✓</span>
                <div className={styles.verifiedInfo}>
                  <span className={styles.verifiedLabel}>Location Captured</span>
                  <span className={styles.verifiedCoords}>
                    {location.coords.latitude.toFixed(6)}, {location.coords.longitude.toFixed(6)}
                  </span>
                  <span className={styles.verifiedAccuracy}>
                    Accuracy: ±{location.coords.accuracy.toFixed(0)}m
                  </span>
                </div>
              </div>
            )}

            {locationError && <Alert variant="danger">{locationError}</Alert>}
          </div>

          <div className={styles.mediaSection}>
            <h4 className={styles.sectionTitle}>Evidence (Photos/Videos)</h4>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={handleFileChange}
              className={styles.fileInput}
              id="issue-media"
            />
            <label htmlFor="issue-media">
              <Button
                variant="secondary"
                icon={
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                  </svg>
                }
              >
                Add Photos/Videos
              </Button>
            </label>
            {mediaFiles.length > 0 && (
              <p className={styles.mediaCount}>{mediaFiles.length} file(s) selected</p>
            )}
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={!isValid}>
          📝 Report Issue
        </Button>
      </ModalFooter>
    </Modal>
  );
};
