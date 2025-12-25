"use client";
import { useMemo, useState, useEffect } from 'react';
import FilterBar, { type Filters } from '../components/FilterBar';
import IssueListInteractive from '../components/IssueListInteractive';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Tabs } from '@/components/ui/Tabs';
import { Badge } from '@/components/ui/Badge';
import { api } from '@/lib/apiClient';
 
const CATS = ['🚧 Road','⚡ Power','🚰 Water','🔥 Fire','🧑‍⚕️ Health','⚠️ Safety','❓ Other'] as const;
const CATEGORY_BY_KEY: Record<string, typeof CATS[number]> = {
  road: '🚧 Road',
  power: '⚡ Power',
  water: '🚰 Water',
  fire: '🔥 Fire',
  health: '🧑‍⚕️ Health',
  safety: '⚠️ Safety',
  other: '❓ Other',
};
const STATUSES = [
  { key: 'checking' as const, text: 'Under Review' },
  { key: 'ok' as const, text: 'Resolved' },
  { key: 'danger' as const, text: 'Danger' },
  { key: 'verified' as const, text: 'Verified' },
];

type FullIssue = {
  id: string;
  title: string;
  category: typeof CATS[number];
  status: 'ok' | 'checking' | 'danger' | 'verified';
  statusText: string;
  distanceKm: number;
  kind: 'issue' | 'event' | 'trust';
  confirms: number;
  trust: 'unverified' | 'community' | 'authority' | 'zk_verified';
};

function generateIssues(count = 500): FullIssue[] {
  const out: FullIssue[] = [];
  for (let i = 0; i < count; i++) {
    const cat = CATS[i % CATS.length];
    const st = STATUSES[i % STATUSES.length];
    const km = (i % 25) + Math.random(); // 0..25km
    const kind: FullIssue['kind'] = (i % 3 === 0) ? 'event' : (i % 3 === 1) ? 'issue' : 'trust';
    const trust: FullIssue['trust'] = (i % 4 === 0) ? 'unverified' : (i % 4 === 1) ? 'community' : (i % 4 === 2) ? 'authority' : 'zk_verified';
    const confirms = (i * 7) % 123;
    out.push({
      id: `eo${1000 + i}`,
      title: `${cat.split(' ')[0]} issue #${i + 1}`,
      category: cat,
      status: st.key,
      statusText: st.text,
      distanceKm: km,
      kind,
      confirms,
      trust,
    });
  }
  return out;
}

