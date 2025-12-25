'use client';

import React, { useState, useEffect } from 'react';
import { InfiniteScroll } from './InfiniteScroll';
import { PostSkeletonList } from './PostSkeleton';
import styles from './NearbyPosts.module.css';

interface Post {
  id: string;
  title: string;
  content: string;
  author: string;
  location: string;
  distance: number;
  timestamp: Date;
}

export const NearbyPosts: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState('');

  // Get user location
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
          loadInitialPosts(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          setLocationError('Unable to get your location. Showing general posts.');
          loadInitialPosts();
        }
      );
    } else {
      setLocationError('Location not supported. Showing general posts.');
      loadInitialPosts();
    }
  }, []);

  const loadInitialPosts = async (lat?: number, lng?: number) => {
    setLoading(true);
    try {
      // TODO: Replace with actual API call
      const response = await fetch(
        `/api/posts/nearby?lat=${lat || 0}&lng=${lng || 0}&page=1&limit=10`
      );
      const data = await response.json();
      setPosts(data.posts || []);
      setHasMore(data.hasMore);
    } catch (error) {
      console.error('Error loading posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = async () => {
    if (!userLocation) return;

    const nextPage = page + 1;
    try {
      const response = await fetch(
        `/api/posts/nearby?lat=${userLocation.lat}&lng=${userLocation.lng}&page=${nextPage}&limit=10`
      );
      const data = await response.json();
      setPosts((prev) => [...prev, ...(data.posts || [])]);
      setHasMore(data.hasMore);
      setPage(nextPage);
    } catch (error) {
      console.error('Error loading more posts:', error);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <h2>📍 Nearby Posts</h2>
          <div className={styles.locationBadge}>
            <div className={styles.locationPulse} />
            Getting location...
          </div>
        </div>
        <PostSkeletonList count={3} />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>📍 Nearby Posts</h2>
        {userLocation && (
          <div className={styles.locationBadge}>
            <div className={styles.locationPulse} />
            Location enabled
          </div>
        )}
        {locationError && (
          <div className={styles.locationError}>{locationError}</div>
        )}
      </div>

      <InfiniteScroll onLoadMore={loadMore} hasMore={hasMore}>
        {posts.length === 0 ? (
          <div className={styles.empty}>
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
              <circle cx="32" cy="32" r="30" stroke="#e5e7eb" strokeWidth="2" />
              <path
                d="M32 20v24M20 32h24"
                stroke="#9ca3af"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <h3>No nearby posts yet</h3>
            <p>Be the first to post in your area!</p>
          </div>
        ) : (
          posts.map((post) => (
            <div key={post.id} className={styles.post}>
              <div className={styles.postHeader}>
                <div className={styles.avatar}>{post.author[0]}</div>
                <div className={styles.postInfo}>
                  <div className={styles.author}>{post.author}</div>
                  <div className={styles.postMeta}>
                    <span className={styles.location}>
                      📍 {post.location}
                    </span>
                    <span className={styles.distance}>
                      {post.distance < 1
                        ? `${Math.round(post.distance * 1000)}m away`
                        : `${post.distance.toFixed(1)}km away`}
                    </span>
                  </div>
                </div>
              </div>
              <div className={styles.postContent}>
                <h3>{post.title}</h3>
                <p>{post.content}</p>
              </div>
              <div className={styles.postFooter}>
                <button className={styles.action}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  Like
                </button>
                <button className={styles.action}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  Comment
                </button>
                <button className={styles.action}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                  </svg>
                  Share
                </button>
              </div>
            </div>
          ))
        )}
      </InfiniteScroll>
    </div>
  );
};
