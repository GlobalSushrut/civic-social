import React, { useState } from 'react';
import { Modal, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { Alert } from '@/components/ui/Alert';
import styles from './ConfirmIssueModal.module.css';

export interface ConfirmIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (data: { note?: string; location: GeolocationPosition }) => void;
  issueTitle: string;
  issueLocation: string;
}

export const ConfirmIssueModal: React.FC<ConfirmIssueModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  issueTitle,
  issueLocation,
}) => {
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<GeolocationPosition | null>(null);

  const handleGetLocation = () => {
    setLoading(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation(position);
        setLoading(false);
      },
      (error) => {
        setLocationError(error.message);
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const handleConfirm = () => {
    if (!userLocation) {
      setLocationError('Please verify your location first');
      return;
    }

    onConfirm({
      note: note.trim() || undefined,
      location: userLocation,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Confirm Issue" size="md">
      <ModalBody>
        <div className={styles.content}>
          <Alert variant="info" title="Evidence-Based Confirmation">
            By confirming, you verify that this issue is real and you are near the location.
            Your location will be recorded for accountability.
          </Alert>

          <div className={styles.issueInfo}>
            <h4 className={styles.issueTitle}>{issueTitle}</h4>
            <p className={styles.issueLocation}>
              <span className={styles.locationIcon}>📍</span>
              {issueLocation}
            </p>
          </div>

          <div className={styles.locationSection}>
            <h4 className={styles.sectionTitle}>Verify Your Location</h4>
            <p className={styles.sectionDescription}>
              We need to verify you are near the issue location (within 10km)
            </p>

            {!userLocation && (
              <Button
                onClick={handleGetLocation}
                loading={loading}
                fullWidth
                icon={
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                }
              >
                Get My Location
              </Button>
            )}

            {userLocation && (
              <div className={styles.locationVerified}>
                <span className={styles.verifiedIcon}>✓</span>
                <div className={styles.verifiedInfo}>
                  <span className={styles.verifiedLabel}>Location Verified</span>
                  <span className={styles.verifiedCoords}>
                    {userLocation.coords.latitude.toFixed(6)}, {userLocation.coords.longitude.toFixed(6)}
                  </span>
                </div>
              </div>
            )}

            {locationError && (
              <Alert variant="danger">{locationError}</Alert>
            )}
          </div>

          <Textarea
            label="Add a Note (Optional)"
            placeholder="Add any additional information about this issue..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
          />

          <div className={styles.accountability}>
            <span className={styles.accountabilityIcon}>🔐</span>
            <div className={styles.accountabilityText}>
              <strong>Accountability:</strong> Your confirmation will be cryptographically signed
              and recorded with your location, timestamp, and device ID for transparency.
            </div>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleConfirm} disabled={!userLocation}>
          ✓ Confirm Issue
        </Button>
      </ModalFooter>
    </Modal>
  );
};
