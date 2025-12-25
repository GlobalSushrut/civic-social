'use client';

import { useState, useEffect } from 'react';
import styles from './DisputeManagement.module.css';

interface Dispute {
  id: string;
  reporter_name: string;
  target_name: string;
  dispute_type: string;
  description: string;
  status: string;
  created_at: string;
  total_votes?: number;
  votes_for_reporter?: number;
  votes_for_target?: number;
}

interface DisputeManagementProps {
  groupId: string;
  userRole: 'admin' | 'moderator' | 'member';
}

export default function DisputeManagement({ groupId, userRole }: DisputeManagementProps) {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDispute, setSelectedDispute] = useState<Dispute | null>(null);
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    loadDisputes();
  }, [groupId, filter]);

  const loadDisputes = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API call
      const response = await fetch(`/api/disputes/group/${groupId}?status=${filter !== 'all' ? filter : ''}`);
      const data = await response.json();
      setDisputes(data);
    } catch (error) {
      console.error('Failed to load disputes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (disputeId: string, decision: string, notes: string) => {
    try {
      const response = await fetch('/api/disputes/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ disputeId, decision, notes }),
      });

      if (response.ok) {
        loadDisputes();
        setSelectedDispute(null);
      }
    } catch (error) {
      console.error('Failed to review dispute:', error);
    }
  };

  const handleVote = async (disputeId: string, vote: string, comment: string) => {
    try {
      const response = await fetch('/api/disputes/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ disputeId, vote, comment }),
      });

      if (response.ok) {
        loadDisputes();
      }
    } catch (error) {
      console.error('Failed to vote:', error);
    }
  };

  const getDisputeTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      member_conflict: 'Member Conflict',
      content_dispute: 'Content Dispute',
      role_dispute: 'Role Dispute',
      moderation_appeal: 'Moderation Appeal',
      inter_group: 'Inter-Group Dispute',
    };
    return labels[type] || type;
  };

  const getStatusBadge = (status: string) => {
    const statusClasses: Record<string, string> = {
      pending_admin: styles.statusPending,
      group_vote: styles.statusVoting,
      hansha_mediation: styles.statusMediation,
      resolved: styles.statusResolved,
    };
    return statusClasses[status] || styles.statusDefault;
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading disputes...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Dispute Management</h2>
        <div className={styles.filters}>
          <button
            className={filter === 'all' ? styles.filterActive : styles.filterButton}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={filter === 'pending_admin' ? styles.filterActive : styles.filterButton}
            onClick={() => setFilter('pending_admin')}
          >
            Pending
          </button>
          <button
            className={filter === 'group_vote' ? styles.filterActive : styles.filterButton}
            onClick={() => setFilter('group_vote')}
          >
            Voting
          </button>
          <button
            className={filter === 'resolved' ? styles.filterActive : styles.filterButton}
            onClick={() => setFilter('resolved')}
          >
            Resolved
          </button>
        </div>
      </div>

      <div className={styles.disputeList}>
        {disputes.length === 0 ? (
          <div className={styles.empty}>No disputes found</div>
        ) : (
          disputes.map((dispute) => (
            <div key={dispute.id} className={styles.disputeCard}>
              <div className={styles.disputeHeader}>
                <div className={styles.disputeType}>
                  {getDisputeTypeLabel(dispute.dispute_type)}
                </div>
                <span className={`${styles.statusBadge} ${getStatusBadge(dispute.status)}`}>
                  {dispute.status.replace(/_/g, ' ')}
                </span>
              </div>

              <div className={styles.disputeParties}>
                <div className={styles.party}>
                  <span className={styles.label}>Reporter:</span>
                  <span className={styles.name}>{dispute.reporter_name}</span>
                </div>
                <div className={styles.party}>
                  <span className={styles.label}>Target:</span>
                  <span className={styles.name}>{dispute.target_name}</span>
                </div>
              </div>

              <div className={styles.disputeDescription}>
                {dispute.description}
              </div>

              {dispute.status === 'group_vote' && dispute.total_votes !== undefined && (
                <div className={styles.voteStats}>
                  <div className={styles.voteStat}>
                    <span className={styles.voteLabel}>For Reporter:</span>
                    <span className={styles.voteCount}>{dispute.votes_for_reporter}</span>
                  </div>
                  <div className={styles.voteStat}>
                    <span className={styles.voteLabel}>For Target:</span>
                    <span className={styles.voteCount}>{dispute.votes_for_target}</span>
                  </div>
                  <div className={styles.voteStat}>
                    <span className={styles.voteLabel}>Total Votes:</span>
                    <span className={styles.voteCount}>{dispute.total_votes}</span>
                  </div>
                </div>
              )}

              <div className={styles.disputeActions}>
                <button
                  className={styles.viewButton}
                  onClick={() => setSelectedDispute(dispute)}
                >
                  View Details
                </button>

                {userRole === 'admin' || userRole === 'moderator' ? (
                  dispute.status === 'pending_admin' && (
                    <>
                      <button
                        className={styles.resolveButton}
                        onClick={() => handleReview(dispute.id, 'resolve', 'Resolved by admin')}
                      >
                        Resolve
                      </button>
                      <button
                        className={styles.escalateButton}
                        onClick={() => handleReview(dispute.id, 'escalate_vote', 'Escalated to group vote')}
                      >
                        Escalate to Vote
                      </button>
                    </>
                  )
                ) : (
                  dispute.status === 'group_vote' && (
                    <button
                      className={styles.voteButton}
                      onClick={() => setSelectedDispute(dispute)}
                    >
                      Cast Vote
                    </button>
                  )
                )}
              </div>

              <div className={styles.disputeTime}>
                {new Date(dispute.created_at).toLocaleString()}
              </div>
            </div>
          ))
        )}
      </div>

      {selectedDispute && (
        <DisputeModal
          dispute={selectedDispute}
          userRole={userRole}
          onClose={() => setSelectedDispute(null)}
          onReview={handleReview}
          onVote={handleVote}
        />
      )}
    </div>
  );
}

