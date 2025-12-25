'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Alert, Button, Card, Input, Textarea } from '@/components/ui';
import { apiFetch, ApiError } from '@/lib/apiClient';

export default function BookListingPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [listing, setListing] = useState<any>(null);

  const [startAt, setStartAt] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [details, setDetails] = useState('');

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

  const submit = async () => {
    setSubmitting(true);
    setError('');
    try {
      if (!startAt) {
        setError('Select a start time');
        setSubmitting(false);
        return;
      }
      if (!listing?.profileId) {
        setError('Missing seller information');
        setSubmitting(false);
        return;
      }

      const initialMessage = [
        'Booking request:',
        '',
        `Listing: ${listing.title} (#${listing.id})`,
        `Requested start: ${startAt}`,
        `Duration: ${durationMinutes} minutes`,
        details.trim() ? `Details: ${details.trim()}` : null,
      ]
        .filter(Boolean)
        .join('\n');

      const threadRes = await apiFetch<any>('/inmail/threads/create', {
        method: 'POST',
        auth: true,
        body: {
          participantIds: [listing.profileId],
          subject: `Booking request: ${listing.title}`,
          listingId: listing.id,
          initialMessage,
        },
      });

      const threadId = threadRes?.thread?.id;
      if (threadId) {
        const qs = new URLSearchParams({ threadId: String(threadId) });
        qs.set('listingId', String(listing.id));
        if (startAt) qs.set('startAt', startAt);
        router.push(`/inmail?${qs.toString()}`);
      }
      else router.push('/inmail');
    } catch (e: any) {
      if (e instanceof ApiError) setError(e.message);
      else setError(e?.message || 'Booking request failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '24px 16px' }}>
      <Button variant="ghost" onClick={() => router.back()}>
        Back
      </Button>

      <h1 style={{ fontSize: 26, fontWeight: 800, marginTop: 12 }}>Request booking</h1>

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
                label="Start"
                type="datetime-local"
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
                fullWidth
                required
              />

              <Input
                label="Duration (minutes)"
                type="number"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                fullWidth
              />

              <Textarea
                label="Details (optional)"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={4}
                fullWidth
              />

              <Button onClick={submit} loading={submitting}>
                Send booking request to seller
              </Button>

              <div style={{ color: '#6b7280', fontSize: 13 }}>
                Booking requests are handled via InMail; seller will confirm availability and price.
              </div>
            </div>
          </Card>
        </div>
      ) : null}
    </main>
  );
}
