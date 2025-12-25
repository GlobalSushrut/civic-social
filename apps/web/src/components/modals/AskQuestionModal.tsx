import React, { useState } from 'react';
import { Modal, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { Alert } from '@/components/ui/Alert';
import styles from './AskQuestionModal.module.css';

export interface AskQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (question: string) => void;
  issueTitle: string;
}

export const AskQuestionModal: React.FC<AskQuestionModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  issueTitle,
}) => {
  const [question, setQuestion] = useState('');
  const [isRecording, setIsRecording] = useState(false);

  const handleSubmit = () => {
    if (!question.trim()) return;
    onSubmit(question.trim());
    setQuestion('');
  };

  const handleVoiceRecord = () => {
    // TODO: Implement voice recording
    setIsRecording(!isRecording);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Ask a Question" size="md">
      <ModalBody>
        <div className={styles.content}>
          <Alert variant="info" title="Structured Questions">
            Ask specific questions about this issue. Questions help gather important
            information and can be upvoted by the community.
          </Alert>

          <div className={styles.issueInfo}>
            <span className={styles.issueLabel}>About:</span>
            <span className={styles.issueTitle}>{issueTitle}</span>
          </div>

          <Textarea
            label="Your Question"
            placeholder="What would you like to know about this issue?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={4}
            required
            helperText={`${question.length}/500 characters`}
          />

          <div className={styles.voiceSection}>
            <Button
              variant="secondary"
              onClick={handleVoiceRecord}
              icon={
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                </svg>
              }
            >
              {isRecording ? 'Stop Recording' : 'Record Voice Question'}
            </Button>
            <p className={styles.voiceHint}>
              Voice questions are automatically transcribed
            </p>
          </div>

          <div className={styles.examples}>
            <h4 className={styles.examplesTitle}>Good question examples:</h4>
            <ul className={styles.examplesList}>
              <li>When did this issue first appear?</li>
              <li>Has this been reported to authorities?</li>
              <li>What is the estimated cost to fix this?</li>
              <li>Are there any safety concerns?</li>
            </ul>
          </div>
        </div>
      </ModalBody>

      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={!question.trim()}>
          ❓ Ask Question
        </Button>
      </ModalFooter>
    </Modal>
  );
};
