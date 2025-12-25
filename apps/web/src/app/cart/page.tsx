'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Button, Card, Input } from '@/components/ui';
import { apiFetch, ApiError } from '@/lib/apiClient';
import { useCartStore } from '@/stores/cartStore';

function toNumber(v: any): number | undefined {
  if (v === null || v === undefined) return undefined;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : undefined;
}

export default function CartPage() {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const clear = useCartStore((s) => s.clear);

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const total = useMemo(() => {
    return items.reduce((sum, it) => sum + (toNumber(it.price) || 0) * it.quantity, 0);
  }, [items]);

  const currency = useMemo(() => {
    const c = items.find((i) => i.currency)?.currency;
    return c || 'USD';
  }, [items]);

  const checkout = async () => {
    setLoading(true);
    setError('');
    try {
      if (items.length === 0) {
        setError('Your cart is empty');
        setLoading(false);
        return;
      }
      if (!deliveryAddress.trim()) {
        setError('Delivery address is required');
        setLoading(false);
        return;
      }

      const bySeller = new Map<string, typeof items>();
      for (const it of items) {
        if (!it.sellerProfileId) {
          throw new Error('Missing seller info for one or more items');
        }
        const list = bySeller.get(it.sellerProfileId) || [];
        list.push(it);
        bySeller.set(it.sellerProfileId, list);
      }

      const txByListingId = new Map<string, string>();

      for (const it of items) {
        const txRes = await apiFetch<any>('/marketplace/buy', {
          method: 'POST',
          auth: true,
          body: {
            listingId: it.listingId,
            deliveryAddress: {
              address: deliveryAddress,
            },
          },
        });

        if (txRes?.transaction?.id) {
          txByListingId.set(it.listingId, String(txRes.transaction.id));
        }
      }

      let lastThreadId: string | null = null;
      for (const [sellerId, sellerItems] of bySeller.entries()) {
        const initialMessage = [
          'New order from cart:',
          '',
          ...sellerItems.map((it) => {
            const txId = txByListingId.get(it.listingId);
            return `- ${it.title} x${it.quantity} (${it.currency || currency} ${toNumber(it.price) || 0})${txId ? ` [tx: ${txId}]` : ''}`;
          }),
          '',
          `Delivery address: ${deliveryAddress}`,
          notes.trim() ? `Notes: ${notes.trim()}` : null,
        ]
          .filter(Boolean)
          .join('\n');

        const threadRes = await apiFetch<any>('/inmail/threads/create', {
          method: 'POST',
          auth: true,
          body: {
            participantIds: [sellerId],
            subject: 'Marketplace Order (Cart)',
            initialMessage,
          },
        });

        lastThreadId = threadRes?.thread?.id || lastThreadId;
      }

      clear();
      if (lastThreadId) {
        router.push(`/inmail?threadId=${encodeURIComponent(lastThreadId)}`);
      } else {
        router.push('/inmail');
      }
    } catch (e: any) {
      if (e instanceof ApiError) setError(e.message);
      else setError(e?.message || 'Checkout failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: '24px 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, margin: 0 }}>Cart</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button variant="ghost" onClick={() => router.push('/marketplace')}>Continue shopping</Button>
          <Button variant="danger" onClick={clear} disabled={items.length === 0}>Clear</Button>
        </div>
      </div>

      {error && (
        <div style={{ marginTop: 12 }}>
          <Alert variant="danger">{error}</Alert>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12, marginTop: 16 }}>
        {items.map((it) => (
          <Card key={it.listingId}>
            <div style={{ padding: 16, display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700 }}>{it.title}</div>
                <div style={{ color: '#6b7280', marginTop: 4 }}>
                  {it.currency || currency} {(toNumber(it.price) || 0).toLocaleString()} • {it.pricingType || 'fixed'}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Input
                  type="number"
                  value={String(it.quantity)}
                  onChange={(e) => setQuantity(it.listingId, Number(e.target.value))}
                  style={{ width: 100 } as any}
                />
                <Button variant="ghost" onClick={() => router.push(`/marketplace/${it.listingId}`)}>
                  View
                </Button>
                <Button variant="danger" onClick={() => removeItem(it.listingId)}>
                  Remove
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div style={{ marginTop: 16 }}>
        <Card>
          <div style={{ padding: 16, display: 'grid', gap: 12 }}>
            <Input
              label="Delivery address"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Full address"
              required
              fullWidth
            />
            <Input
              label="Notes (optional)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any instructions for seller"
              fullWidth
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: 18, fontWeight: 800 }}>
                Total: {currency} {total.toLocaleString()}
              </div>
              <Button onClick={checkout} loading={loading} disabled={items.length === 0}>
                Checkout
              </Button>
            </div>

            <div style={{ color: '#6b7280', fontSize: 13 }}>
              Checkout creates transactions and sends seller(s) an InMail with your order details.
            </div>
          </div>
        </Card>
      </div>
    </main>
  );
}
