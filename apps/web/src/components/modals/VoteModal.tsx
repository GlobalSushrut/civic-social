import React, { useState } from 'react';
import { Modal, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Radio, RadioGroup } from '@/components/ui/Radio';
import { Checkbox } from '@/components/ui/Checkbox';
import { Alert } from '@/components/ui/Alert';
import styles from './VoteModal.module.css';

export interface VoteOption {
  id: string;
  label: string;
  description?: string;
}

export interface VoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVote: (selection: string[]) => void;
  title: string;
  description: string;
  options: VoteOption[];
  voteType: 'single' | 'multiple' | 'ranked';
  userWeight: number;
  userRole: string;
}

export const VoteModal: React.FC<VoteModalProps> = ({
  isOpen,
  onClose,
  onVote,
  title,
  description,
  options,
  voteType,
  userWeight,
  userRole,
}) => {
  const [selectedSingle, setSelectedSingle] = useState<string>('');
  const [selectedMultiple, setSelectedMultiple] = useState<string[]>([]);

  const handleVote = () => {
    if (voteType === 'single') {
      if (!selectedSingle) return;
      onVote([selectedSingle]);
    } else if (voteType === 'multiple') {
      if (selectedMultiple.length === 0) return;
      onVote(selectedMultiple);
    }
  };

  const handleMultipleChange = (optionId: string, checked: boolean) => {
    if (checked) {
      setSelectedMultiple([...selectedMultiple, optionId]);
    } else {
      setSelectedMultiple(selectedMultiple.filter(id => id !== optionId));
    }
  };

  const isValid = voteType === 'single' ? selectedSingle : selectedMultiple.length > 0;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Cast Your Vote" size="md">
      <ModalBody>
        <div className={styles.content}>
          <div className={styles.voteInfo}>
            <h3 className={styles.voteTitle}>{title}</h3>
            <p className={styles.voteDescription}>{description}</p>
          </div>

          <div className={styles.weightInfo}>
            <div className={styles.weightCard}>
              <span className={styles.weightLabel}>Your Voting Weight</span>
              <span className={styles.weightValue}>{userWeight}x</span>
              <span className={styles.weightRole}>{userRole}</span>
            </div>
          </div>

          <Alert variant="info">
            {voteType === 'single' && 'Select one option'}
            {voteType === 'multiple' && 'Select one or more options'}
            {voteType === 'ranked' && 'Rank options by preference'}
          </Alert>

          <div className={styles.options}>
            {voteType === 'single' && (
              <RadioGroup label="Choose your option">
                {options.map((option) => (
                  <Radio
                    key={option.id}
                    name="vote"
                    value={option.id}
                    label={option.label}
                    checked={selectedSingle === option.id}
                    onChange={(e) => setSelectedSingle(e.target.value)}
                  />
                ))}
              </RadioGroup>
            )}

            {voteType === 'multiple' && (
              <div className={styles.checkboxGroup}>
                {options.map((option) => (
                  <div key={option.id} className={styles.optionCard}>
                    <Checkbox
                      label={option.label}
                      checked={selectedMultiple.includes(option.id)}
                      onChange={(e) => handleMultipleChange(option.id, e.target.checked)}
                    />
                    {option.description && (
                      <p className={styles.optionDescription}>{option.description}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={styles.accountability}>
            <span className={styles.accountabilityIcon}>🔐</span>
            <div className={styles.accountabilityText}>
              Your vote will be cryptographically signed and recorded on the blockchain.
              Votes are weighted by your role and verification level.
            </div>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleVote} disabled={!isValid}>
          🗳️ Cast Vote
        </Button>
      </ModalFooter>
    </Modal>
  );
};
