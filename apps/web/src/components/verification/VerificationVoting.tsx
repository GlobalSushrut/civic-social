'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Alert } from '@/components/ui/Alert';
import styles from './VerificationVoting.module.css';

interface VerificationApplication {
  id: string;
  type: 'community' | 'group';
  applicantName: string;
  applicantId: string;
  reason: string;
  evidence: string[];
  currentVotes: number;
  requiredVotes: number;
  votesFor: number;
  votesAgainst: number;
  daysRemaining: number;
  createdAt: Date;
  userReputation?: number;
}

export const VerificationVoting: React.FC = () => {
  const [applications, setApplications] = useState<VerificationApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [votingFor, setVotingFor] = useState<string | null>(null);
  const [userVoteWeight, setUserVoteWeight] = useState(5); // Based on reputation

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API
      await new Promise(resolve => setTimeout(resolve, 600));
      
      // Mock data
      const mockApps: VerificationApplication[] = [
        {
          id: 'app-1',
          type: 'community',
          applicantName: 'Sarah Johnson',
          applicantId: 'user-123',
          reason: 'Active community member seeking verification to contribute more effectively',
          evidence: ['ID verification', 'Community contributions'],
          currentVotes: 67,
          requiredVotes: 100,
          votesFor: 45,
          votesAgainst: 22,
          daysRemaining: 4,
          createdAt: new Date(),
          userReputation: 85,
        },
        {
          id: 'app-2',
          type: 'group',
          applicantName: 'Downtown Community Group',
          applicantId: 'group-456',
          reason: 'Established community group with 120+ active members',
          evidence: ['Group charter', 'Member list', 'Activity history'],
          currentVotes: 89,
          requiredVotes: 100,
          votesFor: 72,
          votesAgainst: 17,
          daysRemaining: 2,
          createdAt: new Date(),
        },
      ];
      
      setApplications(mockApps);
    } catch (error) {
      console.error('Error loading applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (applicationId: string, voteFor: boolean) => {
    setVotingFor(applicationId);
    
    try {
      // TODO: Replace with actual API
      const response = await fetch('/api/verification/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId,
          voteFor,
          voteWeight: userVoteWeight,
        }),
      });

      if (!response.ok) throw new Error('Vote failed');

      // Update local state
      setApplications(apps =>
        apps.map(app =>
          app.id === applicationId
            ? {
                ...app,
                currentVotes: app.currentVotes + userVoteWeight,
                votesFor: voteFor ? app.votesFor + userVoteWeight : app.votesFor,
                votesAgainst: !voteFor ? app.votesAgainst + userVoteWeight : app.votesAgainst,
              }
            : app
        )
      );
    } catch (error) {
      console.error('Error voting:', error);
    } finally {
      setVotingFor(null);
    }
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return '#10b981';
    if (percentage >= 50) return '#3b82f6';
    return '#6b7280';
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingSpinner}>
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <circle
              cx="24"
              cy="24"
              r="20"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="125.6"
              strokeDashoffset="62.8"
              className={styles.spinner}
            />
          </svg>
          <p>Loading applications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Verification Voting</h1>
        <p>Help verify community members and groups</p>
        <div className={styles.voteInfo}>
          <span className={styles.voteWeight}>Your vote weight: {userVoteWeight}</span>
          <span className={styles.voteHint}>Based on your reputation</span>
        </div>
      </div>

      <Alert variant="info" className={styles.infoAlert}>
        <strong>How voting works:</strong> Your vote is weighted by your reputation score. 
        Higher reputation members have more influence. Applications need 100 weighted votes to be approved.
      </Alert>

      <div className={styles.applications}>
        {applications.length === 0 ? (
          <Card className={styles.emptyState}>
            <div className={styles.emptyIcon}>📋</div>
            <h3>No pending applications</h3>
            <p>Check back later for new verification requests</p>
          </Card>
        ) : (
          applications.map((app) => {
            const progress = (app.currentVotes / app.requiredVotes) * 100;
            const approvalRate = app.votesFor / (app.votesFor + app.votesAgainst) * 100;

            return (
              <Card key={app.id} className={styles.applicationCard}>
                <div className={styles.cardHeader}>
                  <div className={styles.applicantInfo}>
                    <Avatar name={app.applicantName} size="lg" />
                    <div>
                      <h3>{app.applicantName}</h3>
                      <Badge variant={app.type === 'community' ? 'success' : 'info'}>
                        {app.type === 'community' ? 'Individual' : 'Group'} Verification
                      </Badge>
                    </div>
                  </div>
                  <div className={styles.timeRemaining}>
                    <span className={styles.daysLeft}>{app.daysRemaining} days left</span>
                  </div>
                </div>

                <div className={styles.cardContent}>
                  <div className={styles.section}>
                    <h4>Reason for Verification</h4>
                    <p>{app.reason}</p>
                  </div>

                  <div className={styles.section}>
                    <h4>Evidence Provided</h4>
                    <div className={styles.evidenceList}>
                      {app.evidence.map((item, i) => (
                        <span key={i} className={styles.evidenceItem}>
                          ✓ {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  {app.userReputation && (
                    <div className={styles.section}>
                      <h4>Applicant Reputation</h4>
                      <div className={styles.reputationBar}>
                        <div
                          className={styles.reputationFill}
                          style={{ width: `${app.userReputation}%` }}
                        />
                        <span className={styles.reputationScore}>{app.userReputation}/100</span>
                      </div>
                    </div>
                  )}

                  <div className={styles.votingProgress}>
                    <div className={styles.progressHeader}>
                      <span>Voting Progress</span>
                      <span className={styles.progressCount}>
                        {app.currentVotes} / {app.requiredVotes} votes
                      </span>
                    </div>
                    <div className={styles.progressBar}>
                      <div
                        className={styles.progressFill}
                        style={{
                          width: `${Math.min(progress, 100)}%`,
                          background: getProgressColor(progress),
                        }}
                      />
                    </div>
                    <div className={styles.voteBreakdown}>
                      <span className={styles.votesFor}>
                        👍 {app.votesFor} ({approvalRate.toFixed(0)}%)
                      </span>
                      <span className={styles.votesAgainst}>
                        👎 {app.votesAgainst}
                      </span>
                    </div>
                  </div>
                </div>

                <div className={styles.cardActions}>
                  <Button
                    variant="success"
                    onClick={() => handleVote(app.id, true)}
                    loading={votingFor === app.id}
                    disabled={votingFor !== null}
                  >
                    👍 Vote For ({userVoteWeight})
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => handleVote(app.id, false)}
                    loading={votingFor === app.id}
                    disabled={votingFor !== null}
                  >
                    👎 Vote Against ({userVoteWeight})
                  </Button>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};
