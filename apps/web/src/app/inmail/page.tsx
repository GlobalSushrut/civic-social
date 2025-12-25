'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ApiError, apiFetch } from '@/lib/apiClient';
import styles from './inmail.module.css';

type VerificationLevel = 'voter_verified' | 'council_member' | 'authority' | 'default';

type Thread = {
  id: string;
  participantIds: string[];
  subject?: string | null;
  eoId?: string | null;
  listingId?: string | null;
  isArchived?: boolean;
  createdAt?: string;
  updatedAt?: string;
  lastMessageAt?: string | null;
};

type Message = {
  id: string;
  threadId: string;
  senderProfileId: string;
  messageType: 'text' | 'payment_request' | 'payment_confirmation' | 'file';
  content?: string | null;
  storageUrl?: string | null;
  paymentAmount?: number | null;
  paymentCurrency?: string | null;
  paymentReason?: string | null;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
};

type ProfileSummary = {
  id: string;
  displayName: string;
  avatarUrl?: string;
  verificationLevel?: string;
};

function formatTime(iso?: string | null) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, { hour: '2-digit', minute: '2-digit' });
}

export default function InMailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<'inbox' | 'sent' | 'archived'>('inbox');
  const [threads, setThreads] = useState<Thread[]>([]);
  const [threadsLoading, setThreadsLoading] = useState(false);
  const [threadsError, setThreadsError] = useState('');

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState('');

  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<any>(null);

  const [myProfileId, setMyProfileId] = useState<string | null>(null);
  const [profileCache, setProfileCache] = useState<Record<string, ProfileSummary>>({});

  const lastThreadLoadRef = useRef(0);

  useEffect(() => {
    const qpThreadId = searchParams.get('threadId');
    if (qpThreadId) {
      setSelectedThreadId(qpThreadId);
    }
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await apiFetch<{ success: boolean; profile?: { id: string } }>(
          '/profile/me',
          { auth: true },
        );
        if (!cancelled && me.success && me.profile?.id) setMyProfileId(me.profile.id);
      } catch {
        if (!cancelled) setMyProfileId(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const now = Date.now();
    lastThreadLoadRef.current = now;
    setThreadsLoading(true);
    setThreadsError('');

    (async () => {
      try {
        const res = await apiFetch<{ success: boolean; threads: Thread[]; error?: string }>(
          '/inmail/threads',
          {
            auth: true,
            query: { limit: 50, offset: 0 },
            signal: controller.signal,
          },
        );
        if (lastThreadLoadRef.current !== now) return;
        if (!res.success) {
          setThreads([]);
          setThreadsError(res.error || 'Failed to load threads');
          return;
        }
        setThreads(res.threads || []);
      } catch (e: any) {
        if (e?.name === 'AbortError') return;
        if (e instanceof ApiError) {
          setThreadsError(e.message);
        } else {
          setThreadsError('Failed to load threads');
        }
      } finally {
        if (lastThreadLoadRef.current === now) setThreadsLoading(false);
      }
    })();

    return () => controller.abort();
  }, []);

  const visibleThreads = useMemo(() => {
    if (activeTab === 'archived') return threads.filter((t) => t.isArchived);
    // Backend getThreads already filters isArchived=false.
    return threads;
  }, [activeTab, threads]);

  useEffect(() => {
    if (selectedThreadId) return;
    if (visibleThreads.length > 0) setSelectedThreadId(visibleThreads[0].id);
  }, [selectedThreadId, visibleThreads]);

  useEffect(() => {
    const ids = new Set<string>();
    for (const t of visibleThreads) {
      for (const pid of t.participantIds || []) ids.add(pid);
    }
    if (myProfileId) ids.add(myProfileId);

    const missing = Array.from(ids).filter((id) => !profileCache[id]);
    if (missing.length === 0) return;

    let cancelled = false;
    (async () => {
      const results: Record<string, ProfileSummary> = {};
      await Promise.all(
        missing.map(async (id) => {
          try {
            const res = await apiFetch<{ success: boolean; profile?: any }>(
              `/profile/${id}`,
              { auth: true },
            );
            if (res.success && res.profile) {
              results[id] = {
                id: res.profile.id,
                displayName: res.profile.displayName,
                avatarUrl: res.profile.avatarUrl,
                verificationLevel: res.profile.verificationLevel,
              };
            }
          } catch {
            // ignore per-id
          }
        }),
      );
      if (cancelled) return;
      if (Object.keys(results).length > 0) {
        setProfileCache((prev) => ({ ...prev, ...results }));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [visibleThreads, myProfileId, profileCache]);

  useEffect(() => {
    if (!selectedThreadId) return;
    const controller = new AbortController();
    setMessagesLoading(true);
    setMessagesError('');

    (async () => {
      try {
        const res = await apiFetch<{ success: boolean; messages: Message[]; error?: string }>(
          `/inmail/threads/${selectedThreadId}/messages`,
          {
            auth: true,
            query: { limit: 50, offset: 0 },
            signal: controller.signal,
          },
        );
        if (!res.success) {
          setMessages([]);
          setMessagesError(res.error || 'Failed to load messages');
          return;
        }
        const msgList = res.messages || [];
        // API returns newest first; UI expects oldest first.
        setMessages([...msgList].reverse());
      } catch (e: any) {
        if (e?.name === 'AbortError') return;
        if (e instanceof ApiError) {
          setMessagesError(e.message);
        } else {
          setMessagesError('Failed to load messages');
        }
      } finally {
        setMessagesLoading(false);
      }
    })();

    return () => controller.abort();
  }, [selectedThreadId]);

  useEffect(() => {
    if (!selectedThreadId || !myProfileId) return;
    const unread = messages.filter((m) => !m.isRead && m.senderProfileId !== myProfileId);
    if (unread.length === 0) return;
    let cancelled = false;
    (async () => {
      await Promise.all(
        unread.map(async (m) => {
          try {
            await apiFetch<{ success: boolean }>(`/inmail/messages/${m.id}/read`, {
              method: 'POST',
              auth: true,
            });
          } catch {
            // ignore
          }
        }),
      );
      if (cancelled) return;
      setMessages((prev) =>
        prev.map((m) =>
          unread.some((u) => u.id === m.id)
            ? { ...m, isRead: true, readAt: new Date().toISOString() }
            : m,
        ),
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [messages, myProfileId, selectedThreadId]);

  const getVerificationBadge = (level: string) => {
    switch (level) {
      case 'voter_verified':
        return { icon: '✓', label: 'Voter', color: 'success' };
      case 'council_member':
        return { icon: '🛡️', label: 'Council', color: 'warning' };
      case 'authority':
        return { icon: '🏛️', label: 'Authority', color: 'authority' };
      default:
        return { icon: '🟢', label: 'User', color: 'default' };
    }
  };

  const selectedThread = useMemo(
    () => visibleThreads.find((t) => t.id === selectedThreadId) || null,
    [visibleThreads, selectedThreadId],
  );

  const selectedParticipants = useMemo(() => {
    if (!selectedThread) return [];
    return selectedThread.participantIds || [];
  }, [selectedThread]);

  const selectedOtherParticipantId = useMemo(() => {
    if (!myProfileId) return null;
    return selectedParticipants.find((id) => id !== myProfileId) || null;
  }, [selectedParticipants, myProfileId]);

  const selectedOtherProfile = selectedOtherParticipantId
    ? profileCache[selectedOtherParticipantId]
    : null;

  async function handleSendMessage() {
    if (!messageText.trim() || !selectedThreadId) return;
    setSending(true);
    try {
      const content = messageText.trim();
      await apiFetch<{ success: boolean; message?: any; error?: string }>(
        `/inmail/threads/${selectedThreadId}/messages`,
        {
          method: 'POST',
          auth: true,
          body: { content, messageType: 'text' },
        },
      );

      setMessageText('');
      // reload messages (simple + consistent)
      const res = await apiFetch<{ success: boolean; messages: Message[] }>(
        `/inmail/threads/${selectedThreadId}/messages`,
        { auth: true, query: { limit: 50, offset: 0 } },
      );
      const msgList = res.messages || [];
      setMessages([...msgList].reverse());
    } catch (e: any) {
      if (e instanceof ApiError && e.status === 401) {
        router.push('/login');
        return;
      }

      if (e instanceof ApiError) {
        setMessagesError(e.message);
      } else {
        setMessagesError('Failed to send message');
      }
    } finally {
      setSending(false);
    }
  }

  async function handleArchiveThread() {
    if (!selectedThreadId) return;
    try {
      await apiFetch<{ success: boolean }>(
        `/inmail/threads/${selectedThreadId}/archive`,
        { method: 'POST', auth: true },
      );
      setThreads((prev) => prev.filter((t) => t.id !== selectedThreadId));
      setSelectedThreadId(null);
    } catch (e: any) {
      if (e instanceof ApiError && e.status === 401) {
        router.push('/login');
      }
    }
  }

  return (
    <main className={styles.container}>
      <div className={styles.inmailLayout}>
        {/* Sidebar */}
        <aside className={styles.sidebar}>
          <div className={styles.sidebarHeader}>
            <h2 className={styles.sidebarTitle}>💬 InMail</h2>
            <Link href="/inmail/compose" className={styles.composeButton}>
              Compose
            </Link>
          </div>

          {/* Search */}
          <div className={styles.searchSection}>
            <Input
              placeholder="Search messages..."
              leftIcon={<span aria-hidden>🔍</span>}
            />
          </div>

          {/* Tabs */}
          <div className={styles.tabs}>
            <button
              className={`${styles.tab} ${activeTab === 'inbox' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('inbox')}
            >
              📥 Inbox
            </button>
            <button
              className={`${styles.tab} ${activeTab === 'sent' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('sent')}
            >
              📤 Sent
            </button>
            <button
              className={`${styles.tab} ${activeTab === 'archived' ? styles.tabActive : ''}`}
              onClick={() => setActiveTab('archived')}
            >
              📁 Archived
            </button>
          </div>

          {/* Contacts List */}
          <div className={styles.contactsList}>
            {threadsLoading && (
              <div className={styles.infoBox}>
                <div className={styles.infoIcon}>ℹ️</div>
                <div className={styles.infoText}>Loading threads…</div>
              </div>
            )}

            {threadsError && (
              <div className={styles.infoBox}>
                <div className={styles.infoIcon}>⚠️</div>
                <div className={styles.infoText}>{threadsError}</div>
              </div>
            )}

            {visibleThreads.map((thread) => {
              const other = thread.participantIds.find((id) => id !== myProfileId) || null;
              const otherProfile = other ? profileCache[other] : null;
              const displayName = otherProfile?.displayName || (other ? 'Unknown' : 'Thread');
              const badge = getVerificationBadge(String(otherProfile?.verificationLevel || 'default'));
              return (
                <div
                  key={thread.id}
                  className={`${styles.contactItem} ${selectedThreadId === thread.id ? styles.contactItemActive : ''}`}
                  onClick={() => {
                    setSelectedThreadId(thread.id);
                    router.replace(`/inmail?threadId=${encodeURIComponent(thread.id)}`);
                  }}
                >
                  <div className={styles.contactAvatar}>
                    {displayName.charAt(0)}
                  </div>
                  <div className={styles.contactInfo}>
                    <div className={styles.contactHeader}>
                      <span className={styles.contactName}>{displayName}</span>
                      <span className={styles.contactTime}>{formatTime(thread.lastMessageAt) || formatTime(thread.createdAt)}</span>
                    </div>
                    <div className={styles.contactContext}>
                      {(thread.eoId || thread.listingId) ? '📄' : '💬'} {thread.subject || 'No subject'}
                      <span style={{ marginLeft: 8 }}>
                        <Badge variant={badge.color as any} size="sm">
                          {badge.icon} {badge.label}
                        </Badge>
                      </span>
                    </div>
                    <div className={styles.contactLastMessage}>
                      {thread.eoId ? `EO: ${thread.eoId}` : thread.listingId ? `Listing: ${thread.listingId}` : ''}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Info Banner */}
          <div className={styles.infoBox}>
            <div className={styles.infoIcon}>ℹ️</div>
            <div className={styles.infoText}>
              You can only message:
              <ul>
                <li>SURVA group members</li>
                <li>Verified accounts who responded to your posts</li>
              </ul>
            </div>
          </div>
        </aside>

        {/* Message Thread */}
        <div className={styles.messageArea}>
          {selectedThread ? (
            <>
              {/* Thread Header */}
              <div className={styles.threadHeader}>
                <div className={styles.threadInfo}>
                  <div className={styles.threadAvatar}>
                    {(selectedOtherProfile?.displayName || 'T').charAt(0)}
                  </div>
                  <div>
                    <div className={styles.threadName}>
                      {selectedOtherProfile?.displayName || 'Conversation'}
                      <Badge variant={getVerificationBadge(String(selectedOtherProfile?.verificationLevel || 'default')).color as any}>
                        {getVerificationBadge(String(selectedOtherProfile?.verificationLevel || 'default')).icon}{' '}
                        {getVerificationBadge(String(selectedOtherProfile?.verificationLevel || 'default')).label}
                      </Badge>
                    </div>
                    <div className={styles.threadContext}>
                      {(selectedThread.eoId || selectedThread.listingId) ? '📄' : '💬'} {selectedThread.subject || 'No subject'}
                    </div>
                  </div>
                </div>
                <div className={styles.threadActions}>
                  <button className={styles.iconButton} title="Archive" onClick={handleArchiveThread}>
                    📁
                  </button>
                  <button className={styles.iconButton} title="More">
                    ⋮
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className={styles.messagesContainer}>
                <div className={styles.messagesList}>
                  {messagesLoading && (
                    <div className={styles.infoBox}>
                      <div className={styles.infoIcon}>ℹ️</div>
                      <div className={styles.infoText}>Loading messages…</div>
                    </div>
                  )}

                  {messagesError && (
                    <div className={styles.infoBox}>
                      <div className={styles.infoIcon}>⚠️</div>
                      <div className={styles.infoText}>{messagesError}</div>
                    </div>
                  )}

                  {messages.map((message) => (
                    <div key={message.id}>
                      {message.messageType === 'payment_request' ? (
                        /* Payment Request Message */
                        <div className={styles.paymentMessage}>
                          <Card className={styles.paymentCard}>
                            <div className={styles.paymentHeader}>
                              <span className={styles.paymentIcon}>💳</span>
                              <span className={styles.paymentTitle}>Payment Request</span>
                              {Boolean(message.paymentAmount) && (
                                <Badge variant="success" size="sm">🔒 Escrow</Badge>
                              )}
                            </div>
                            <div className={styles.paymentDetails}>
                              <div className={styles.paymentAmount}>
                                {message.paymentCurrency || '$'}{message.paymentAmount}
                              </div>
                              <div className={styles.paymentDescription}>{message.paymentReason}</div>
                              <div className={styles.paymentFrom}>From: {profileCache[message.senderProfileId]?.displayName || message.senderProfileId}</div>
                            </div>
                            <div className={styles.paymentActions}>
                              <Button 
                                size="sm" 
                                onClick={() => {
                                  setSelectedPayment(message);
                                  setShowPaymentModal(true);
                                }}
                              >
                                Pay Now
                              </Button>
                              <Button size="sm" variant="ghost">Decline</Button>
                            </div>
                            <div className={styles.paymentTime}>{formatTime(message.createdAt)}</div>
                          </Card>
                        </div>
                      ) : (
                        /* Regular Message */
                        <div
                          className={`${styles.message} ${message.senderProfileId === myProfileId ? styles.messageOwn : styles.messageOther}`}
                        >
                          {message.senderProfileId !== myProfileId && (
                            <div className={styles.messageAvatar}>
                              {(profileCache[message.senderProfileId]?.displayName || 'U').charAt(0)}
                            </div>
                          )}
                          <div className={styles.messageBubble}>
                            {message.senderProfileId !== myProfileId && (
                              <div className={styles.messageSender}>{profileCache[message.senderProfileId]?.displayName || message.senderProfileId}</div>
                            )}
                            <div className={styles.messageContent}>{message.content}</div>
                            <div className={styles.messageTime}>{formatTime(message.createdAt)}</div>
                            {message.senderProfileId === myProfileId && (
                              <div className={styles.messageSignature}>
                                🔐 Signed
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Message Composer */}
              <div className={styles.composer}>
                <div className={styles.composerInfo}>
                  <span className={styles.composerIcon}>🔐</span>
                  <span className={styles.composerText}>
                    Messages are cryptographically signed and auditable
                  </span>
                </div>
                <div className={styles.composerInput}>
                  <textarea
                    className={styles.textarea}
                    placeholder="Type your message..."
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    rows={3}
                    maxLength={5000}
                  />
                  <div className={styles.composerActions}>
                    <span className={styles.charCount}>{messageText.length} / 5000</span>
                    <Button onClick={handleSendMessage} disabled={!messageText.trim() || sending} loading={sending}>
                      Send Message
                    </Button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>💬</div>
              <h3 className={styles.emptyTitle}>Select a conversation</h3>
              <p className={styles.emptyText}>
                Choose a contact from the sidebar to start messaging
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && selectedPayment && (
        <div className={styles.modalOverlay} onClick={() => setShowPaymentModal(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Complete Payment</h3>
              <button className={styles.modalClose} onClick={() => setShowPaymentModal(false)}>
                ✕
              </button>
            </div>

            <div className={styles.paymentModal}>
              {/* Payment Summary */}
              <div className={styles.paymentSummary}>
                <div className={styles.summaryRow}>
                  <span>Amount:</span>
                  <span className={styles.summaryAmount}>
                    {(selectedPayment.paymentCurrency || '$')}{selectedPayment.paymentAmount}
                  </span>
                </div>
                <div className={styles.summaryRow}>
                  <span>To:</span>
                  <span>{profileCache[selectedPayment.senderProfileId]?.displayName || selectedPayment.senderProfileId}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>For:</span>
                  <span>{selectedPayment.paymentReason || 'Payment request'}</span>
                </div>
              </div>

              {/* ZK Proof Section */}
              <div className={styles.zkProofSection}>
                <div className={styles.zkIcon}>🔐</div>
                <div className={styles.zkInfo}>
                  <div className={styles.zkTitle}>Zero-Knowledge Proof</div>
                  <div className={styles.zkDescription}>
                    Your payment will be verified using ZK proofs. Your balance and history remain private.
                  </div>
                </div>
              </div>

              {/* Escrow Option */}
              {Boolean(selectedPayment.paymentAmount) && (
                <div className={styles.escrowInfo}>
                  <div className={styles.escrowIcon}>🔒</div>
                  <div>
                    <div className={styles.escrowTitle}>Escrow Protection Enabled</div>
                    <div className={styles.escrowDescription}>
                      Funds will be held until you confirm receipt. Auto-release in 7 days.
                    </div>
                  </div>
                </div>
              )}

              {/* Payment Method */}
              <div className={styles.paymentMethodSection}>
                <label className={styles.paymentMethodLabel}>Payment Method</label>
                <select className={styles.paymentMethodSelect}>
                  <option>💳 Credit Card (Stripe)</option>
                  <option>🔗 Crypto Wallet</option>
                </select>
              </div>

              {/* Actions */}
              <div className={styles.modalActions}>
                <Button variant="ghost" onClick={() => setShowPaymentModal(false)}>
                  Cancel
                </Button>
                <Button onClick={() => {
                  console.log('Processing payment...');
                  setShowPaymentModal(false);
                }}>
                  Confirm Payment
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
