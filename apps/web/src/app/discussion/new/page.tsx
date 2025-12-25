'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CreatePostModal } from '@/components/modals/CreatePostModal';
import { ApiError, apiFetch } from '@/lib/apiClient';

export default function NewDiscussionPage() {
  const router = useRouter();
  const [error, setError] = useState('');

  return (
    <main style={{ padding: 16 }}>
      <CreatePostModal
        isOpen={true}
        onClose={() => router.push('/')}
        groupId={undefined}
        onSubmit={async (data: any) => {
          setError('');
          try {
            const res = await apiFetch<{ success: boolean; post?: { id: string }; error?: string }>(
              `/groups/${encodeURIComponent(data.groupId)}/posts`,
              {
                method: 'POST',
                auth: true,
                body: {
                  content: data.content,
                  postType: 'discussion',
                },
              },
            );

            if (!res.success) {
              setError(res.error || 'Failed to start discussion');
              return;
            }

            router.push('/');
          } catch (e: any) {
            if (e instanceof ApiError) {
              setError(e.message);
            } else {
              setError('Failed to start discussion');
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
