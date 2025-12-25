'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { IssueCard } from '@/components/cards/IssueCard';
import { DiscussionCard } from '@/components/cards/DiscussionCard';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import FilterBar from '@/components/FilterBar';
import { CreateIssueModal } from '@/components/modals/CreateIssueModal';
import { CreatePostModal } from '@/components/modals/CreatePostModal';
import { ApiError, apiFetch } from '@/lib/apiClient';
import styles from './home.module.css';

// Mock data - will be replaced with API
const MOCK_ISSUES = [
  {
    id: 'eo1',
    title: 'Broken streetlight on Main Street',
    description: 'The streetlight has been out for 3 days, creating safety concerns for pedestrians at night.',
    category: 'road' as const,
    status: 'open' as const,
    severity: 'medium' as const,
    location: 'Main Street, Downtown',
    distance: '0.5 km',
    reporterName: 'John Doe',
    confirmCount: 12,
    disputeCount: 1,
    evidenceCount: 3,
    images: ['https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800'],
    createdAt: '2 hours ago',
    verificationLevel: 'community' as const,
    userRole: 'user' as const,
  },
  {
    id: 'eo2',
    title: 'Water leak at Park Avenue',
    description: 'Major water leak causing flooding on the sidewalk.',
    category: 'water' as const,
    status: 'triaged' as const,
    severity: 'dangerous' as const,
    location: 'Park Avenue',
    distance: '1.2 km',
    reporterName: 'Jane Smith',
    confirmCount: 24,
    disputeCount: 0,
    evidenceCount: 5,
    images: ['https://images.unsplash.com/photo-1584555613497-9ecf9dd06f68?w=800', 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800'],
    createdAt: '5 hours ago',
    verificationLevel: 'authority' as const,
    userRole: 'user' as const,
  },
  {
    id: 'eo3',
    title: 'Power outage in residential area',
    description: 'Multiple homes without electricity since morning.',
    category: 'power' as const,
    status: 'escalated' as const,
    severity: 'dangerous' as const,
    location: 'Residential Zone',
    distance: '2.1 km',
    reporterName: 'Mike Johnson',
    confirmCount: 45,
    disputeCount: 2,
    evidenceCount: 8,
    images: [],
    createdAt: '1 day ago',
    verificationLevel: 'community' as const,
    userRole: 'user' as const,
  },
];

// Mock discussions data
const MOCK_DISCUSSIONS = [
  {
    id: 'disc1',
    authorName: 'Sarah Wilson',
    authorAvatar: '',
    content: 'Has anyone noticed the new traffic lights at 5th Avenue? They seem to be timed really well!',
    createdAt: '10 minutes ago',
    upvotes: 15,
    replyCount: 8,
    isPinned: false,
  },
  {
    id: 'disc2',
    authorName: 'Community Admin',
    authorAvatar: '',
    content: 'Reminder: Town hall meeting this Saturday at 3 PM. Topics include road repairs and new park development.',
    createdAt: '1 hour ago',
    upvotes: 42,
    replyCount: 8,
    isPinned: true,
  },
  {
    id: 'disc3',
    authorName: 'Mike Chen',
    authorAvatar: '',
    content: 'The community garden project is looking for volunteers this weekend. Great way to meet neighbors!',
    createdAt: '3 hours ago',
    upvotes: 28,
    replyCount: 12,
    isPinned: false,
  },
];

// Mock updates/news data
const MOCK_UPDATES = [
  {
    id: 'update1',
    type: 'official' as const,
    title: 'New Recycling Program Starts Next Month',
    content: 'The city will launch a new recycling program starting next month. All residents will receive new bins.',
    author: 'City Council',
    timestamp: '2 hours ago',
    image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800',
  },
  {
    id: 'update2',
    type: 'community' as const,
    title: 'Local Business Spotlight: Green Cafe',
    content: 'Check out the new eco-friendly cafe that just opened on Main Street. They use 100% renewable energy!',
    author: 'Community Board',
    timestamp: '5 hours ago',
    image: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800',
  },
  {
    id: 'update3',
    type: 'event' as const,
    title: 'Summer Festival This Weekend',
    content: 'Join us for the annual summer festival with live music, food trucks, and activities for kids.',
    author: 'Events Team',
    timestamp: '1 day ago',
    image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800',
  },
];

const MOCK_MARKETPLACE = [
  {
    id: 'ml1',
    title: 'Used Laptop - Dell XPS 13',
    description: 'Excellent condition, 2 years old, 16GB RAM, 512GB SSD',
    category: 'Electronics',
    listingType: 'product_used',
    pricingType: 'auction',
    currentBid: 550,
    startingPrice: 500,
    bidCount: 3,
    condition: 'good',
    sellerName: 'John Doe',
    sellerRating: 4.8,
    sellerVerification: 'voter_verified',
    groupName: 'Downtown SURVA',
    location: 'Downtown',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800',
    endsIn: '2 days',
    verified: true,
  },
  {
    id: 'ml2',
    title: 'Plumbing Services',
    description: 'Professional plumbing repairs and installations. 10+ years experience.',
    category: 'Services',
    listingType: 'service',
    pricingType: 'negotiable',
    hourlyRate: 50,
    sellerName: 'Mike Johnson',
    sellerRating: 4.9,
    sellerVerification: 'council_member',
    groupName: 'Downtown SURVA',
    location: 'Downtown',
    image: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=800',
    bookingEnabled: true,
    verified: true,
  },
  {
    id: 'ml3',
    title: 'Sofa Set - Like New',
    description: '3-seater sofa with 2 armchairs, barely used, moving sale',
    category: 'Furniture',
    listingType: 'product_used',
    pricingType: 'fixed_price',
    fixedPrice: 300,
    condition: 'like_new',
    sellerName: 'Sarah Williams',
    sellerRating: 4.7,
    sellerVerification: 'voter_verified',
    groupName: 'Downtown SURVA',
    location: 'Downtown',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800',
    verified: true,
  },
  {
    id: 'ml4',
    title: 'Mountain Bike - Trek X-Caliber',
    description: 'Excellent condition mountain bike, perfect for trails',
    category: 'Sports',
    listingType: 'product_used',
    pricingType: 'auction',
    currentBid: 420,
    startingPrice: 350,
    bidCount: 7,
    condition: 'good',
    sellerName: 'Alex Brown',
    sellerRating: 4.6,
    sellerVerification: 'voter_verified',
    groupName: 'Downtown SURVA',
    location: 'Downtown',
    image: 'https://images.unsplash.com/photo-1576435728678-68d0fbf94e91?w=800',
    endsIn: '5 hours',
    verified: true,
  },
];

export default function Home() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('issues');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPostModal, setShowPostModal] = useState(false);
  const [createIssueError, setCreateIssueError] = useState('');
  const [createPostError, setCreatePostError] = useState('');

  const tabs = [
    { id: 'issues', label: '🚨 Issues', icon: '🚨' },
    { id: 'discussions', label: '💬 Discussions', icon: '💬' },
    { id: 'updates', label: '📢 Updates', icon: '📢' },
    { id: 'marketplace', label: '🛒 Marketplace', icon: '🛒' },
  ];

  const handleCreateIssue = async (data: any) => {
    setCreateIssueError('');
    try {
      const res = await apiFetch<{ success: boolean; issue?: { id: string }; error?: string }>(
        `/groups/${encodeURIComponent(data.groupId)}/issues`,
        {
          method: 'POST',
          auth: true,
          body: {
            title: data.title,
            description: data.description,
            category: data.category,
            priority: data.priority,
            latitude: data.location?.coords?.latitude,
            longitude: data.location?.coords?.longitude,
            isAnonymous: false,
          },
        },
      );

      if (!res.success || !res.issue?.id) {
        setCreateIssueError(res.error || 'Failed to create issue');
        return;
      }

      setShowCreateModal(false);
      router.push(`/issue/${encodeURIComponent(res.issue.id)}`);
    } catch (e: any) {
      if (e instanceof ApiError) {
        setCreateIssueError(e.message);
      } else {
        setCreateIssueError('Failed to create issue');
      }
    }
  };

  const handleCreatePost = async (data: any) => {
    setCreatePostError('');
    try {
      const res = await apiFetch<{ success: boolean; post?: { id: string }; error?: string }>(
        `/groups/${encodeURIComponent(data.groupId)}/posts`,
        {
          method: 'POST',
          auth: true,
          body: {
            content: data.content,
            postType: data.type,
          },
        },
      );

      if (!res.success) {
        setCreatePostError(res.error || 'Failed to create post');
        return;
      }

      setShowPostModal(false);
    } catch (e: any) {
      if (e instanceof ApiError) {
        setCreatePostError(e.message);
      } else {
        setCreatePostError('Failed to create post');
      }
    }
  };

  return (
    <main className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Community Feed</h1>
        <p className={styles.subtitle}>Stay connected with your neighborhood</p>
      </div>

      <Tabs
        tabs={tabs}
        defaultTab={activeTab}
        onChange={setActiveTab}
        variant="pills"
        fullWidth
      />

      {activeTab === 'issues' && <FilterBar />}

      <div className={styles.feed}>
        {/* Issues Tab */}
        {activeTab === 'issues' && (
          <>
            {MOCK_ISSUES.map((issue) => (
              <IssueCard
                key={issue.id}
                {...issue}
                onClick={() => console.log('View issue:', issue.id)}
                onConfirm={() => console.log('Confirm:', issue.id)}
                onDispute={() => console.log('Dispute:', issue.id)}
                onAddEvidence={() => console.log('Add evidence:', issue.id)}
              />
            ))}
          </>
        )}

        {/* Discussions Tab - Live Community Board */}
        {activeTab === 'discussions' && (
          <>
            <Card className={styles.discussionHeader}>
              <div className={styles.discussionHeaderContent}>
                <h3 className={styles.discussionHeaderTitle}>💬 Community Board</h3>
                <p className={styles.discussionIntro}>
                  Share updates, ask questions, and connect with neighbors. Keep it concise and respectful.
                </p>
                <div className={styles.discussionRules}>
                  <span className={styles.rule}>✓ Max 280 characters</span>
                  <span className={styles.rule}>✓ Stay on topic</span>
                  <span className={styles.rule}>✓ Be respectful</span>
                </div>
              </div>
            </Card>

            {/* Create Post Button */}
            <Card className={styles.createPostCard}>
              <button className={styles.createPostButton} onClick={() => setShowPostModal(true)}>
                <Avatar name="You" size="md" />
                <span className={styles.createPostText}>
                  What's happening in your neighborhood?
                </span>
                <div className={styles.createPostIcons}>
                  <span>💬</span>
                  <span>❓</span>
                  <span>📢</span>
                </div>
              </button>
            </Card>

            {/* Live Discussion Feed */}
            <div className={styles.discussionFeed}>
              {MOCK_DISCUSSIONS.map((discussion) => (
                <Card key={discussion.id} className={styles.discussionItem}>
                  <div className={styles.discussionContent}>
                    <div className={styles.discussionHeader}>
                      <Avatar name={discussion.authorName} size="sm" />
                      <div className={styles.discussionMeta}>
                        <span className={styles.authorName}>{discussion.authorName}</span>
                        <span className={styles.timestamp}>{discussion.createdAt}</span>
                      </div>
                      {discussion.isPinned && (
                        <span className={styles.pinnedBadge}>📌 Pinned</span>
                      )}
                    </div>
                    <p className={styles.discussionText}>{discussion.content}</p>
                    <div className={styles.discussionActions}>
                      <button className={styles.actionBtn}>
                        <span className={styles.actionIcon}>👍</span>
                        <span>{discussion.upvotes}</span>
                      </button>
                      <button className={styles.actionBtn}>
                        <span className={styles.actionIcon}>💬</span>
                        <span>{discussion.replyCount} replies</span>
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}

        {/* Updates Tab */}
        {activeTab === 'updates' && (
          <>
            <Card className={styles.updatesHeader}>
              <p className={styles.updatesIntro}>
                📢 Official updates and community news from your area
              </p>
            </Card>
            {MOCK_UPDATES.map((update) => (
              <Card key={update.id} hoverable className={styles.updateCard}>
                {update.image && (
                  <div className={styles.updateImage}>
                    <img src={update.image} alt={update.title} />
                  </div>
                )}
                <div className={styles.updateBadge}>
                  {update.type === 'official' && '🏛️ Official'}
                  {update.type === 'community' && '🤝 Community'}
                  {update.type === 'event' && '📅 Event'}
                </div>
                <h3 className={styles.updateTitle}>{update.title}</h3>
                <p className={styles.updateContent}>{update.content}</p>
                <div className={styles.updateMeta}>
                  <span className={styles.updateAuthor}>{update.author}</span>
                  <span className={styles.updateTime}>{update.timestamp}</span>
                </div>
              </Card>
            ))}
          </>
        )}

        {/* Marketplace Tab */}
        {activeTab === 'marketplace' && (
          <>
            <Card className={styles.marketplaceHeader}>
              <div className={styles.marketplaceHeaderContent}>
                <h3 className={styles.marketplaceHeaderTitle}>🛒 Community Marketplace</h3>
                <p className={styles.marketplaceIntro}>
                  Buy and sell with verified community members. All listings are approved by your local SURVA group.
                </p>
                <div className={styles.marketplaceStats}>
                  <span className={styles.stat}>✓ Community Verified</span>
                  <span className={styles.stat}>🔐 Secure Payments</span>
                  <span className={styles.stat}>40% Less Fraud</span>
                </div>
                <div className={styles.marketplaceInfo}>
                  💡 Want to sell something? Create a listing in your SURVA group and get it approved!
                </div>
              </div>
            </Card>

            {/* Marketplace Listings */}
            <div className={styles.marketplaceGrid}>
              {MOCK_MARKETPLACE.map((listing) => (
                <Card key={listing.id} className={styles.marketplaceCard}>
                  <div className={styles.marketplaceImage}>
                    <img src={listing.image} alt={listing.title} />
                    {listing.verified && (
                      <div className={styles.verifiedBadge}>
                        ✓ Verified by {listing.groupName}
                      </div>
                    )}
                    {listing.pricingType === 'auction' && listing.endsIn && (
                      <div className={styles.auctionBadge}>
                        ⏰ Ends in {listing.endsIn}
                      </div>
                    )}
                  </div>
                  
                  <div className={styles.marketplaceContent}>
                    <div className={styles.marketplaceCategory}>{listing.category}</div>
                    <h3 className={styles.marketplaceTitle}>{listing.title}</h3>
                    <p className={styles.marketplaceDescription}>{listing.description}</p>
                    
                    <div className={styles.marketplaceSeller}>
                      <Avatar name={listing.sellerName} size="sm" />
                      <div className={styles.sellerInfo}>
                        <span className={styles.sellerName}>{listing.sellerName}</span>
                        <span className={styles.sellerRating}>
                          ⭐ {listing.sellerRating} ({listing.sellerVerification === 'voter_verified' ? '✓ Voter' : listing.sellerVerification === 'council_member' ? '🛡️ Council' : '🏛️ Authority'})
                        </span>
                      </div>
                    </div>

                    <div className={styles.marketplaceFooter}>
                      <div className={styles.marketplacePrice}>
                        {listing.pricingType === 'auction' && (
                          <>
                            <span className={styles.priceLabel}>Current Bid:</span>
                            <span className={styles.priceAmount}>${listing.currentBid}</span>
                            <span className={styles.bidCount}>{listing.bidCount} bids</span>
                          </>
                        )}
                        {listing.pricingType === 'fixed_price' && (
                          <>
                            <span className={styles.priceLabel}>Price:</span>
                            <span className={styles.priceAmount}>${listing.fixedPrice}</span>
                          </>
                        )}
                        {listing.pricingType === 'negotiable' && (
                          <>
                            <span className={styles.priceLabel}>From:</span>
                            <span className={styles.priceAmount}>${listing.hourlyRate}/hr</span>
                          </>
                        )}
                      </div>
                      <div className={styles.marketplaceActions}>
                        {listing.pricingType === 'auction' && (
                          <Button size="sm">Place Bid</Button>
                        )}
                        {listing.pricingType === 'fixed_price' && (
                          <Button size="sm">Buy Now</Button>
                        )}
                        {listing.pricingType === 'negotiable' && listing.bookingEnabled && (
                          <Button size="sm">Book Service</Button>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>

      <CreateIssueModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateIssue}
      />

      {createIssueError && (
        <div style={{ marginTop: 12 }}>
          {createIssueError}
        </div>
      )}

      <CreatePostModal
        isOpen={showPostModal}
        onClose={() => setShowPostModal(false)}
        onSubmit={handleCreatePost}
      />

      {createPostError && (
        <div style={{ marginTop: 12 }}>
          {createPostError}
        </div>
      )}
    </main>
  );
}
