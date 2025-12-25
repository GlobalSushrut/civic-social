'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/apiClient';

type MyGroup = {
  id: string;
  name: string;
  jurisdiction?: string;
};

export default function CreateHubPage() {
  const [groups, setGroups] = useState<MyGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiFetch<{ success: boolean; groups: MyGroup[] }>(
      '/groups/my',
      { auth: true },
    )
      .then((res) => {
        if (cancelled) return;
        setGroups(res.groups || []);
      })
      .catch(() => {
        if (cancelled) return;
        setGroups([]);
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const hasGroups = groups.length > 0;

  return (
    <main style={{ padding: 16, maxWidth: 720, margin: '0 auto' }}>
      <h1 style={{ marginTop: 0 }}>Create</h1>

      {!loading && !hasGroups && (
        <div style={{ marginBottom: 12 }}>
          You must join and be accepted into a SURVA group before you can post issues, discussions, or listings.
        </div>
      )}

      <div style={{ display: 'grid', gap: 10 }}>
        <Link href={hasGroups ? '/issue/new' : '/groups'}>
          New Issue (in a group)
        </Link>
        <Link href={hasGroups ? '/post/new' : '/groups'}>
          Post to Group
        </Link>
        <Link href={hasGroups ? '/discussion/new' : '/groups'}>
          Start Discussion (group post)
        </Link>
        <Link href={hasGroups ? '/marketplace/create' : '/groups'}>
          Request Listing to Group
        </Link>
        <Link href="/inmail/compose">
          Send InMail
        </Link>
        <Link href="/groups/create">
          Create New Group
        </Link>
      </div>
    </main>
  );
}
