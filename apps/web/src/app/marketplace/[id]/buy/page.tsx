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

export default function BuyListingPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [listing, setListing] = useState<any>(null);

  const [quantity, setQuantity] = useState(1);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');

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

  const unitPrice = useMemo(() => toNumber(listing?.price) || 0, [listing]);
  const currency = listing?.currency || 'USD';
  const total = unitPrice * quantity;

  const submit = async () => {
    setSubmitting(true);
    setError('');
    try {
      if (!deliveryAddress.trim()) {
        setError('Delivery address is required');
        setSubmitting(false);
        return;
      }
      if (!listing?.profileId) {
        setError('Missing seller information');
        setSubmitting(false);
        return;
      }

      const txRes = await apiFetch<any>('/marketplace/buy', {
        method: 'POST',
        auth: true,
        body: {
          listingId: listing.id,
          deliveryAddress: { address: deliveryAddress },
        },
      });

      const initialMessage = [
        'New purchase request:',
        '',
        `Listing: ${listing.title} (#${listing.id})`,
        `Quantity: ${quantity}`,
        `Unit price: ${currency} ${unitPrice}`,
        `Total: ${currency} ${total}`,
        '',
        `Delivery address: ${deliveryAddress}`,
        notes.trim() ? `Notes: ${notes.trim()}` : null,
        txRes?.transaction?.id ? `Transaction: ${txRes.transaction.id}` : null,
      ]
        .filter(Boolean)
        .join('\n');

      const threadRes = await apiFetch<any>('/inmail/threads/create', {
        method: 'POST',
        auth: true,
        body: {
          participantIds: [listing.profileId],
          subject: `Order: ${listing.title}`,
          listingId: listing.id,
          initialMessage,
        },
      });

      const threadId = threadRes?.thread?.id;
      const txId = txRes?.transaction?.id ? String(txRes.transaction.id) : '';
      if (threadId) {
        const qs = new URLSearchParams({ threadId: String(threadId) });
        if (txId) qs.set('transactionId', txId);
        router.push(`/inmail?${qs.toString()}`);
      }
      else router.push('/inmail');
    } catch (e: any) {
      if (e instanceof ApiError) setError(e.message);
      else setError(e?.message || 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '24px 16px' }}>
      <Button variant="ghost" onClick={() => router.back()}>
        Back
      </Button>

      <h1 style={{ fontSize: 26, fontWeight: 800, marginTop: 12 }}>Buy</h1>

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
              <div style={{ color: '#6b7280' }}>{listing.description}</div>

              <Input
                label="Quantity"
                type="number"
                value={String(quantity)}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                fullWidth
              />

              <Input
                label="Delivery address"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                fullWidth
                required
              />

              <Textarea
                label="Notes (optional)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                fullWidth
              />

              <div style={{ fontSize: 18, fontWeight: 800 }}>
                Total: {currency} {total.toLocaleString()}
              </div>

              <Button onClick={submit} loading={submitting}>
                Place order & notify seller
              </Button>

              <div style={{ color: '#6b7280', fontSize: 13 }}>
                This creates a pending transaction and sends order details to the seller in InMail.
              </div>
            </div>
          </Card>
        </div>
      ) : null}
    </main>
  );
}
