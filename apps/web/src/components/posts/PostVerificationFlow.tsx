'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import styles from './PostVerificationFlow.module.css';

type PostStatus = 'draft' | 'pending_surva' | 'surva_approved' | 'hansha_review' | 'star_verified' | 'published';
type PostDestination = 'nearby' | 'marketplace' | 'event' | 'verified';

interface Post {
  id: string;
  title: string;
  content: string;
  category: string;
  location: string;
  evidence: string[];
  status: PostStatus;
  destination: PostDestination;
  createdBy: string;
  survaApproval?: {
    groupId: string;
    groupName: string;
    approvedBy: string;
    approvedAt: Date;
  };
  hanshaReview?: {
    reviewedBy: string;
    reviewedAt: Date;
    decision: 'approved' | 'rejected' | 'escalated';
  };
  starVerification?: {
    verifiedBy: string;
    verifiedAt: Date;
    signature: string;
  };
}

export const PostVerificationFlow: React.FC<{ postId: string }> = ({ postId }) => {
  const [post, setPost] = useState<Post>({
    id: postId,
    title: 'Road Damage on Main Street',
    content: 'Large pothole causing traffic issues',
    category: 'infrastructure',
    location: 'Ward 12, Downtown',
    evidence: ['photo1.jpg', 'photo2.jpg'],
    status: 'pending_surva',
    destination: 'nearby',
    createdBy: 'user-123',
  });

  const [loading, setLoading] = useState(false);

  const getStatusInfo = (status: PostStatus) => {
    const statusMap = {
      draft: { label: 'Draft', color: '#6b7280', icon: '📝' },
      pending_surva: { label: 'Pending SURVA Review', color: '#f59e0b', icon: '⏳' },
      surva_approved: { label: 'SURVA Approved', color: '#10b981', icon: '✓' },
      hansha_review: { label: 'Hansha Review', color: '#3b82f6', icon: '🔍' },
      star_verified: { label: 'Star Verified', color: '#8b5cf6', icon: '⭐' },
      published: { label: 'Published', color: '#10b981', icon: '🌍' },
    };
    return statusMap[status];
  };

  const getDestinationInfo = (dest: PostDestination) => {
    const destMap = {
      nearby: { label: 'Nearby Feed', description: 'Public local feed', requiresSURVA: true, requiresSTAR: false },
      marketplace: { label: 'Marketplace', description: 'Buy/Sell items', requiresSURVA: true, requiresSTAR: false },
      event: { label: 'Events', description: 'Community events', requiresSURVA: true, requiresSTAR: false },
      verified: { label: 'Verified Feed', description: 'Official announcements', requiresSURVA: false, requiresSTAR: true },
    };
    return destMap[dest];
  };

  const handleSURVAApproval = async () => {
    setLoading(true);
    try {
      // TODO: API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setPost({
        ...post,
        status: 'surva_approved',
        survaApproval: {
          groupId: 'group-1',
          groupName: 'Downtown SURVA',
          approvedBy: 'admin-1',
          approvedAt: new Date(),
        },
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePublishToNearby = async () => {
    setLoading(true);
    try {
      // TODO: API call to create EO (Evidence Object)
      await fetch('/api/posts/publish-nearby', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId: post.id,
          survaApproval: post.survaApproval,
        }),
      });

      setPost({ ...post, status: 'published' });
    } finally {
      setLoading(false);
    }
  };

  const handleEscalateToHansha = async () => {
    setLoading(true);
    try {
      await fetch('/api/posts/escalate-hansha', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId: post.id }),
      });

      setPost({ ...post, status: 'hansha_review' });
    } finally {
      setLoading(false);
    }
  };

  const handleStarVerification = async () => {
    setLoading(true);
    try {
      await fetch('/api/posts/star-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId: post.id }),
      });

      setPost({
        ...post,
        status: 'star_verified',
        starVerification: {
          verifiedBy: 'star-authority-1',
          verifiedAt: new Date(),
          signature: '0x' + Math.random().toString(16).substr(2, 64),
        },
      });
    } finally {
      setLoading(false);
    }
  };

  const statusInfo = getStatusInfo(post.status);
  const destInfo = getDestinationInfo(post.destination);

  return (
    <div className={styles.container}>
      <Card className={styles.flowCard}>
        {/* Header */}
        <div className={styles.header}>
          <div>
            <h2>{post.title}</h2>
            <p className={styles.location}>📍 {post.location}</p>
          </div>
          <div className={styles.statusBadge} style={{ background: statusInfo.color }}>
            {statusInfo.icon} {statusInfo.label}
          </div>
        </div>

        {/* Destination */}
        <div className={styles.destination}>
          <h3>Destination: {destInfo.label}</h3>
          <p>{destInfo.description}</p>
          {destInfo.requiresSURVA && (
            <Alert variant="info">
              Requires SURVA group approval before publishing
            </Alert>
          )}
          {destInfo.requiresSTAR && (
            <Alert variant="warning">
              Requires Star Authority verification
            </Alert>
          )}
        </div>

        {/* Verification Flow */}
        <div className={styles.flow}>
          <h3>Verification Flow</h3>
          
          {/* Step 1: SURVA Review */}
          <div className={`${styles.step} ${post.status !== 'draft' ? styles.stepComplete : ''}`}>
            <div className={styles.stepNumber}>1</div>
            <div className={styles.stepContent}>
              <h4>🏘️ SURVA Group Review</h4>
              <p>Local community group verifies the post</p>
              
              {post.status === 'pending_surva' && (
                <div className={styles.stepActions}>
                  <Button onClick={handleSURVAApproval} loading={loading}>
                    Approve as SURVA Admin
                  </Button>
                </div>
              )}
              
              {post.survaApproval && (
                <div className={styles.approval}>
                  <p>✓ Approved by {post.survaApproval.groupName}</p>
                  <p className={styles.approvalTime}>
                    {post.survaApproval.approvedAt.toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Publish or Escalate */}
          {post.status === 'surva_approved' && (
            <div className={styles.step}>
              <div className={styles.stepNumber}>2</div>
              <div className={styles.stepContent}>
                <h4>📢 Publish or Escalate</h4>
                <p>Choose next action</p>
                
                <div className={styles.stepActions}>
                  {post.destination !== 'verified' && (
                    <Button onClick={handlePublishToNearby} loading={loading}>
                      Publish to {destInfo.label}
                    </Button>
                  )}
                  <Button variant="secondary" onClick={handleEscalateToHansha} loading={loading}>
                    Escalate to Hansha
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Hansha Review (Optional) */}
          {(post.status === 'hansha_review' || post.hanshaReview) && (
            <div className={`${styles.step} ${post.hanshaReview ? styles.stepComplete : ''}`}>
              <div className={styles.stepNumber}>3</div>
              <div className={styles.stepContent}>
                <h4>🔍 Hansha Dispute Resolution</h4>
                <p>Mediator reviews escalated issues</p>
                
                {post.status === 'hansha_review' && !post.hanshaReview && (
                  <div className={styles.stepActions}>
                    <Button onClick={handleStarVerification} loading={loading}>
                      Escalate to Star
                    </Button>
                  </div>
                )}
                
                {post.hanshaReview && (
                  <div className={styles.approval}>
                    <p>✓ Reviewed by Hansha</p>
                    <p>Decision: {post.hanshaReview.decision}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Star Verification (For Verified Feed) */}
          {(post.destination === 'verified' || post.status === 'star_verified') && (
            <div className={`${styles.step} ${post.starVerification ? styles.stepComplete : ''}`}>
              <div className={styles.stepNumber}>4</div>
              <div className={styles.stepContent}>
                <h4>⭐ Star Authority Verification</h4>
                <p>Official authority signs and publishes</p>
                
                {post.status === 'surva_approved' && post.destination === 'verified' && !post.starVerification && (
                  <div className={styles.stepActions}>
                    <Button onClick={handleStarVerification} loading={loading}>
                      Verify as Star Authority
                    </Button>
                  </div>
                )}
                
                {post.starVerification && (
                  <div className={styles.approval}>
                    <p>✓ Verified by Star Authority</p>
                    <p className={styles.signature}>
                      Signature: {post.starVerification.signature.substring(0, 20)}...
                    </p>
                    <p className={styles.approvalTime}>
                      {post.starVerification.verifiedAt.toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Final: Published */}
          {post.status === 'published' && (
            <div className={`${styles.step} ${styles.stepComplete}`}>
              <div className={styles.stepNumber}>✓</div>
              <div className={styles.stepContent}>
                <h4>🌍 Published</h4>
                <p>Post is now live on {destInfo.label}</p>
                <Alert variant="success">
                  Your post is now visible to the community!
                </Alert>
              </div>
            </div>
          )}
        </div>

        {/* Flow Diagram */}
        <div className={styles.diagram}>
          <h3>Verification Path</h3>
          <div className={styles.flowPath}>
            <div className={styles.pathNode}>User Creates</div>
            <div className={styles.pathArrow}>→</div>
            <div className={styles.pathNode}>SURVA Reviews</div>
            <div className={styles.pathArrow}>→</div>
            <div className={styles.pathNode}>
              {post.destination === 'verified' ? 'Star Verifies' : 'Publishes'}
            </div>
            <div className={styles.pathArrow}>→</div>
            <div className={styles.pathNode}>{destInfo.label}</div>
          </div>
        </div>
      </Card>
    </div>
  );
};
