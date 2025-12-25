"use client";

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { CreateIssueModal } from '@/components/modals/CreateIssueModal';
import { ApiError, apiFetch } from '@/lib/apiClient';
import styles from './BottomNav.module.css';

export default function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createIssueError, setCreateIssueError] = useState('');
  
  const isActive = (href: string) => {
    if (href === '/nearby') return pathname === '/nearby' || pathname === '/';
    return pathname?.startsWith(href);
  };

  const handleCreate = () => {
    router.push('/create');
  };

  const handleSubmitIssue = async (data: any) => {
    setCreateIssueError('');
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
        setCreateIssueError(res.error || 'Failed to create issue');
        return;
      }

      setShowCreateModal(false);
      router.push(`/issue/${encodeURIComponent(res.issue.id)}`);
    } catch (e: any) {
      if (e instanceof ApiError) {
        setCreateIssueError(e.message);
      } else {
        setCreateIssueError('Failed to create issue');
      }
    }
  };

  return (
    <>
      <nav className={styles.bottomNav} aria-label="Main navigation">
        <Link href="/nearby" className={`${styles.navLink} ${isActive('/nearby') ? styles.active : ''}`}>
          <svg className={styles.icon} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          <span className={styles.label}>Home</span>
        </Link>

        <button onClick={handleCreate} className={`${styles.navLink} ${styles.createButton}`}>
          <div className={styles.createIcon}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </div>
          <span className={styles.label}>Create</span>
        </button>

        <Link href="/verified" className={`${styles.navLink} ${isActive('/verified') ? styles.active : ''}`}>
          <svg className={styles.icon} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className={styles.label}>Verified</span>
        </Link>

        <Link href="/profile" className={`${styles.navLink} ${isActive('/profile') ? styles.active : ''}`}>
          <svg className={styles.icon} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span className={styles.label}>Profile</span>
        </Link>
      </nav>

      <CreateIssueModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleSubmitIssue}
      />

      {createIssueError && (
        <div style={{ marginTop: 12 }}>
          {createIssueError}
        </div>
      )}
    </>
  );
}
