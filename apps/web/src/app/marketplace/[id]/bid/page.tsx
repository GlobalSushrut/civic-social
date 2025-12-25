'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Alert, Button, Card, Input, Textarea } from '@/components/ui';
import { apiFetch, ApiError } from '@/lib/apiClient';

function toNumber(v: any): number | undefined {
  if (v === null || v === undefined) return undefined;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export default function BidListingPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [listing, setListing] = useState<any>(null);

  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');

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

  const minBid = useMemo(() => toNumber(listing?.startingBid) || 0, [listing]);
  const currency = listing?.currency || 'USD';

  const submit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const bidAmount = Number(amount);
      if (!Number.isFinite(bidAmount) || bidAmount <= 0) {
        setError('Enter a valid bid amount');
        setSubmitting(false);
        return;
      }
      if (minBid && bidAmount < minBid) {
        setError(`Bid must be at least ${currency} ${minBid}`);
        setSubmitting(false);
        return;
      }
      if (!listing?.profileId) {
        setError('Missing seller information');
        setSubmitting(false);
        return;
      }

      const bidRes = await apiFetch<any>(`/marketplace/listings/${listing.id}/bid`, {
        method: 'POST',
        auth: true,
        body: {
          amount: bidAmount,
          message: message || undefined,
        },
      });

      const initialMessage = [
        'New bid:',
        '',
        `Listing: ${listing.title} (#${listing.id})`,
        `Bid: ${currency} ${bidAmount}`,
        message.trim() ? `Message: ${message.trim()}` : null,
        bidRes?.bid?.id ? `Bid ID: ${bidRes.bid.id}` : null,
      ]
        .filter(Boolean)
        .join('\n');

      const threadRes = await apiFetch<any>('/inmail/threads/create', {
        method: 'POST',
        auth: true,
        body: {
          participantIds: [listing.profileId],
          subject: `Bid: ${listing.title}`,
          listingId: listing.id,
          initialMessage,
        },
      });

      const threadId = threadRes?.thread?.id;
      const bidId = bidRes?.bid?.id ? String(bidRes.bid.id) : '';
      if (threadId) {
        const qs = new URLSearchParams({ threadId: String(threadId) });
        if (bidId) qs.set('bidId', bidId);
        router.push(`/inmail?${qs.toString()}`);
      }
      else router.push('/inmail');
    } catch (e: any) {
      if (e instanceof ApiError) setError(e.message);
      else setError(e?.message || 'Bid failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '24px 16px' }}>
      <Button variant="ghost" onClick={() => router.back()}>
        Back
      </Button>

      <h1 style={{ fontSize: 26, fontWeight: 800, marginTop: 12 }}>Place bid</h1>

      {error && (
        <div style={{ marginTop: 12 }}>
          <Alert variant="danger">{error}</Alert>
        </div>
      )}

      {loading ? (
        <div style={{ marginTop: 16 }}>
          <Card>
            <div style={{ padding: 16 }}>Loading…</div>
          </Card>
        </div>
      ) : listing ? (
        <div style={{ marginTop: 16 }}>
          <Card>
            <div style={{ padding: 16, display: 'grid', gap: 12 }}>
              <div style={{ fontWeight: 700 }}>{listing.title}</div>
              <div style={{ color: '#6b7280' }}>
                Starting bid: {currency} {minBid.toLocaleString()}
              </div>

              <Input
                label="Bid amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                fullWidth
                required
              />

              <Textarea
                label="Message (optional)"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                fullWidth
              />

              <Button onClick={submit} loading={submitting}>
                Place bid & notify seller
              </Button>

              <div style={{ color: '#6b7280', fontSize: 13 }}>
                This records a bid (server-side stub) and sends bid details to the seller via InMail.
              </div>
            </div>
          </Card>
        </div>
      ) : null}
    </main>
  );
}