export default function NearbyClient() {
  const [filters, setFilters] = useState<Filters>({
    category: null,
    priority: null,
    verifiedOnly: false,
    sort: 'closest',
  });
  const [loading, setLoading] = useState(true);
  const [kind, setKind] = useState<'all' | 'issue' | 'event' | 'trust'>('all');
  const [extras, setExtras] = useState<FullIssue[]>([]);
  const [serverItems, setServerItems] = useState<FullIssue[]>([]);

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(t);
  }, []);

  function onFiltersChange(next: Filters) {
    setFilters(next);
    setLoading(true);
    window.setTimeout(() => setLoading(false), 200);
  }

  const all = useMemo(() => (serverItems.length ? serverItems : generateIssues(500)), [serverItems]);

  const filtered = useMemo(() => {
    let list = extras.concat(all);
    if (kind !== 'all') list = list.filter(i => i.kind === kind);
    if (filters.category) {
      const expected = CATEGORY_BY_KEY[filters.category] ?? filters.category;
      list = list.filter(i => i.category === expected);
    }
    if (filters.verifiedOnly) list = list.filter(i => i.status === 'verified');
    // severity gating would be applied from server; omitted in mock
    // sort
    if (filters.sort === 'closest') list = [...list].sort((a,b) => a.distanceKm - b.distanceKm);
    else if (filters.sort === 'newest') list = [...list].reverse();
    else if (filters.sort === 'most_confirmed') list = list; // placeholder
    return list;
  }, [all, extras, filters, kind]);

  const items = filtered.map(i => {
    const trustSymbol = i.trust === 'zk_verified' ? '🔒' : i.trust === 'authority' ? '🏛️' : i.trust === 'community' ? '🤝' : '⚪';
    const kindSymbol = i.kind === 'event' ? '📣' : i.kind === 'trust' ? '🛡️' : '➕';
    return {
      id: i.id,
      title: `${kindSymbol} ${i.title}`,
      category: i.category,
      status: i.status,
      statusText: i.statusText,
      distance: `📍 ${i.distanceKm.toFixed(1)} km · ✅ ${i.confirms} · ${trustSymbol}`,
      confirms: i.confirms,
      trust: i.trust,
    };
  });
  const categoryCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const it of all) m.set(it.category, (m.get(it.category) || 0) + 1);
    return Array.from(m.entries()).sort((a,b) => b[1] - a[1]).slice(0, 6);
  }, [all]);

  // Parse URL -> state (once on mount)
  useEffect(() => {
    const sp = searchParams;
    if (!sp) return;
    const next: Filters = {
      category: sp.get('category'),
      priority: (sp.get('priority') as Filters['priority']) || null,
      verifiedOnly: sp.get('verified') === '1' || sp.get('verified') === 'true',
      sort: (sp.get('sort') as Filters['sort']) || 'closest',
    };
    const k = (sp.get('kind') as 'all' | 'issue' | 'event' | 'trust') || 'all';
    setFilters(next);
    setKind(k);
    // don't flip loading here
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // State -> URL (shallow)
  useEffect(() => {
    const sp = new URLSearchParams();
    if (filters.category) sp.set('category', filters.category);
    if (filters.priority) sp.set('priority', filters.priority);
    if (filters.verifiedOnly) sp.set('verified', '1');
    if (filters.sort !== 'closest') sp.set('sort', filters.sort);
    if (kind !== 'all') sp.set('kind', kind);
    const q = sp.toString();
    router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
  }, [filters, kind, pathname, router]);

  // Fetch from backend Dristi API to align FE with BE
  useEffect(() => {
    const sp = new URLSearchParams();
    if (filters.category) sp.set('category', filters.category);
    if (filters.priority) sp.set('priority', filters.priority);
    if (filters.verifiedOnly) sp.set('verified', '1');
    if (filters.sort && filters.sort !== 'closest') sp.set('sort', filters.sort);
    if (kind !== 'all') sp.set('kind', kind);
    sp.set('limit', '200');
    setLoading(true);
    api.get<any>('/dristi', Object.fromEntries(sp.entries()) as any)
      .then((d) => {
        const got = Array.isArray(d?.items) ? d.items : [];
        const normalized: FullIssue[] = got.map((x: any, idx: number) => ({
          id: String(x.id ?? `eo${Date.now()}_${idx}`),
          title: String(x.title ?? 'Untitled'),
          category: (x.category ?? '❓ Other'),
          status: (x.status ?? 'verified'),
          statusText: (x.statusText ?? 'Verified'),
          distanceKm: Number(x.distanceKm ?? 0.3),
          kind: (x.kind ?? 'issue'),
          confirms: Number(x.confirms ?? 0),
          trust: (x.trust ?? 'community'),
        }));
        setServerItems(normalized);
      })
      .catch(() => setServerItems([]))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, kind]);

  function handleNeedHelp() {
    const payload = { kind: 'help', category: '⚠️ Safety', title: 'Help needed', distanceKm: 0.2 };
    setLoading(true);
    api.post<any>('/eo', payload)
      .then((x) => {
        const help: FullIssue = {
          id: String(x.id ?? `help${Date.now()}`),
          title: String(x.title ?? 'Help needed'),
          category: (x.category ?? '⚠️ Safety'),
          status: (x.status ?? 'danger'),
          statusText: (x.statusText ?? 'Help requested'),
          distanceKm: Number(x.distanceKm ?? 0.2),
          kind: (x.kind ?? 'event'),
          confirms: Number(x.confirms ?? 0),
          trust: (x.trust ?? 'unverified'),
        };
        setExtras((prev) => [help, ...prev]);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      })
      .catch(() => {
        // fallback to local insert
        const now = new Date();
        const hh = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const help: FullIssue = {
          id: `help${now.getTime()}`,
          title: `Help needed • ${hh}`,
          category: '⚠️ Safety',
          status: 'danger',
          statusText: 'Help requested',
          distanceKm: 0.2,
          kind: 'event',
          confirms: 0,
          trust: 'unverified',
        };
        setExtras((prev) => [help, ...prev]);
      })
      .finally(() => setLoading(false));
  }

  return (
    <>
      {/* Mission-aligned quick actions */}
      <section className="card" style={{ marginTop: 8 }}>
        <div className="row" style={{ alignItems: 'center' }}>
          <strong>Quick raise</strong>
          <div style={{ display: 'flex', gap: 8 }}>
            <a className="btn ghost" href="/report/step-1">➕ Issue</a>
            <a className="btn ghost" href="/report/step-1?type=event">📣 Event</a>
            <a className="btn ghost" href="/report/step-1?type=trust">🛡️ Trust</a>
          </div>
        </div>
      </section>

      {/* Content kind selector */}
      <section className="card" style={{ marginTop: 8 }}>
        <div className="chipRow">
          <button className={`chip selectable ${kind === 'all' ? 'active' : ''}`} onClick={() => setKind('all')}>All</button>
          <button className={`chip selectable ${kind === 'issue' ? 'active' : ''}`} onClick={() => setKind('issue')}>Issues</button>
          <button className={`chip selectable ${kind === 'event' ? 'active' : ''}`} onClick={() => setKind('event')}>Events</button>
          <button className={`chip selectable ${kind === 'trust' ? 'active' : ''}`} onClick={() => setKind('trust')}>Trust</button>
        </div>
      </section>

      <FilterBar onChange={onFiltersChange} />

      {/* Community priorities (volume + scarcity nudges) */}
      <section className="card" style={{ marginTop: 8 }}>
        <div style={{ marginBottom: 6, fontWeight: 600 }}>Community priorities</div>
        <div className="chipRow">
          {categoryCounts.map(([cat, n]) => (
            <button key={cat} className="chip selectable" onClick={() => onFiltersChange({ ...filters, category: cat })}>{cat} · {n}</button>
          ))}
          <button className="chip selectable" onClick={() => onFiltersChange({ ...filters, category: '🚰 Water' })}>🚰 Water · need</button>
          <button className="chip selectable" onClick={() => onFiltersChange({ ...filters, category: '🧑‍⚕️ Health' })}>🧑‍⚕️ Health · urgent</button>
          <button className="chip selectable" onClick={() => onFiltersChange({ ...filters, category: '⚠️ Safety' })}>⚠️ Safety</button>
        </div>
      </section>
      {loading ? (
        <div style={{ display: 'grid', gap: 12 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <section className="card" key={i}>
              <div className="photoPlaceholder skeleton" />
              <div className="skeleton" style={{ height: 12, width: '60%', marginTop: 8, borderRadius: 6 }} />
              <div className="skeleton" style={{ height: 12, width: '80%', marginTop: 8, borderRadius: 6 }} />
              <div className="skeleton" style={{ height: 12, width: '30%', marginTop: 8, borderRadius: 6 }} />
            </section>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="card emptyState">No issues match your filters. Try adjusting filters.</div>
      ) : (
        <IssueListInteractive items={items} pageSize={24} onNeedHelp={handleNeedHelp} />
      )}
    </>
  );
}
