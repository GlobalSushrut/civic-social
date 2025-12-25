import React, { useState } from 'react';
import { Modal, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import styles from './VoterVerificationModal.module.css';

export interface VoterVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

export const VoterVerificationModal: React.FC<VoterVerificationModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [identityProof, setIdentityProof] = useState<File | null>(null);
  const [addressProof, setAddressProof] = useState<File | null>(null);
  const [statement, setStatement] = useState('');
  const [gpsEnabled, setGpsEnabled] = useState(false);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);

  const handleEnableGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setGpsCoords({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          setGpsEnabled(true);
        },
        (error) => {
          alert('Unable to get location. Please enable GPS.');
        }
      );
    }
  };

  const handleSubmit = () => {
    const formData = {
      identityProof,
      addressProof,
      statement,
      gpsCoords,
    };
    onSubmit(formData);
    handleReset();
  };

  const handleReset = () => {
    setIdentityProof(null);
    setAddressProof(null);
    setStatement('');
    setGpsEnabled(false);
    setGpsCoords(null);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleReset} title="Apply for Voter Verification" size="lg">
      <ModalBody>
        <div className={styles.content}>
          {/* Info Banner */}
          <div className={styles.infoBanner}>
            <div className={styles.infoIcon}>ℹ️</div>
            <div>
              <p className={styles.infoTitle}>Level 1: Voter Verified</p>
              <p className={styles.infoText}>
                Community members will vote on your application. You need 100 vote points to be approved.
                Votes are weighted by reputation (1-10 points per vote).
              </p>
            </div>
          </div>

          {/* Requirements */}
          <div className={styles.requirements}>
            <h4 className={styles.sectionTitle}>Requirements:</h4>
            <ul className={styles.requirementsList}>
              <li>✓ Identity proof (ID card, passport, driver's license)</li>
              <li>✓ Location proof (GPS + address document)</li>
              <li>✓ Brief statement about why you want verification</li>
              <li>✓ Community votes (100 points)</li>
            </ul>
          </div>

          {/* Identity Proof */}
          <div className={styles.formSection}>
            <label className={styles.label}>
              Identity Proof *
              <span className={styles.labelHint}>(Will be hashed, not stored)</span>
            </label>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setIdentityProof(e.target.files?.[0] || null)}
              className={styles.fileInput}
            />
            {identityProof && (
              <div className={styles.filePreview}>
                📄 {identityProof.name}
                <button onClick={() => setIdentityProof(null)} className={styles.removeFile}>
                  ✕
                </button>
              </div>
            )}
            <p className={styles.hint}>
              Upload a government-issued ID. The file will be hashed and the hash stored on-chain.
              The actual document is never stored.
            </p>
          </div>

          {/* Location Verification */}
          <div className={styles.formSection}>
            <label className={styles.label}>Location Verification *</label>
            
            {/* GPS */}
            <div className={styles.gpsSection}>
              <Button
                variant={gpsEnabled ? 'success' : 'secondary'}
                onClick={handleEnableGPS}
                disabled={gpsEnabled}
              >
                {gpsEnabled ? '✓ GPS Enabled' : '📍 Enable GPS'}
              </Button>
              {gpsCoords && (
                <div className={styles.gpsCoords}>
                  Lat: {gpsCoords.lat.toFixed(6)}, Lng: {gpsCoords.lng.toFixed(6)}
                </div>
              )}
            </div>

            {/* Address Proof */}
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setAddressProof(e.target.files?.[0] || null)}
              className={styles.fileInput}
            />
            {addressProof && (
              <div className={styles.filePreview}>
                📄 {addressProof.name}
                <button onClick={() => setAddressProof(null)} className={styles.removeFile}>
                  ✕
                </button>
              </div>
            )}
            <p className={styles.hint}>
              Upload utility bill, bank statement, or government document showing your address.
            </p>
          </div>

          {/* Statement */}
          <div className={styles.formSection}>
            <label className={styles.label}>
              Why do you want verification? *
              <span className={styles.charCount}>{statement.length} / 1000</span>
            </label>
            <textarea
              className={styles.textarea}
              placeholder="Explain why you want to be a verified voter and how you plan to contribute to the community..."
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              maxLength={1000}
              rows={4}
            />
          </div>

          {/* Voting Process */}
          <div className={styles.processInfo}>
            <h4 className={styles.sectionTitle}>What happens next?</h4>
            <ol className={styles.processList}>
              <li>Your application is submitted to the community</li>
              <li>Community members review and vote (weighted by reputation)</li>
              <li>You need 100 vote points to be approved</li>
              <li>Auto-approval when threshold is reached</li>
              <li>You receive Voter Verified badge (Level 1)</li>
            </ol>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="ghost" onClick={handleReset}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={!identityProof || !addressProof || !gpsEnabled || !statement.trim()}
        >
          Submit Application
        </Button>
      </ModalFooter>
    </Modal>
  );
};
