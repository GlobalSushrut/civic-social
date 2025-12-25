'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { CreatePostModal } from '@/components/modals/CreatePostModal';
import { ApiError, apiFetch } from '@/lib/apiClient';

export default function NewPostPage() {
  const router = useRouter();
  const [error, setError] = useState('');

  return (
    <main style={{ padding: 16 }}>
      <CreatePostModal
        isOpen={true}
        onClose={() => router.push('/')}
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
                  postType: data.type,
                },
              },
            );

            if (!res.success) {
              setError(res.error || 'Failed to create post');
              return;
            }

            router.push('/');
          } catch (e: any) {
            if (e instanceof ApiError) {
              setError(e.message);
            } else {
              setError('Failed to create post');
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
