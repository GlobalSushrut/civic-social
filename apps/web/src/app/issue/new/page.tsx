'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CreateIssueModal } from '@/components/modals/CreateIssueModal';
import { ApiError, apiFetch } from '@/lib/apiClient';

export default function NewIssuePage() {
  const router = useRouter();
  const [error, setError] = useState('');

  return (
    <main style={{ padding: 16 }}>
      <CreateIssueModal
        isOpen={true}
        onClose={() => router.push('/')}
        onSubmit={async (data: any) => {
          setError('');
          try {
            const res = await apiFetch<{ success: boolean; issue?: { id: string }; error?: string }>(
              `/groups/${encodeURIComponent(data.groupId)}/issues`,
              {
                method: 'POST',
                auth: true,
                body: {
                  title: data.title,
                  description: data.description,
                  category: data.category,
                  priority: data.priority,
                  latitude: data.location?.coords?.latitude,
                  longitude: data.location?.coords?.longitude,
                  isAnonymous: false,
                },
              },
            );

            if (!res.success || !res.issue?.id) {
              setError(res.error || 'Failed to create issue');
              return;
            }

            router.push(`/issue/${encodeURIComponent(res.issue.id)}`);
          } catch (e: any) {
            if (e instanceof ApiError) {
              setError(e.message);
            } else {
              setError('Failed to create issue');
            }
          }
        }}
      />

      {error && (
        <div style={{ marginTop: 12 }}>
          {error}
        </div>
      )}
    </main>
  );
}
