"use client";
import { useState } from 'react';
import EvidenceCard from './EvidenceCard';

export type Issue = {
  id: string;
  title: string;
  category: string; // emoji + text
  status: 'ok' | 'checking' | 'danger' | 'verified';
  statusText: string;
  distance?: string;
};

export default function IssueList({ items, pageSize = 20 }: { items: Issue[]; pageSize?: number }) {
  const [limit, setLimit] = useState(pageSize);
  const visible = items.slice(0, limit);
  const canLoadMore = limit < items.length;

  return (
    <div>
      <div style={{ display: 'grid', gap: 12 }}>
        {visible.map((it) => (
          <EvidenceCard
            key={it.id}
            title={it.title}
            category={it.category}
            status={it.status}
            statusText={it.statusText}
            distance={it.distance}
          />
        ))}
      </div>
      {canLoadMore && (
        <div className="actions" style={{ marginTop: 12, justifyContent: 'center' }}>
          <button className="btn ghost" onClick={() => setLimit((n) => Math.min(n + pageSize, items.length))}>Load more</button>
        </div>
      )}
    </div>
  );
}
