'use client';
import { useEffect } from 'react';
import { startSyncWorker } from '../lib/syncWorker';

export default function SyncWorkerInit() {
  useEffect(() => {
    startSyncWorker();
    console.log('[SyncWorkerInit] Offline sync worker started');
  }, []);
  return null;
}
