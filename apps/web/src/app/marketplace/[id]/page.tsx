'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Alert, Avatar, Badge, Button, Card, Skeleton } from '@/components/ui';
import { apiFetch, ApiError } from '@/lib/apiClient';
import { useCartStore } from '@/stores/cartStore';

function toNumber(v: any): number | undefined {
  if (v === null || v === undefined) return undefined;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export default function MarketplaceListingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const addItem = useCartStore((s) => s.addItem);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [listing, setListing] = useState<any>(null);
  const [seller, setSeller] = useState<any>(null);
  const [sellerLoading, setSellerLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    apiFetch<any>(`/marketplace/listings/${id}`, { auth: true })
      .then((res) => {
        if (cancelled) return;
        if (res?.success) setListing(res.listing);
        else setError(res?.error || 'Listing not found');
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'Failed to load listing');
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    const sellerId = listing?.profileId;
    if (!sellerId) {
      setSeller(null);
      return;
    }

    setSellerLoading(true);
    apiFetch<any>(`/profile/${sellerId}`, { auth: true })
      .then((res) => {
        if (cancelled) return;
        if (res?.success) setSeller(res.profile);
        else setSeller(null);
      })
      .catch(() => {
        if (cancelled) return;
        setSeller(null);
      })
      .finally(() => {
        if (cancelled) return;
        setSellerLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [listing?.profileId]);

  const price = useMemo(() => toNumber(listing?.price), [listing]);
  const currency = listing?.currency || 'USD';
  const pricingType = listing?.pricingType;
  const canBuyNow = pricingType === 'fixed' && price != null;
  const canBid = pricingType === 'auction';
  const canBook = ['service', 'rental', 'event'].includes(String(listing?.listingType || ''));

  const handleAddToCart = () => {
    try {
      addItem({
        listingId: listing.id,
        title: listing.title,
        price: price,
        currency,
        sellerProfileId: listing.profileId,
        imageUrl: Array.isArray(listing.images) ? listing.images[0] : undefined,
        pricingType,
        listingType: listing.listingType,
      });
      router.push('/cart');
    } catch (e: any) {
      setError(e?.message || 'Failed to add to cart');
    }
  };

  return (
    <main style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
        <Button variant="ghost" onClick={() => router.back()}>
          Back
        </Button>
        <Button variant="secondary" onClick={() => router.push('/cart')}>
          Cart
        </Button>
      </div>

      {error && (
        <div style={{ marginTop: 12 }}>
          <Alert variant="danger">{error}</Alert>
        </div>
      )}

      {loading ? (
        <div style={{ marginTop: 16 }}>
          <Card>
            <div style={{ padding: 16 }}>
              <Skeleton height="14rem" />
              <div style={{ marginTop: 12 }}>
                <Skeleton height="1.5rem" />
              </div>
            </div>
          </Card>
        </div>
      ) : listing ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: 16, marginTop: 16 }}>
          <Card>
            <div style={{ padding: 16 }}>
              <div style={{ width: '100%', height: 320, background: '#f3f4f6', borderRadius: 12, overflow: 'hidden' }}>
                {Array.isArray(listing.images) && listing.images[0] ? (
                  <img src={listing.images[0]} alt={listing.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280' }}>
                    No image
                  </div>
                )}
              </div>

              <div style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Badge>{listing.listingType}</Badge>
                <Badge>{listing.category}</Badge>
                <Badge>{listing.pricingType}</Badge>
              </div>

              <h1 style={{ fontSize: 28, fontWeight: 800, marginTop: 12 }}>{listing.title}</h1>
              <p style={{ color: '#6b7280', marginTop: 8, whiteSpace: 'pre-wrap' }}>{listing.description}</p>
            </div>
          </Card>

          <Card>
            <div style={{ padding: 16, display: 'grid', gap: 12 }}>
              <div style={{ fontSize: 22, fontWeight: 800 }}>
                {pricingType === 'auction' ? (
                  <>Starting bid: {currency} {(toNumber(listing.startingBid) || 0).toLocaleString()}</>
                ) : (
                  <>
                    {currency} {(price || 0).toLocaleString()}
                  </>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {sellerLoading ? (
                  <div style={{ color: '#6b7280' }}>Loading seller…</div>
                ) : seller ? (
                  <>
                    <Avatar name={seller.displayName || seller.address || seller.id} size="md" src={seller.avatarUrl || undefined} />
                    <div style={{ display: 'grid' }}>
                      <div style={{ fontWeight: 700 }}>
                        {seller.displayName || 'Unnamed seller'}
                      </div>
                      <div style={{ color: '#6b7280', fontSize: 13 }}>
                        Verification: {String(seller.verificationLevel || 'unverified')}
                        {' • '}
                        Rep: {typeof seller.reputationScore === 'number' ? seller.reputationScore : 0}
                        {' • '}
                        Trust: {seller.trustScore != null ? Number(seller.trustScore).toFixed(2) : '0.00'}
                      </div>
                    </div>
                  </>
                ) : (
                  <div style={{ color: '#6b7280' }}>Seller: {listing.profileId}</div>
                )}
              </div>

              <div style={{ display: 'grid', gap: 8 }}>
                {canBuyNow && (
                  <Button onClick={() => router.push(`/marketplace/${listing.id}/buy`)}>Buy now</Button>
                )}
                {canBid && (
                  <Button variant="secondary" onClick={() => router.push(`/marketplace/${listing.id}/bid`)}>Place bid</Button>
                )}
                {canBook && (
                  <Button variant="secondary" onClick={() => router.push(`/marketplace/${listing.id}/book`)}>Request booking</Button>
                )}

                {canBuyNow && (
                  <Button variant="ghost" onClick={handleAddToCart}>Add to cart</Button>
                )}

                <Button
                  variant="ghost"
                  onClick={() => router.push(`/inmail/compose?listingId=${encodeURIComponent(listing.id)}`)}
                >
                  Message seller
                </Button>
              </div>

              {!canBuyNow && !canBid && !canBook && (
                <Alert variant="info">
                  This listing doesn’t support direct buy/bid/book actions yet.
                </Alert>
              )}
            </div>
          </Card>
        </div>
      ) : null}
    </main>
  );
}
