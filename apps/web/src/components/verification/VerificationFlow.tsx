'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import styles from './VerificationFlow.module.css';

type VerificationType = 'community' | 'group' | 'authority';
type VerificationStatus = 'pending' | 'voting' | 'approved' | 'rejected';

interface VerificationApplication {
  id: string;
  type: VerificationType;
  applicantName: string;
  reason: string;
  evidence: string[];
  currentVotes: number;
  requiredVotes: number;
  votesFor: number;
  votesAgainst: number;
  status: VerificationStatus;
  createdAt: Date;
}

export const VerificationFlow: React.FC = () => {
  const [step, setStep] = useState<'select' | 'apply' | 'pending'>('select');
  const [selectedType, setSelectedType] = useState<VerificationType | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    reason: '',
    evidence: '',
    groupId: '',
    jurisdiction: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const verificationTypes = [
    {
      type: 'community' as VerificationType,
      icon: '✓',
      title: 'Community Verification',
      description: 'Get verified through community voting',
      badge: 'Verified Individual',
      color: '#10b981',
      requirements: [
        'Active account for 30+ days',
        'Positive reputation score',
        'Valid identity proof',
        '100+ community votes needed',
      ],
      process: [
        'Submit application with identity proof',
        'Community members vote (weighted by reputation)',
        'Automatic approval at 100 votes',
        'Post to Verified feed',
      ],
    },
    {
      type: 'group' as VerificationType,
      icon: '🏘️',
      title: 'Group Verification',
      description: 'Verify your SURVA group',
      badge: 'Verified Group',
      color: '#3b82f6',
      requirements: [
        '50+ active members',
        'Group admin approval',
        'Majority vote from members',
        'Clear jurisdiction defined',
      ],
      process: [
        'Group admin initiates verification',
        'Members vote on verification',
        '66% approval required',
        'Group can post to Verified feed',
      ],
    },
    {
      type: 'authority' as VerificationType,
      icon: '🏛️',
      title: 'Authority Verification',
      description: 'For government/official entities',
      badge: 'Official Authority',
      color: '#8b5cf6',
      requirements: [
        'Government/official position',
        'Official email verification',
        'Legal documentation',
        'Manual review by platform',
      ],
      process: [
        'Submit official credentials',
        'Email domain verification',
        'Manual review (2-5 days)',
        'Official authority status',
      ],
    },
  ];

  const handleTypeSelect = (type: VerificationType) => {
    setSelectedType(type);
    setStep('apply');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // TODO: Replace with actual API call
      const response = await fetch('/api/verification/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: selectedType,
          ...formData,
        }),
      });

      if (!response.ok) throw new Error('Application failed');

      setStep('pending');
    } catch (err) {
      setError('Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'select') {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>Apply for Verification</h1>
          <p>Choose the verification type that matches your profile</p>
        </div>

        <div className={styles.typeGrid}>
          {verificationTypes.map((vType) => (
            <Card key={vType.type} className={styles.typeCard}>
              <div className={styles.typeHeader}>
                <div
                  className={styles.typeIcon}
                  style={{ background: `${vType.color}20`, color: vType.color }}
                >
                  {vType.icon}
                </div>
                <div className={styles.typeBadge} style={{ background: vType.color }}>
                  {vType.badge}
                </div>
              </div>

              <h3>{vType.title}</h3>
              <p className={styles.typeDescription}>{vType.description}</p>

              <div className={styles.requirements}>
                <h4>Requirements:</h4>
                <ul>
                  {vType.requirements.map((req, i) => (
                    <li key={i}>{req}</li>
                  ))}
                </ul>
              </div>

              <div className={styles.process}>
                <h4>Process:</h4>
                <ol>
                  {vType.process.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>

              <Button
                onClick={() => handleTypeSelect(vType.type)}
                className={styles.applyButton}
                style={{ background: vType.color }}
              >
                Apply for {vType.title}
              </Button>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (step === 'apply' && selectedType) {
    const selectedInfo = verificationTypes.find((v) => v.type === selectedType)!;

    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <Button variant="ghost" onClick={() => setStep('select')}>
            ← Back
          </Button>
          <h1>Apply for {selectedInfo.title}</h1>
          <p>Fill out the application form below</p>
        </div>

        {error && <Alert variant="danger">{error}</Alert>}

        <Card className={styles.formCard}>
          <form onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
              <label>Full Name *</label>
              <Input
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="Enter your full legal name"
                required
              />
            </div>

            {selectedType === 'group' && (
              <div className={styles.formGroup}>
                <label>Group ID *</label>
                <Input
                  value={formData.groupId}
                  onChange={(e) => setFormData({ ...formData, groupId: e.target.value })}
                  placeholder="Enter your SURVA group ID"
                  required
                />
              </div>
            )}

            {selectedType === 'authority' && (
              <div className={styles.formGroup}>
                <label>Jurisdiction *</label>
                <Input
                  value={formData.jurisdiction}
                  onChange={(e) => setFormData({ ...formData, jurisdiction: e.target.value })}
                  placeholder="e.g., Downtown District, Ward 12"
                  required
                />
              </div>
            )}

            <div className={styles.formGroup}>
              <label>Reason for Verification *</label>
              <Textarea
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="Explain why you need verification..."
                rows={4}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>Evidence/Documentation *</label>
              <Textarea
                value={formData.evidence}
                onChange={(e) => setFormData({ ...formData, evidence: e.target.value })}
                placeholder="Provide links to identity proof, official documents, etc."
                rows={3}
                required
              />
              <span className={styles.hint}>
                Upload documents to a secure service and paste links here
              </span>
            </div>

            <div className={styles.formActions}>
              <Button type="button" variant="secondary" onClick={() => setStep('select')}>
                Cancel
              </Button>
              <Button type="submit" loading={loading}>
                Submit Application
              </Button>
            </div>
          </form>
        </Card>
      </div>
    );
  }

  if (step === 'pending') {
    const selectedInfo = verificationTypes.find((v) => v.type === selectedType)!;

    return (
      <div className={styles.container}>
        <Card className={styles.successCard}>
          <div className={styles.successIcon}>✓</div>
          <h2>Application Submitted!</h2>
          <p>Your {selectedInfo.title.toLowerCase()} application is now pending review.</p>

          <div className={styles.nextSteps}>
            <h3>What happens next:</h3>
            {selectedType === 'community' && (
              <ul>
                <li>Community members will vote on your application</li>
                <li>You need 100 weighted votes to get approved</li>
                <li>Higher reputation voters have more weight</li>
                <li>Typically takes 3-7 days</li>
              </ul>
            )}
            {selectedType === 'group' && (
              <ul>
                <li>Group members will be notified to vote</li>
                <li>66% approval required from active members</li>
                <li>Voting period: 7 days</li>
                <li>Results will be final and binding</li>
              </ul>
            )}
            {selectedType === 'authority' && (
              <ul>
                <li>Platform team will review your credentials</li>
                <li>Email verification will be sent</li>
                <li>Manual review takes 2-5 business days</li>
                <li>You'll be notified of the decision</li>
              </ul>
            )}
          </div>

          <Button onClick={() => (window.location.href = '/profile')}>
            Go to Profile
          </Button>
        </Card>
      </div>
    );
  }

  return null;
};
