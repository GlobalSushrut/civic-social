import { Controller, Get, Query } from '@nestjs/common';

@Controller('dristi')
export class DristiController {
  @Get()
  list(@Query() q: any) {
    const CATS = ['🚧 Road','⚡ Power','🚰 Water','🔥 Fire','🧑‍⚕️ Health','⚠️ Safety','❓ Other'] as const;
    const STATUSES: Array<{ key: 'ok'|'checking'|'danger'|'verified'; text: string }> = [
      { key: 'checking', text: 'Under Review' },
      { key: 'ok', text: 'Resolved' },
      { key: 'danger', text: 'Danger' },
      { key: 'verified', text: 'Verified' },
    ];

    const items = Array.from({ length: 500 }).map((_, i) => {
      const cat = CATS[i % CATS.length];
      const st = STATUSES[i % STATUSES.length];
      const km = (i % 25) + 0.3;
      const kind: 'issue' | 'event' | 'trust' = (i % 3 === 0) ? 'event' : (i % 3 === 1) ? 'issue' : 'trust';
      const trust: 'unverified' | 'community' | 'authority' | 'zk_verified' =
        (i % 4 === 0) ? 'unverified' : (i % 4 === 1) ? 'community' : (i % 4 === 2) ? 'authority' : 'zk_verified';
      const confirms = (i * 7) % 123;
      return {
        id: `eo${1000 + i}`,
        title: `${cat.split(' ')[0]} issue #${i + 1}`,
        category: cat,
        status: st.key,
        statusText: st.text,
        distanceKm: km,
        kind,
        confirms,
        trust,
      };
    });

    let list = items;
    if (q.kind && ['issue','event','trust'].includes(String(q.kind))) {
      list = list.filter((it) => it.kind === q.kind);
    }
    if (q.category) {
      list = list.filter((it) => it.category === q.category);
    }
    if (q.verified === '1' || q.verified === 'true') {
      list = list.filter((it) => it.status === 'verified');
    }
    if (q.sort === 'closest') list = [...list].sort((a,b) => a.distanceKm - b.distanceKm);
    else if (q.sort === 'newest') list = [...list].reverse();
    else if (q.sort === 'most_confirmed') list = [...list].sort((a,b) => b.confirms - a.confirms);

    const limit = Math.min(parseInt(q.limit ?? '50', 10) || 50, 200);
    const cursor = parseInt(q.cursor ?? '0', 10) || 0;
    const page = list.slice(cursor, cursor + limit);
    const next = cursor + limit < list.length ? String(cursor + limit) : null;

    return { items: page, next };
  }
}
