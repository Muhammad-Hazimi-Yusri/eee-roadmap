/**
 * A second copy of the drafts, in IndexedDB.
 *
 * Browsers write localStorage to the disk in batches: when the whole browser is killed, or the battery dies, the last
 * minute of typing is not there yet. IndexedDB is asked to write at once. Drafts are still read from localStorage;
 * this copy is only used when localStorage turns out to have missed something.
 */
const DATABASE = 'eee-drafts';
const STORE = 'drafts';

const opened = (request: IDBOpenDBRequest): Promise<IDBDatabase> => new Promise((resolve, reject) => {
  request.onupgradeneeded = () => request.result.createObjectStore(STORE);
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

async function inStore<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  const database = await opened(indexedDB.open(DATABASE, 1));
  try {
    return await new Promise<T | undefined>((resolve, reject) => {
      const transaction = database.transaction(STORE, mode, { durability: 'strict' });
      const request = work(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(request ? request.result : undefined);
      transaction.onabort = transaction.onerror = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

/** Newest text per draft still to be written; null removes the draft */
const waiting = new Map<string, string | null>();
let writing = false;

/** Copy a draft, or remove its copy. While one write is on its way, only the newest text waits for the next. */
export function backUpDraft(id: string, text: string | null): void {
  if (typeof indexedDB === 'undefined') return;
  waiting.set(id, text);
  if (!writing) void writeWaiting();
}

async function writeWaiting(): Promise<void> {
  writing = true;
  try {
    while (waiting.size) {
      const now = [...waiting];
      waiting.clear();
      await inStore('readwrite', store => {
        for (const [id, text] of now) {
          if (text === null) store.delete(id);
          else store.put(text, id);
        }
      });
    }
  } catch { /* private mode, or no room: localStorage still has the drafts */ } finally {
    writing = false;
  }
}

/** All copies, as they were written */
export async function readBackup(): Promise<string[]> {
  if (typeof indexedDB === 'undefined') return [];
  try {
    return (await inStore('readonly', store => store.getAll() as IDBRequest<string[]>)) ?? [];
  } catch {
    return [];
  }
}
