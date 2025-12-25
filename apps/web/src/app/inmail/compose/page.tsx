'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Badge } from '@/components/ui/Badge';
import { ApiError, apiFetch } from '@/lib/apiClient';
import styles from './compose.module.css';

type Recipient = {
  id: string;
  name: string;
  verification: 'voter_verified' | 'council_member' | 'authority' | 'default';
  contextLabel?: string;
};

const MOCK_RECIPIENTS: Recipient[] = [
  { id: 'r1', name: 'Mayor Smith', verification: 'authority', contextLabel: 'Water Leak Response' },
  { id: 'r2', name: 'Downtown SURVA Desk', verification: 'council_member', contextLabel: 'Downtown SURVA' },
  { id: 'r3', name: 'Alice Johnson', verification: 'voter_verified', contextLabel: 'Ward 12' },
];

function badgeForVerification(level: Recipient['verification']) {
  switch (level) {
    case 'voter_verified':
      return { icon: '✓', label: 'Voter', variant: 'success' as const };
    case 'council_member':
      return { icon: '🛡️', label: 'Council', variant: 'warning' as const };
    case 'authority':
      return { icon: '🏛️', label: 'Authority', variant: 'authority' as const };
    default:
      return { icon: '🟢', label: 'User', variant: 'default' as const };
  }
}

