'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, Button, Input, Textarea, Select, Alert } from '@/components/ui';
import { ApiError, apiFetch } from '@/lib/apiClient';
import styles from './create.module.css';

type MyGroup = {
  id: string;
  name: string;
  jurisdiction?: string;
};

export default function CreateListingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [myGroups, setMyGroups] = useState<MyGroup[]>([]);
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    listingType: 'product',
    category: '',
    pricingType: 'fixed',
    price: '',
    currency: 'USD',
    startingBid: '',
    auctionEndsAt: '',
    tags: '',
    images: [] as File[],
  });

  useEffect(() => {
    let cancelled = false;
    setGroupsLoading(true);
    apiFetch<{ success: boolean; groups: MyGroup[] }>(
      '/groups/my',
      { auth: true },
    )
      .then((res) => {
        if (cancelled) return;
        const groups = res.groups || [];
        setMyGroups(groups);
        if (groups.length > 0) setSelectedGroupId(groups[0].id);
      })
      .catch(() => {
        if (cancelled) return;
        setMyGroups([]);
      })
      .finally(() => {
        if (cancelled) return;
        setGroupsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const groupOptions = useMemo(() => {
    return myGroups.map((g) => ({
      value: g.id,
      label: g.jurisdiction ? `${g.name} — ${g.jurisdiction}` : g.name,
    }));
  }, [myGroups]);

  const pricingHelp = useMemo(() => {
    if (formData.pricingType === 'auction') return 'Auction: set a starting bid and an end time. Buyers place bids.';
    if (formData.pricingType === 'negotiable') return 'Negotiable: buyers will message you to agree on price or terms.';
    return 'Fixed: buyers can buy immediately at the listed price.';
  }, [formData.pricingType]);

  const requiresFixedPrice = formData.pricingType === 'fixed';
  const requiresAuctionFields = formData.pricingType === 'auction';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!selectedGroupId) {
      setError('Select a group before creating a listing');
      setLoading(false);
      return;
    }

    if (requiresFixedPrice && !formData.price) {
      setError('Price is required for fixed pricing');
      setLoading(false);
      return;
    }

    if (requiresAuctionFields && (!formData.startingBid || !formData.auctionEndsAt)) {
      setError('Starting bid and auction end time are required for auctions');
      setLoading(false);
      return;
    }

    try {
      const body: any = {
        title: formData.title,
        description: formData.description,
        listingType: formData.listingType,
        category: formData.category,
        pricingType: formData.pricingType,
        survaCellId: selectedGroupId,
      };

      if (formData.tags.trim()) {
        body.tags = formData.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean);
      }

      if (formData.currency) {
        body.currency = formData.currency;
      }

      if (formData.pricingType === 'fixed' || (formData.pricingType === 'negotiable' && formData.price)) {
        body.price = parseFloat(formData.price);
      }

      if (formData.pricingType === 'auction') {
        body.startingBid = parseFloat(formData.startingBid);
        body.auctionEndsAt = new Date(formData.auctionEndsAt).toISOString();
      }

      // Images upload is not yet wired to storage; don't send File objects in JSON.
      body.images = [];

      const data = await apiFetch<any>('/marketplace/listings/create', {
        method: 'POST',
        auth: true,
        body,
      });
      
      if (data.success) {
        router.push(`/marketplace/${data.listing.id}`);
      } else {
        setError(data.error || 'Failed to create listing');
      }
    } catch (err: any) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Failed to create listing');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFormData({
        ...formData,
        images: [...formData.images, ...Array.from(e.target.files)],
      });
    }
  };

  return (
    <main className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h1 className={styles.title}>Create Listing</h1>
          <p className={styles.subtitle}>List your item or service</p>
        </div>

        <Card className={styles.card}>
          {error && <Alert variant="danger">{error}</Alert>}

          {myGroups.length === 0 && !groupsLoading && (
            <Alert variant="warning">Join a SURVA group before creating a listing.</Alert>
          )}

          <form onSubmit={handleSubmit} className={styles.form}>
            <Select
              label="Group"
              value={selectedGroupId}
              onChange={(e) => setSelectedGroupId(e.target.value)}
              options={groupOptions}
              required
            />

            <Input
              label="Title"
              placeholder="What are you selling?"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />

            <Textarea
              label="Description"
              placeholder="Describe your item or service..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              required
            />

            <div className={styles.row}>
              <Select
                label="Listing Type"
                value={formData.listingType}
                onChange={(e) => setFormData({ ...formData, listingType: e.target.value })}
                options={[
                  { value: 'product', label: 'Product' },
                  { value: 'service', label: 'Service' },
                  { value: 'rental', label: 'Rental' },
                  { value: 'job', label: 'Job' },
                  { value: 'event', label: 'Event' },
                ]}
              />

              <Input
                label="Category"
                placeholder="e.g., Electronics, Furniture"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                required
              />
            </div>

            <div className={styles.row}>
              <Select
                label="Pricing Type"
                value={formData.pricingType}
                onChange={(e) => setFormData({ ...formData, pricingType: e.target.value })}
                options={[
                  { value: 'fixed', label: 'Fixed Price' },
                  { value: 'auction', label: 'Auction' },
                  { value: 'negotiable', label: 'Negotiable' },
                ]}
              />

              <Input
                label={formData.pricingType === 'auction' ? 'Buy Now Price (optional)' : 'Price'}
                type="number"
                placeholder="0.00"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required={requiresFixedPrice}
              />
            </div>

            <div style={{ marginTop: 4, marginBottom: 4 }}>
              <div style={{ fontSize: 12, opacity: 0.8 }}>{pricingHelp}</div>
            </div>

            {requiresAuctionFields && (
              <div className={styles.row}>
                <Input
                  label="Starting Bid"
                  type="number"
                  placeholder="0.00"
                  value={formData.startingBid}
                  onChange={(e) => setFormData({ ...formData, startingBid: e.target.value })}
                  required
                />

                <Input
                  label="Auction Ends At"
                  type="datetime-local"
                  value={formData.auctionEndsAt}
                  onChange={(e) => setFormData({ ...formData, auctionEndsAt: e.target.value })}
                  required
                />
              </div>
            )}

            <div className={styles.row}>
              <Select
                label="Currency"
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                options={[
                  { value: 'USD', label: 'USD' },
                  { value: 'EUR', label: 'EUR' },
                  { value: 'GBP', label: 'GBP' },
                ]}
              />

              <Input
                label="Tags (comma-separated)"
                placeholder="e.g., verified, delivery, urgent"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              />
            </div>

            <div className={styles.imageUpload}>
              <label className={styles.uploadLabel}>Images</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className={styles.fileInput}
              />
              <div className={styles.imagePreview}>
                {formData.images.map((file, index) => (
                  <div key={index} className={styles.previewItem}>
                    <img
                      src={URL.createObjectURL(file)}
                      alt={`Preview ${index + 1}`}
                      className={styles.preview}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const newImages = [...formData.images];
                        newImages.splice(index, 1);
                        setFormData({ ...formData, images: newImages });
                      }}
                      className={styles.removeBtn}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.actions}>
              <Button
                type="button"
                variant="secondary"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
              <Button type="submit" loading={loading}>
                Create Listing
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </main>
  );
}
