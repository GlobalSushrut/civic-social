// Offline-first queue using IndexedDB
// Stores EO submissions when offline, syncs when online

const DB_NAME = 'civic_offline';
const STORE_NAME = 'pending_eos';
const DB_VERSION = 1;

export type PendingEO = {
  id: string;
  kind: 'help' | 'issue' | 'event' | 'trust';
  title: string;
  category: string;
  distanceKm: number;
  mediaKeys?: string[];
  timestamp: number;
  retries: number;
};

let db: IDBDatabase | null = null;

async function openDB(): Promise<IDBDatabase> {
  if (db) return db;
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      db = req.result;
      resolve(db);
    };
    req.onupgradeneeded = (e: any) => {
      const d = e.target.result as IDBDatabase;
      if (!d.objectStoreNames.contains(STORE_NAME)) {
        d.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
}

export async function queueEO(eo: Omit<PendingEO, 'id' | 'timestamp' | 'retries'>) {
  const d = await openDB();
  const item: PendingEO = { ...eo, id: `pending_${Date.now()}`, timestamp: Date.now(), retries: 0 };
  return new Promise<string>((resolve, reject) => {
    const tx = d.transaction(STORE_NAME, 'readwrite');
    const req = tx.objectStore(STORE_NAME).add(item);
    req.onsuccess = () => resolve(item.id);
    req.onerror = () => reject(req.error);
  });
}

export async function getPendingEOs(): Promise<PendingEO[]> {
  const d = await openDB();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

export async function removePendingEO(id: string) {
  const d = await openDB();
  return new Promise<void>((resolve, reject) => {
    const tx = d.transaction(STORE_NAME, 'readwrite');
    const req = tx.objectStore(STORE_NAME).delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

export async function incrementRetries(id: string) {
  const d = await openDB();
  return new Promise<void>((resolve, reject) => {
    const tx = d.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      const item = getReq.result as PendingEO | undefined;
      if (item) {
        item.retries += 1;
        store.put(item);
      }
      resolve();
    };
    getReq.onerror = () => reject(getReq.error);
  });
}

export async function syncPendingEOs(apiBase: string) {
  const pending = await getPendingEOs();
  const results: { id: string; success: boolean; serverId?: string }[] = [];
  for (const eo of pending) {
    try {
      const res = await fetch(`${apiBase}/eo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: eo.kind, title: eo.title, category: eo.category, distanceKm: eo.distanceKm }),
      });
      if (res.ok) {
        const data = await res.json();
        await removePendingEO(eo.id);
        results.push({ id: eo.id, success: true, serverId: data.id });
      } else {
        await incrementRetries(eo.id);
        results.push({ id: eo.id, success: false });
      }
    } catch {
      await incrementRetries(eo.id);
      results.push({ id: eo.id, success: false });
    }
  }
  return results;
}
