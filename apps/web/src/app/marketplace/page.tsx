'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Button, Input, Badge, Grid, EmptyState, Skeleton } from '@/components/ui';
import { apiFetch } from '@/lib/apiClient';
import styles from './marketplace.module.css';

interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  images: string[];
  category: string;
  listingType: string;
  seller: {
    id: string;
    name: string;
    rating: number;
  };
  createdAt: string;
}

export default function MarketplacePage() {
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    fetchListings();
  }, [category]);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== 'all') params.append('category', category);
      if (searchQuery) params.append('q', searchQuery);

      const data = await apiFetch<any>(`/marketplace/search`, {
        query: Object.fromEntries(params.entries()),
      });
      
      if (data.success) {
        setListings(data.listings);
      }
    } catch (error) {
      console.error('Failed to fetch listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { value: 'all', label: 'All' },
    { value: 'product', label: 'Products' },
    { value: 'service', label: 'Services' },
    { value: 'rental', label: 'Rentals' },
    { value: 'job', label: 'Jobs' },
    { value: 'event', label: 'Events' },
  ];

  return (
    <main className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title}>Marketplace</h1>
          <p className={styles.subtitle}>Buy, sell, and trade in your community</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="secondary" onClick={() => router.push('/cart')}>
            Cart
          </Button>
          <Button onClick={() => router.push('/marketplace/create')}>
            Create Listing
          </Button>
        </div>
      </div>

      <div className={styles.filters}>
        <div className={styles.searchBar}>
          <Input
            placeholder="Search listings..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && fetchListings()}
          />
          <Button onClick={fetchListings}>Search</Button>
        </div>

        <div className={styles.categories}>
          {categories.map((cat) => (
            <button
              key={cat.value}
              className={`${styles.categoryBtn} ${category === cat.value ? styles.active : ''}`}
              onClick={() => setCategory(cat.value)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Grid columns={3}>
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <Skeleton height="12rem" />
              <div style={{ marginTop: '1rem' }}>
                <Skeleton height="1.5rem" />
              </div>
              <div style={{ marginTop: '0.5rem' }}>
                <Skeleton height="1rem" />
              </div>
            </Card>
          ))}
        </Grid>
      ) : listings.length > 0 ? (
        <div className={styles.grid}>
          <Grid columns={3}>
            {listings.map((listing) => (
              <Card
                key={listing.id}
                className={styles.listingCard}
                onClick={() => router.push(`/marketplace/${listing.id}`)}
              >
                <div className={styles.imageContainer}>
                  {listing.images[0] ? (
                    <img src={listing.images[0]} alt={listing.title} className={styles.image} />
                  ) : (
                    <div className={styles.noImage}>No Image</div>
                  )}
                  <Badge className={styles.typeBadge}>{listing.listingType}</Badge>
                </div>

                <div className={styles.content}>
                  <h3 className={styles.listingTitle}>{listing.title}</h3>
                  <p className={styles.description}>{listing.description}</p>

                  <div className={styles.footer}>
                    <div className={styles.price}>
                      {listing.currency} {listing.price.toLocaleString()}
                    </div>
                    <div className={styles.seller}>
                      <span>{listing.seller.name}</span>
                      <span className={styles.rating}>★ {listing.seller.rating}</span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </Grid>
        </div>
      ) : (
        <EmptyState
          title="No listings found"
          description="Try adjusting your search or filters"
          action={{
            label: 'Create Listing',
            onClick: () => router.push('/marketplace/create'),
          }}
        />
      )}
    </main>
  );
}
