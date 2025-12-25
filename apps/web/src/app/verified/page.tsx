'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { InfiniteScroll } from '@/components/InfiniteScroll';
import { PostSkeletonList } from '@/components/PostSkeleton';
import styles from './verified.module.css';

// Mock verified posts
const MOCK_VERIFIED_POSTS = [
  {
    id: 'v1',
    type: 'star' as const,
    authorName: 'City Council',
    authorTitle: 'Municipal Authority',
    jurisdiction: 'Downtown District',
    content: 'New recycling program starts next month. All residents will receive new bins and collection schedules. Please separate recyclables into designated categories.',
    images: ['https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800'],
    createdAt: '2 hours ago',
    views: 245,
    responseCount: 12,
    cryptoProof: '0x7f9fade1c0d57a7af66ab4ead79fade1c0d57a7af66ab4ead7c2c2eb7b11a91385',
  },
  {
    id: 'v2',
    type: 'group' as const,
    authorName: 'Downtown SURVA',
    authorTitle: 'Verified Community Group',
    jurisdiction: 'Ward 12, Downtown',
    content: 'Water main break on 5th Avenue has been resolved. Water service restored. Thanks to all members who confirmed and provided evidence.',
    images: [],
    createdAt: '5 hours ago',
    views: 189,
    responseCount: 8,
    cryptoProof: '0x8a0bef1d1e68b8ce9fade1c0d57a7af66ab4ead79fade1c0d57a7af66ab4ead7',
  },
  {
    id: 'v3',
    type: 'individual' as const,
    authorName: 'Dr. Sarah Chen',
    authorTitle: 'Public Health Expert',
    jurisdiction: 'City-wide',
    content: 'Health advisory: Air quality index is elevated today. Residents with respiratory conditions should limit outdoor activities. Situation expected to improve by evening.',
    images: [],
    createdAt: '1 day ago',
    views: 567,
    responseCount: 23,
    cryptoProof: '0x9b1cef2e2f79c9df0fade1c0d57a7af66ab4ead79fade1c0d57a7af66ab4ead7',
  },
];

export default function Verified() {
  const [posts, setPosts] = useState<typeof MOCK_VERIFIED_POSTS>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedPost, setSelectedPost] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false); // Mock user verification status

  // Initial load with smooth animation
  useEffect(() => {
    const loadInitial = async () => {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 600));
      setPosts(MOCK_VERIFIED_POSTS);
      setLoading(false);
    };
    loadInitial();
  }, []);

  // Load more posts
  const loadMore = useCallback(async () => {
    const nextPage = page + 1;
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Generate more mock posts
    const morePosts = MOCK_VERIFIED_POSTS.map((post, i) => ({
      ...post,
      id: `v${nextPage}-${i}`,
      createdAt: `${nextPage} day${nextPage > 1 ? 's' : ''} ago`,
    }));
    
    setPosts(prev => [...prev, ...morePosts]);
    setPage(nextPage);
    
    // Stop after 3 pages
    if (nextPage >= 3) {
      setHasMore(false);
    }
  }, [page]);

  const getVerificationBadge = (type: 'star' | 'group' | 'individual') => {
    switch (type) {
      case 'star':
        return { icon: '🏛️', label: 'Authority', variant: 'authority' as const };
      case 'group':
        return { icon: '🏘️', label: 'Verified Group', variant: 'verified' as const };
      case 'individual':
        return { icon: '✓', label: 'Verified', variant: 'success' as const };
    }
  };

  if (loading) {
    return (
      <main className={styles.container}>
        <div className={styles.header}>
          <div className={styles.headerContent}>
            <h1 className={styles.title}>🏛️ Verified Feed</h1>
            <p className={styles.subtitle}>
              Official content from verified entities • Immutable public record
            </p>
          </div>
        </div>
        <div className={styles.loadingContainer}>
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
            <p>Loading verified content...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>🏛️ Verified Feed</h1>
          <p className={styles.subtitle}>
            Official content from verified entities • Immutable public record
          </p>
        </div>
        {!isVerified && (
          <Button size="sm" variant="secondary">
            Apply for Verification
          </Button>
        )}
      </div>

      {/* Info Banner */}
      <Card className={styles.infoBanner}>
        <div className={styles.infoIcon}>ℹ️</div>
        <div className={styles.infoContent}>
          <p className={styles.infoText}>
            <strong>Official Content Only:</strong> Only verified groups, authorities, and community-verified individuals can post here.
            All posts are cryptographically signed and immutable.
          </p>
        </div>
      </Card>

      {/* Verified Posts Feed */}
      <div className={styles.feed}>
        <InfiniteScroll onLoadMore={loadMore} hasMore={hasMore}>
          {posts.map((post) => {
            const badge = getVerificationBadge(post.type);
            
            return (
            <Card key={post.id} className={styles.postCard}>
              {/* Post Header */}
              <div className={styles.postHeader}>
                <div className={styles.authorSection}>
                  <Avatar name={post.authorName} size="lg" />
                  <div className={styles.authorInfo}>
                    <div className={styles.authorName}>
                      {post.authorName}
                      <Badge variant={badge.variant} size="sm">
                        {badge.icon} {badge.label}
                      </Badge>
                    </div>
                    <div className={styles.authorTitle}>{post.authorTitle}</div>
                    <div className={styles.jurisdiction}>{post.jurisdiction}</div>
                  </div>
                </div>
                <div className={styles.timestamp}>{post.createdAt}</div>
              </div>

              {/* Post Content */}
              <div className={styles.postContent}>
                <p className={styles.contentText}>{post.content}</p>
                {post.images.length > 0 && (
                  <div className={styles.postImage}>
                    <img src={post.images[0]} alt="Post" />
                  </div>
                )}
              </div>

              {/* Post Footer */}
              <div className={styles.postFooter}>
                <div className={styles.stats}>
                  <span className={styles.stat}>
                    <span className={styles.statIcon}>👁️</span>
                    {post.views} views
                  </span>
                  <span className={styles.stat}>
                    <span className={styles.statIcon}>💬</span>
                    {post.responseCount} responses
                  </span>
                  <button className={styles.proofButton}>
                    <span className={styles.statIcon}>🔗</span>
                    Verify Proof
                  </button>
                </div>
                {isVerified && (
                  <Button size="sm" variant="ghost">
                    Respond
                  </Button>
                )}
              </div>

              {/* Crypto Proof (collapsed) */}
              <div className={styles.cryptoProof}>
                <span className={styles.proofLabel}>Signature:</span>
                <code className={styles.proofHash}>{post.cryptoProof}</code>
              </div>
            </Card>
            );
          })}
        </InfiniteScroll>
      </div>

      {/* Verification CTA for non-verified users */}
      {!isVerified && (
        <Card className={styles.ctaCard}>
          <div className={styles.ctaContent}>
            <h3 className={styles.ctaTitle}>Want to post on Verified Feed?</h3>
            <p className={styles.ctaText}>
              Apply for verification through community voting or company application.
              Verified entities can post official content and respond to posts.
            </p>
            <div className={styles.ctaButtons}>
              <Button>Community Verification</Button>
              <Button variant="secondary">Company Application</Button>
            </div>
          </div>
        </Card>
      )}
    </main>
  );
}
