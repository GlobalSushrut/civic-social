'use client';

import { useEffect, useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Toggle } from '@/components/ui/Toggle';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Tabs } from '@/components/ui/Tabs';
import { Select } from '@/components/ui/Select';
import { apiFetch } from '@/lib/apiClient';
import IssueListInteractive from '@/components/IssueListInteractive';
import Link from 'next/link';
import { getAccessToken } from '@/lib/authTokens';
import dynamic from 'next/dynamic';

type NearbyGroup = {
  id: string;
  name: string;
  slug: string;
  type?: string;
  privacy?: string;
  membershipType?: string;
  jurisdiction?: string;
  address?: string;
  tier?: string;
  distanceMeters?: number | null;
};

type NearbyIssue = {
  id: string;
  groupId: string;
  categoryId: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  verificationLevel: string;
  createdAt: string;
  locationBucket?: string;
  distanceMeters?: number | null;
  navigation?: { lat: number; lon: number; googleMapsUrl: string } | null;
  latitude?: number | null;
  longitude?: number | null;
};

type NearbyFeedResponse = {
  success: boolean;
  groups: NearbyGroup[];
  issues: NearbyIssue[];
};

type PrivacyLevel = 'precise' | 'approximate' | 'off';
type RetentionMinutes = 15 | 60 | 360 | 1440;

const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE === '1' || process.env.NEXT_PUBLIC_MOCK_MODE === 'true';

type MapMarker = {
  id: string;
  position: { lat: number; lon: number };
  label?: string;
  kind?: 'self' | 'issue' | 'group';
};

const LeafletMap = dynamic(() => import('./LeafletMap'), { ssr: false });

function formatKm(distanceMeters?: number | null): string {
  if (distanceMeters == null || Number.isNaN(distanceMeters)) return '—';
  const km = distanceMeters / 1000;
  return `${km.toFixed(km < 10 ? 1 : 0)} km`;
}

function issueStatusToUi(status: string, verificationLevel?: string, priority?: string) {
  const pr = (priority || '').toLowerCase();
  const isDanger = pr === 'urgent' || pr === 'critical';

  const v = (verificationLevel || '').toLowerCase();
  const verified = v === 'community_verified' || v === 'authority_verified';

  if (verified) {
    return { status: 'verified' as const, statusText: 'Verified' };
  }

  const s = (status || '').toLowerCase();
  if (s === 'resolved' || s === 'closed') {
    return { status: 'ok' as const, statusText: 'Resolved' };
  }

  if (isDanger) {
    return { status: 'danger' as const, statusText: 'Danger' };
  }

  return { status: 'checking' as const, statusText: 'Under Review' };
}