export default function InMailComposePage() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Recipient | null>(MOCK_RECIPIENTS[0]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [mode, setMode] = useState<'inmail' | 'chat'>('inmail');

  const [remoteRecipients, setRemoteRecipients] = useState<Recipient[] | null>(null);
  const [loadingRecipients, setLoadingRecipients] = useState(false);
  const [sendError, setSendError] = useState('');
  const [sending, setSending] = useState(false);

  const lastSearchRef = useRef('');

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setRemoteRecipients(null);
      return;
    }

    const controller = new AbortController();
    const handle = window.setTimeout(async () => {
      if (lastSearchRef.current === q) return;
      lastSearchRef.current = q;
      setLoadingRecipients(true);
      try {
        const res = await apiFetch<{ success: boolean; profiles: Array<{ id: string; displayName: string; avatarUrl?: string; verificationLevel?: string }>; error?: string }>(
          '/profile/search',
          {
            auth: true,
            query: { q, limit: 20 },
            signal: controller.signal,
          },
        );

        if (!res.success) {
          setRemoteRecipients([]);
          return;
        }

        const mapped: Recipient[] = (res.profiles || []).map((p) => {
          const v = (p.verificationLevel || '').toLowerCase();
          const verification: Recipient['verification'] =
            v.includes('authority') ? 'authority' : v.includes('council') ? 'council_member' : v.includes('voter') ? 'voter_verified' : 'default';
          return {
            id: p.id,
            name: p.displayName,
            verification,
          };
        });
        setRemoteRecipients(mapped);
      } catch (e: any) {
        if (e?.name === 'AbortError') return;
        setRemoteRecipients([]);
      } finally {
        setLoadingRecipients(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(handle);
      controller.abort();
    };
  }, [query]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const source = remoteRecipients ?? MOCK_RECIPIENTS;
    if (!q) return source;
    return source.filter((r) => r.name.toLowerCase().includes(q) || (r.contextLabel || '').toLowerCase().includes(q));
  }, [query, remoteRecipients]);

  const canSend = Boolean(selected) && message.trim().length > 0;

  async function handleSend() {
    if (!canSend || !selected) return;
    setSendError('');
    setSending(true);
    try {
      const res = await apiFetch<{ success: boolean; thread?: { id: string }; error?: string }>(
        '/inmail/threads/create',
        {
          method: 'POST',
          auth: true,
          body: {
            participantIds: [selected.id],
            subject: mode === 'inmail' ? subject : undefined,
            initialMessage: message,
          },
        },
      );

      if (!res.success || !res.thread?.id) {
        setSendError(res.error || 'Failed to create thread');
        return;
      }

      setMessage('');
      setSubject('');
      router.push(`/inmail?threadId=${encodeURIComponent(res.thread.id)}`);
    } catch (e: any) {
      if (e instanceof ApiError) {
        setSendError(e.message);
      } else {
        setSendError('Failed to send');
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <div>
          <div className={styles.title}>Compose</div>
          <div className={styles.subtitle}>InMail (structured) × Messenger (fast)</div>
        </div>
        <div className={styles.headerActions}>
          <Link href="/inmail" className={styles.backLink}>
            ← Back to Inbox
          </Link>
        </div>
      </header>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <Card className={styles.sidebarCard}>
            <div className={styles.sidebarTop}>
              <Input
                label="To"
                placeholder="Search people, councils, authorities…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                leftIcon={<span aria-hidden>🔎</span>}
                fullWidth
              />
            </div>

            <div className={styles.recipientList}>
              {loadingRecipients && (
                <div className={styles.emptyRecipients}>Searching…</div>
              )}
              {filtered.map((r) => {
                const b = badgeForVerification(r.verification);
                const active = selected?.id === r.id;
                return (
                  <button
                    key={r.id}
                    className={`${styles.recipientRow} ${active ? styles.recipientRowActive : ''}`}
                    onClick={() => setSelected(r)}
                    type="button"
                  >
                    <div className={styles.recipientAvatar}>{r.name.charAt(0)}</div>
                    <div className={styles.recipientInfo}>
                      <div className={styles.recipientNameRow}>
                        <span className={styles.recipientName}>{r.name}</span>
                        <Badge variant={b.variant} size="sm">
                          {b.icon} {b.label}
                        </Badge>
                      </div>
                      {r.contextLabel && <div className={styles.recipientContext}>{r.contextLabel}</div>}
                    </div>
                  </button>
                );
              })}

              {filtered.length === 0 && (
                <div className={styles.emptyRecipients}>
                  No matches. Try a different query.
                </div>
              )}
            </div>
          </Card>
        </aside>

        <section className={styles.composer}>
          <Card className={styles.composerCard}>
            <div className={styles.modeRow}>
              <button
                type="button"
                className={`${styles.modeButton} ${mode === 'inmail' ? styles.modeButtonActive : ''}`}
                onClick={() => setMode('inmail')}
              >
                InMail
              </button>
              <button
                type="button"
                className={`${styles.modeButton} ${mode === 'chat' ? styles.modeButtonActive : ''}`}
                onClick={() => setMode('chat')}
              >
                Messenger
              </button>
            </div>

            <div className={styles.toRow}>
              <div className={styles.toPill}>
                <span className={styles.toLabel}>To:</span>
                <span className={styles.toValue}>{selected ? selected.name : 'Select a recipient'}</span>
              </div>
              {selected?.contextLabel && (
                <div className={styles.contextPill}>
                  <span className={styles.contextLabel}>Context:</span>
                  <span className={styles.contextValue}>{selected.contextLabel}</span>
                </div>
              )}
            </div>

            {mode === 'inmail' && (
              <div className={styles.subjectRow}>
                <Input
                  label="Subject"
                  placeholder="Clear, civic, actionable…"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  fullWidth
                />
              </div>
            )}

            <div className={styles.messageRow}>
              <Textarea
                label={mode === 'inmail' ? 'Message' : 'Chat message'}
                placeholder={
                  mode === 'inmail'
                    ? 'State the issue, location, urgency, and what you need. Keep it factual.'
                    : 'Write a quick message…'
                }
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={6}
                fullWidth
              />
            </div>

            <div className={styles.actionsRow}>
              <div className={styles.hint}>
                {mode === 'inmail'
                  ? 'InMail is archived + contextual. Messenger is fast + lightweight.'
                  : 'Messenger vibe: quick, direct, and readable on mobile.'}
              </div>
              <Button onClick={handleSend} disabled={!canSend} loading={sending}>
                Send
              </Button>
            </div>

            {sendError && (
              <div className={styles.hint}>{sendError}</div>
            )}
          </Card>

          <Card className={styles.previewCard}>
            <div className={styles.previewHeader}>Preview</div>
            <div className={styles.previewThread}>
              <div className={styles.previewMeta}>
                <div className={styles.previewAvatar}>{selected ? selected.name.charAt(0) : '?'}</div>
                <div>
                  <div className={styles.previewName}>{selected ? selected.name : 'Recipient'}</div>
                  <div className={styles.previewSub}>
                    {mode === 'inmail'
                      ? (subject.trim() ? `Subject: ${subject}` : 'Subject: (optional)')
                      : 'Messenger mode'}
                  </div>
                </div>
              </div>

              <div className={styles.previewBubbles}>
                <div className={styles.bubbleOther}>
                  <div className={styles.bubbleText}>How can I help?</div>
                  <div className={styles.bubbleTime}>just now</div>
                </div>

                <div className={styles.bubbleSelf}>
                  <div className={styles.bubbleText}>{message.trim() ? message : 'Your message will appear here…'}</div>
                  <div className={styles.bubbleTime}>draft</div>
                </div>
              </div>
            </div>
          </Card>
        </section>
      </div>
    </main>
  );
}
