// Sync worker: periodically syncs pending EOs when online
import { syncPendingEOs } from './offlineQueue';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '/api';
const SYNC_INTERVAL_MS = 30000; // 30s

let intervalId: NodeJS.Timeout | null = null;

export function startSyncWorker() {
  if (intervalId) return;
  if (typeof window === 'undefined') return; // SSR guard
  
  intervalId = setInterval(async () => {
    if (!navigator.onLine) return;
    try {
      const results = await syncPendingEOs(API_BASE);
      if (results.length > 0) {
        console.log('[SyncWorker] Synced', results.filter(r => r.success).length, 'of', results.length, 'pending EOs');
      }
    } catch (err) {
      console.error('[SyncWorker] Sync error:', err);
    }
  }, SYNC_INTERVAL_MS);

  // Also sync on online event
  window.addEventListener('online', () => {
    console.log('[SyncWorker] Online detected, syncing...');
    syncPendingEOs(API_BASE).catch(console.error);
  });
}

export function stopSyncWorker() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}