interface DisputeModalProps {
  dispute: Dispute;
  userRole: string;
  onClose: () => void;
  onReview: (id: string, decision: string, notes: string) => void;
  onVote: (id: string, vote: string, comment: string) => void;
}

function DisputeModal({ dispute, userRole, onClose, onReview, onVote }: DisputeModalProps) {
  const [notes, setNotes] = useState('');
  const [vote, setVote] = useState('');
  const [comment, setComment] = useState('');

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h3>Dispute Details</h3>
          <button className={styles.closeButton} onClick={onClose}>×</button>
        </div>

        <div className={styles.modalContent}>
          <div className={styles.modalSection}>
            <h4>Parties</h4>
            <p><strong>Reporter:</strong> {dispute.reporter_name}</p>
            <p><strong>Target:</strong> {dispute.target_name}</p>
          </div>

          <div className={styles.modalSection}>
            <h4>Description</h4>
            <p>{dispute.description}</p>
          </div>

          {userRole === 'admin' || userRole === 'moderator' ? (
            <div className={styles.modalSection}>
              <h4>Admin Actions</h4>
              <textarea
                className={styles.textarea}
                placeholder="Add notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <div className={styles.modalActions}>
                <button
                  className={styles.resolveButton}
                  onClick={() => onReview(dispute.id, 'resolve', notes)}
                >
                  Resolve
                </button>
                <button
                  className={styles.escalateButton}
                  onClick={() => onReview(dispute.id, 'escalate_vote', notes)}
                >
                  Escalate to Vote
                </button>
                <button
                  className={styles.escalateButton}
                  onClick={() => onReview(dispute.id, 'escalate_hansha', notes)}
                >
                  Escalate to Hansha
                </button>
              </div>
            </div>
          ) : (
            <div className={styles.modalSection}>
              <h4>Cast Your Vote</h4>
              <select
                className={styles.select}
                value={vote}
                onChange={(e) => setVote(e.target.value)}
              >
                <option value="">Select vote...</option>
                <option value="support_reporter">Support Reporter</option>
                <option value="support_target">Support Target</option>
                <option value="neutral">Neutral</option>
              </select>
              <textarea
                className={styles.textarea}
                placeholder="Add comment (optional)..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <button
                className={styles.voteButton}
                disabled={!vote}
                onClick={() => onVote(dispute.id, vote, comment)}
              >
                Submit Vote
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