function parseBucket(bucket?: string): { lat: number; lon: number } | null {
  if (!bucket) return null;
  const parts = bucket.split(',').map((x) => x.trim());
  if (parts.length !== 2) return null;
  const lat = Number(parts[0]);
  const lon = Number(parts[1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return { lat, lon };
}

function loadLocal<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveLocal(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

function roundCoord(n: number, decimals: number) {
  const p = 10 ** decimals;
  return Math.round(n * p) / p;
}

export default function NearbyInfraClient() {
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [responderMode, setResponderMode] = useState(false);
  const [feed, setFeed] = useState<NearbyFeedResponse | null>(null);
  const [viewTab, setViewTab] = useState<'map' | 'list'>('map');

  const [privacyLevel, setPrivacyLevel] = useState<PrivacyLevel>(() =>
    loadLocal<PrivacyLevel>('civic_location_privacy', 'approximate'),
  );
  const [retentionMinutes, setRetentionMinutes] = useState<RetentionMinutes>(() =>
    loadLocal<RetentionMinutes>('civic_location_retention_minutes', 60),
  );
  const [lastSentAt, setLastSentAt] = useState<number>(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('geolocation' in navigator)) {
      setError('Location not supported on this device/browser');
      return;
    }

    setLoading(true);
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        setLoading(false);
      },
      () => {
        setError('Location permission denied. Enable location to see nearby civic infra.');
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30_000 },
    );

    return () => navigator.geolocation.clearWatch(id);
  }, []);

  async function refresh() {
    if (!coords) return;
    setError(null);
    setLoading(true);
    try {
      if (MOCK_MODE) {
        setFeed({
          success: true,
          groups: [
            {
              id: 'mock-group-1',
              name: 'Downtown SURVA',
              slug: 'downtown-surva',
              tier: 'B',
              distanceMeters: 420,
            },
          ],
          issues: [
            {
              id: 'mock-issue-1',
              groupId: 'mock-group-1',
              categoryId: 'road',
              title: 'Pothole cluster near Main St',
              description: 'Multiple reports. Slow down and avoid right lane.',
              status: 'open',
              priority: 'high',
              verificationLevel: 'community_verified',
              createdAt: new Date().toISOString(),
              locationBucket: `${coords.lat.toFixed(3)},${coords.lon.toFixed(3)}`,
              distanceMeters: 650,
              navigation: responderMode ? { lat: coords.lat, lon: coords.lon, googleMapsUrl: '' } : null,
            },
            {
              id: 'mock-issue-2',
              groupId: 'mock-group-1',
              categoryId: 'water',
              title: 'Water leak reported (hydrant)',
              description: 'Standing water accumulating. City notified.',
              status: 'checking',
              priority: 'urgent',
              verificationLevel: 'community_reported',
              createdAt: new Date().toISOString(),
              locationBucket: `${coords.lat.toFixed(3)},${coords.lon.toFixed(3)}`,
              distanceMeters: 1200,
              navigation: responderMode ? { lat: coords.lat, lon: coords.lon, googleMapsUrl: '' } : null,
            },
          ],
        });
        return;
      }

      const hasToken = Boolean(getAccessToken());
      const allowPrecise = responderMode && hasToken;
      const path = allowPrecise ? '/location/nearby-feed-precise' : '/location/nearby-feed';

      if (hasToken && privacyLevel !== 'off') {
        const now = Date.now();
        if (now - lastSentAt >= 30_000) {
          const decimals = privacyLevel === 'approximate' ? 3 : 6;
          const lat = roundCoord(coords.lat, decimals);
          const lon = roundCoord(coords.lon, decimals);

          await apiFetch<any>('/location/update', {
            method: 'POST',
            auth: true,
            body: {
              lat,
              lon,
              source: 'web',
              privacyLevel,
              expiresAt: new Date(Date.now() + retentionMinutes * 60 * 1000).toISOString(),
            },
          });
          setLastSentAt(now);
        }
      }

      const data = await apiFetch<NearbyFeedResponse>(path, {
        method: 'GET',
        query: {
          lat: coords.lat,
          lon: coords.lon,
          radiusMeters: 5000,
          groupLimit: 50,
          issueLimit: 50,
        },
        auth: allowPrecise,
      });
      setFeed(data);
    } catch (e: any) {
      setError(e?.message || 'Failed to load nearby feed');
      if (MOCK_MODE) {
        setFeed({ success: true, groups: [], issues: [] });
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coords, responderMode, privacyLevel, retentionMinutes]);

  useEffect(() => {
    saveLocal('civic_location_privacy', privacyLevel);
  }, [privacyLevel]);

  useEffect(() => {
    saveLocal('civic_location_retention_minutes', retentionMinutes);
  }, [retentionMinutes]);

  const issueItems = useMemo(() => {
    const issues = feed?.issues || [];
    return issues.map((i) => {
      const ui = issueStatusToUi(i.status, i.verificationLevel, i.priority);
      return {
        id: i.id,
        title: i.title,
        category: i.locationBucket ? `📍 ${i.locationBucket}` : '📍 Nearby',
        status: ui.status,
        statusText: ui.statusText,
        distance: `📍 ${formatKm(i.distanceMeters)} · ${i.verificationLevel}`,
        confirms: undefined,
        trust: undefined,
      };
    });
  }, [feed]);

  const mapCenter = coords ? { lat: coords.lat, lon: coords.lon } : { lat: 0, lon: 0 };

  const mapMarkers = useMemo<MapMarker[]>(() => {
    const hasToken = Boolean(getAccessToken());
    const allowPrecise = responderMode && hasToken;

    const markers: MapMarker[] = [];
    if (coords) markers.push({ id: 'self', kind: 'self', position: { lat: coords.lat, lon: coords.lon }, label: 'You' });

    for (const i of feed?.issues || []) {
      if (allowPrecise && i.navigation?.lat != null && i.navigation?.lon != null) {
        markers.push({
          id: `issue_${i.id}`,
          kind: 'issue',
          position: { lat: i.navigation.lat, lon: i.navigation.lon },
          label: i.title,
        });
      } else {
        const b = parseBucket(i.locationBucket);
        if (b) {
          markers.push({ id: `issue_${i.id}`, kind: 'issue', position: b, label: i.title });
        }
      }
    }

    return markers;
  }, [coords, feed, responderMode]);

  return (
    <>
      <header className="appHeader">Nearby</header>

      <div style={{ marginTop: 8 }}>
        <Card>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 700 }}>Civic locality feed</div>
            <div style={{ opacity: 0.8, fontSize: 13 }}>
              {responderMode ? 'Precise responder view (JWT)' : 'Public view (redacted)'}
            </div>
          </div>

          <Toggle
            checked={responderMode}
            onChange={(e) => {
              const next = e.target.checked;
              const hasToken = Boolean(getAccessToken());
              if (next && !hasToken) {
                setError('Login required for Responder Mode (precise view)');
                setResponderMode(false);
                return;
              }
              setResponderMode(next);
            }}
            label="Responder Mode"
            helperText={responderMode ? 'Precise pins + actions' : 'Redacted pins'}
          />
        </div>

        <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
          <Button variant="secondary" onClick={refresh} loading={loading}>
            Refresh
          </Button>
          <Link href="/login" className="btn ghost">
            Login
          </Link>
        </div>

        <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
          <Tabs
            tabs={[
              { id: 'map', label: 'Map' },
              { id: 'list', label: 'List' },
            ]}
            defaultTab={viewTab}
            onChange={(t) => setViewTab(t as 'map' | 'list')}
            variant="pills"
          />

          <div style={{ display: 'grid', gap: 10, gridTemplateColumns: '1fr 1fr' }}>
            <Select
              label="Location Privacy"
              value={privacyLevel}
              onChange={(e) => setPrivacyLevel(e.target.value as PrivacyLevel)}
              options={[
                { value: 'approximate', label: 'Approximate (recommended)' },
                { value: 'precise', label: 'Precise (JWT)' },
                { value: 'off', label: 'Off (no sync)' },
              ]}
            />
            <Select
              label="Retention"
              value={String(retentionMinutes)}
              onChange={(e) => setRetentionMinutes(Number(e.target.value) as RetentionMinutes)}
              options={[
                { value: '15', label: '15 minutes' },
                { value: '60', label: '1 hour' },
                { value: '360', label: '6 hours' },
                { value: '1440', label: '24 hours' },
              ]}
            />
          </div>
        </div>

        {error && (
          <div style={{ marginTop: 12 }}>
            <Badge variant="danger">{error}</Badge>
          </div>
        )}
        </Card>
      </div>

      {coords && viewTab === 'map' && (
        <section style={{ marginTop: 12 }}>
          <LeafletMap center={mapCenter} markers={mapMarkers} height={320} />
        </section>
      )}

      {viewTab === 'list' && (
        <section style={{ marginTop: 12 }}>
        {issueItems.length === 0 ? (
          <div className="card emptyState">No nearby issues found.</div>
        ) : (
          <IssueListInteractive items={issueItems} pageSize={24} />
        )}
        </section>
      )}
    </>
  );
}
