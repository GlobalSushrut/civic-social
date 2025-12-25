'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGroupStore } from '@/stores/groupStore';
import { Alert, Button, Card, CardBody, CardFooter, CardHeader, Input, Select, Stepper, Textarea } from '@/components/ui';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 64);
}

export default function GroupCreator() {
  const router = useRouter();
  const createGroup = useGroupStore((state) => state.createGroup);
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    type: '',
    jurisdiction: '',
    description: '',
    privacy: 'public',
    membershipType: 'open',
    tier: 'community',
    businessType: '',
    domain: '',
    address: '',
    dataPrivacyLevel: 'open_source',
  });

  const [categories, setCategories] = useState<Array<{ name: string; description?: string; icon?: string }>>([]);
  const [newCategory, setNewCategory] = useState<{ name: string; description: string; icon: string }>({
    name: '',
    description: '',
    icon: '',
  });

  const suggestedSlug = useMemo(() => slugify(formData.name), [formData.name]);

  const steps = useMemo(
    () => [
      {
        label: 'Basics',
        description: 'Name, type, jurisdiction',
      },
      {
        label: 'Rules',
        description: 'Privacy, membership, metadata',
      },
      {
        label: 'Categories',
        description: 'Issue + organization tags',
      },
    ],
    [],
  );

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setError(null);

      const group = await createGroup({
        name: formData.name,
        slug: (formData.slug || suggestedSlug).trim(),
        type: formData.type,
        description: formData.description || undefined,
        jurisdiction: formData.jurisdiction,
        privacy: formData.privacy,
        membershipType: formData.membershipType,
        tier: formData.tier,
        businessType: formData.businessType || undefined,
        domain: formData.domain || undefined,
        address: formData.address || undefined,
        dataPrivacyLevel: formData.dataPrivacyLevel,
        categories,
      });
      router.push(`/groups/${group.id}/manage`);
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to create group';
      setError(msg);
    }
    finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '32px 16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <Button variant="ghost" size="sm" onClick={() => router.push('/groups')}>
          Back to Groups
        </Button>
        <Button variant="ghost" size="sm" onClick={() => router.push('/create')}>
          Create Hub
        </Button>
      </div>

      <Card variant="elevated" padding="lg">
        <CardHeader>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
            <div>
              <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Create a Group</div>
              <div style={{ color: '#6b7280', fontSize: 14 }}>
                Set up your SURVA/community group in a few steps.
              </div>
            </div>
            <div style={{ minWidth: 320 }}>
              <Stepper
                steps={steps}
                currentStep={step - 1}
                onStepClick={(s) => setStep(s + 1)}
              />
            </div>
          </div>
        </CardHeader>

        <CardBody>
          {error && (
            <Alert variant="danger" title="Could not create group">
              {error}
            </Alert>
          )}

          {step === 1 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
              <Input
                fullWidth
                label="Group Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Downtown Neighborhood Council"
                required
              />

              <div>
                <div style={{ fontWeight: 600, marginBottom: 8 }}>Group Type</div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                    gap: 12,
                  }}
                >
                  {[
                    { value: 'corporate', label: 'Corporate', icon: '🏢' },
                    { value: 'residential', label: 'Residential', icon: '🏘️' },
                    { value: 'panchayat', label: 'Panchayat', icon: '🏛️' },
                    { value: 'municipal', label: 'Municipal', icon: '🏙️' },
                    { value: 'sports', label: 'Sports/Leisure', icon: '⚽' },
                    { value: 'religious', label: 'Religious', icon: '🕌' },
                    { value: 'business', label: 'Business', icon: '🏪' },
                    { value: 'educational', label: 'Educational', icon: '🎓' },
                    { value: 'professional', label: 'Professional', icon: '👔' },
                    { value: 'custom', label: 'Custom', icon: '✨' },
                  ].map((t) => (
                    <Card
                      key={t.value}
                      clickable
                      hoverable
                      variant={formData.type === t.value ? 'elevated' : 'outlined'}
                      padding="md"
                      onClick={() => setFormData({ ...formData, type: t.value })}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ fontSize: 20 }}>{t.icon}</div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{t.label}</div>
                          <div style={{ fontSize: 12, color: '#6b7280' }}>{t.value}</div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              <Input
                fullWidth
                label="Slug"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                placeholder={suggestedSlug || 'your-group-slug'}
                helperText="Used in the URL. Leave empty to auto-generate."
              />

              <Textarea
                fullWidth
                label="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="What is this group about?"
                rows={4}
              />

              <Input
                fullWidth
                label="Jurisdiction"
                value={formData.jurisdiction}
                onChange={(e) => setFormData({ ...formData, jurisdiction: e.target.value })}
                placeholder="Ward 12, Downtown"
                required
              />
            </div>
          )}

          {step === 2 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
              <Select
                fullWidth
                label="Tier"
                value={formData.tier}
                onChange={(e) => setFormData({ ...formData, tier: e.target.value })}
                options={[
                  { value: 'community', label: 'Community' },
                  { value: 'star_business', label: 'Star Business' },
                ]}
              />

              <Select
                fullWidth
                label="Privacy"
                value={formData.privacy}
                onChange={(e) => setFormData({ ...formData, privacy: e.target.value })}
                helperText="Controls group visibility in discovery."
                options={[
                  { value: 'public', label: 'Public' },
                  { value: 'private', label: 'Private' },
                  { value: 'invite_only', label: 'Invite-only (private)' },
                ]}
              />

              <Select
                fullWidth
                label="Membership"
                value={formData.membershipType}
                onChange={(e) => setFormData({ ...formData, membershipType: e.target.value })}
                helperText="Approval required means members must be accepted before they can post."
                options={[
                  { value: 'open', label: 'Open (anyone can join)' },
                  { value: 'approval_required', label: 'Approval required' },
                  { value: 'invite_only', label: 'Invite-only' },
                ]}
              />

              <Select
                fullWidth
                label="Business Type (optional)"
                value={formData.businessType}
                onChange={(e) => setFormData({ ...formData, businessType: e.target.value })}
                options={[
                  { value: '', label: '—' },
                  { value: 'company', label: 'Company' },
                  { value: 'rental_space', label: 'Rental Space' },
                  { value: 'business_association', label: 'Business Association' },
                  { value: 'service_provider', label: 'Service Provider' },
                  { value: 'educational', label: 'Educational' },
                  { value: 'other', label: 'Other' },
                ]}
              />

              <Input
                fullWidth
                label="Domain (optional)"
                value={formData.domain}
                onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                placeholder="apartment, neighborhood_watch, office"
              />

              <Input
                fullWidth
                label="Address (optional)"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Street / area details"
              />

              <Select
                fullWidth
                label="Data Privacy Level"
                value={formData.dataPrivacyLevel}
                onChange={(e) => setFormData({ ...formData, dataPrivacyLevel: e.target.value })}
                options={[
                  { value: 'open_source', label: 'Open Source' },
                  { value: 'zk_private', label: 'ZK Private' },
                ]}
              />
            </div>
          )}

          {step === 3 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
              <div style={{ color: '#6b7280', fontSize: 14 }}>
                Add at least one category. These are used to organize issues and group workflows.
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }}>
                {categories.map((cat, index) => (
                  <Card key={index} variant="outlined" padding="md">
                    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                      <div style={{ fontSize: 20, width: 28 }}>{cat.icon || '🏷️'}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700 }}>{cat.name}</div>
                        {cat.description && (
                          <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>{cat.description}</div>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setCategories(categories.filter((_, i) => i !== index))}
                      >
                        Remove
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>

              <Card variant="outlined" padding="md">
                <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 12 }}>
                  <Input
                    label="Icon"
                    value={newCategory.icon}
                    onChange={(e) => setNewCategory({ ...newCategory, icon: e.target.value })}
                    placeholder="📝"
                  />
                  <Input
                    label="Name"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                    placeholder="Maintenance"
                  />
                </div>
                <div style={{ marginTop: 12 }}>
                  <Input
                    fullWidth
                    label="Description (optional)"
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                    placeholder="What belongs in this category"
                  />
                </div>
                <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ fontSize: 13, color: '#6b7280' }}>{categories.length} added</div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      if (!newCategory.name.trim()) return;
                      setCategories([
                        ...categories,
                        {
                          name: newCategory.name.trim(),
                          description: newCategory.description.trim() || undefined,
                          icon: newCategory.icon.trim() || undefined,
                        },
                      ]);
                      setNewCategory({ name: '', description: '', icon: '' });
                    }}
                  >
                    Add Category
                  </Button>
                </div>
              </Card>
            </div>
          )}
        </CardBody>

        <CardFooter>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <Button
              variant="secondary"
              onClick={() => setStep(Math.max(1, step - 1))}
              disabled={step === 1 || submitting}
            >
              Back
            </Button>

            <div style={{ display: 'flex', gap: 12 }}>
              {step < 3 ? (
                <Button
                  onClick={() => setStep(step + 1)}
                  disabled={
                    submitting ||
                    (step === 1 && (!formData.name || !suggestedSlug || !formData.jurisdiction || !formData.type))
                  }
                >
                  Continue
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  loading={submitting}
                  disabled={
                    submitting ||
                    !formData.name ||
                    !formData.jurisdiction ||
                    !formData.type ||
                    !(formData.slug || suggestedSlug) ||
                    categories.length === 0
                  }
                >
                  Create Group
                </Button>
              )}
            </div>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
