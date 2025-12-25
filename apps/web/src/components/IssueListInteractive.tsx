"use client";
import { useState } from 'react';
import InteractiveCard from './InteractiveCard';

export type Issue = {
  id: string;
  title: string;
  category: string; // emoji + text
  status: 'ok' | 'checking' | 'danger' | 'verified';
  statusText: string;
  distance?: string;
  confirms?: number;
  trust?: 'unverified' | 'community' | 'authority' | 'zk_verified';
};

export default function IssueListInteractive({ items, pageSize = 20, onNeedHelp }: { items: Issue[]; pageSize?: number; onNeedHelp?: (p: { id: string; title: string; category: string }) => void }) {
  const [limit, setLimit] = useState(pageSize);
  const visible = items.slice(0, limit);

  return (
    <div className="space-y-3">
      {visible.map((it) => (
        <InteractiveCard
          key={it.id}
          id={it.id}
          title={it.title}
          category={it.category}
          status={it.status}
          statusText={it.statusText}
          distance={it.distance}
          confirms={it.confirms}
          trust={it.trust}
          onNeedHelp={onNeedHelp ? () => onNeedHelp({ id: it.id, title: it.title, category: it.category }) : undefined}
        />
      ))}
      
      {limit < items.length && (
        <button
          onClick={() => setLimit((prev) => Math.min(prev + pageSize, items.length))}
          className="w-full py-3 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium text-gray-700"
        >
          Load more ({items.length - limit} remaining)
        </button>
      )}
    </div>
  );
}
