'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { PostSkeletonList } from '@/components/PostSkeleton';
import styles from './SURVAApprovalQueue.module.css';

interface PendingPost {
  id: string;
  title: string;
  content: string;
  author: string;
  category: string;
  destination: 'nearby' | 'marketplace' | 'event';
  location: string;
  evidence: string[];
  confirmations: number;
  disputes: number;
  createdAt: Date;
}

export const SURVAApprovalQueue: React.FC<{ groupId: string }> = ({ groupId }) => {
  const [posts, setPosts] = useState<PendingPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    loadPendingPosts();
  }, [groupId, activeTab]);

  const loadPendingPosts = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual API
      await new Promise(resolve => setTimeout(resolve, 600));
      
      const mockPosts: PendingPost[] = [
        {
          id: 'post-1',
          title: 'Pothole on Main Street',
          content: 'Large pothole causing traffic issues near intersection',
          author: 'John Doe',
          category: 'infrastructure',
          destination: 'nearby',
          location: 'Ward 12, Downtown',
          evidence: ['photo1.jpg', 'photo2.jpg'],
          confirmations: 12,
          disputes: 2,
          createdAt: new Date(),
        },
        {
          id: 'post-2',
          title: 'Community Yard Sale',
          content: 'Neighborhood yard sale this Saturday 9AM-3PM',
          author: 'Jane Smith',
          category: 'community',
          destination: 'event',
          location: 'Ward 12, Downtown',
          evidence: ['flyer.jpg'],
          confirmations: 8,
          disputes: 0,
          createdAt: new Date(),
        },
        {
          id: 'post-3',
          title: 'Used Bicycle for Sale',
          content: 'Mountain bike in good condition, $150',
          author: 'Mike Johnson',
          category: 'marketplace',
          destination: 'marketplace',
          location: 'Ward 12, Downtown',
          evidence: ['bike1.jpg', 'bike2.jpg'],
          confirmations: 5,
          disputes: 1,
          createdAt: new Date(),
        },
      ];
      
      setPosts(mockPosts);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (postId: string) => {
    setProcessingId(postId);
    try {
      const post = posts.find(p => p.id === postId);
      
      await fetch('/api/surva/approve-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId,
          groupId,
          destination: post?.destination,
        }),
      });

      // Remove from queue
      setPosts(posts.filter(p => p.id !== postId));
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (postId: string, reason: string) => {
    setProcessingId(postId);
    try {
      await fetch('/api/surva/reject-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId,
          groupId,
          reason,
        }),
      });

      setPosts(posts.filter(p => p.id !== postId));
    } finally {
      setProcessingId(null);
    }
  };

  const getDestinationBadge = (dest: string) => {
    const badges = {
      nearby: { label: 'Nearby Feed', variant: 'info' as const },
      marketplace: { label: 'Marketplace', variant: 'success' as const },
      event: { label: 'Event', variant: 'warning' as const },
    };
    return badges[dest as keyof typeof badges] || badges.nearby;
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <h2>SURVA Approval Queue</h2>
        <PostSkeletonList count={3} />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2>🏘️ SURVA Approval Queue</h2>
          <p>Review and approve posts for publication</p>
        </div>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statValue}>{posts.length}</span>
            <span className={styles.statLabel}>Pending</span>
          </div>
        </div>
      </div>

      <Tabs
        tabs={[
          { id: 'pending', label: 'Pending Review' },
          { id: 'approved', label: 'Approved' },
          { id: 'rejected', label: 'Rejected' },
        ]}
        defaultTab={activeTab}
        onChange={setActiveTab}
      />

      <div className={styles.queue}>
        {posts.length === 0 ? (
          <Card className={styles.emptyState}>
            <div className={styles.emptyIcon}>📭</div>
            <h3>No pending posts</h3>
            <p>All posts have been reviewed</p>
          </Card>
        ) : (
          posts.map((post) => {
            const destBadge = getDestinationBadge(post.destination);
            
            return (
              <Card key={post.id} className={styles.postCard}>
                <div className={styles.postHeader}>
                  <div>
                    <h3>{post.title}</h3>
                    <div className={styles.postMeta}>
                      <span>By {post.author}</span>
                      <span>•</span>
                      <span>📍 {post.location}</span>
                      <span>•</span>
                      <span>{post.createdAt.toLocaleDateString()}</span>
                    </div>
                  </div>
                  <Badge variant={destBadge.variant}>{destBadge.label}</Badge>
                </div>

                <div className={styles.postContent}>
                  <p>{post.content}</p>
                  
                  {post.evidence.length > 0 && (
                    <div className={styles.evidence}>
                      <strong>Evidence:</strong>
                      <div className={styles.evidenceList}>
                        {post.evidence.map((item, i) => (
                          <span key={i} className={styles.evidenceItem}>
                            📎 {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className={styles.postStats}>
                  <div className={styles.statItem}>
                    <span className={styles.statIcon}>👍</span>
                    <span>{post.confirmations} confirmations</span>
                  </div>
                  <div className={styles.statItem}>
                    <span className={styles.statIcon}>⚠️</span>
                    <span>{post.disputes} disputes</span>
                  </div>
                </div>

                <div className={styles.postActions}>
                  <Button
                    variant="success"
                    onClick={() => handleApprove(post.id)}
                    loading={processingId === post.id}
                    disabled={processingId !== null}
                  >
                    ✓ Approve & Publish
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => handleReject(post.id, 'Does not meet community standards')}
                    loading={processingId === post.id}
                    disabled={processingId !== null}
                  >
                    ✗ Reject
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={processingId !== null}
                  >
                    Request More Info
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
