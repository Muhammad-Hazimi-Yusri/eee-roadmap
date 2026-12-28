/**
 * Drafts: what someone is typing, kept on this device until it is really saved.
 *
 * - Every change is written at once, so a closed tab or a crash costs at most the last keystroke.
 * - Each editor writes its own entry. Two tabs never write over each other, even on the same note.
 * - Continuing an older draft starts a new entry; the older one stays until the new one is saved.
 * - A draft goes away only when it was saved, when the user discards it, or as the oldest beyond MAX_DRAFTS
 *   or MAX_CHARS. The size limit leaves room for the rest of the site, such as the user's progress.
 * - A draft remembers which saved version it started from, so an old draft is never put over a newer version.
 * - localStorage reaches the disk late, so each draft also has a copy in IndexedDB (see draftBackup.ts).
 */
import { backUpDraft, readBackup } from './draftBackup';

export const MAX_DRAFTS = 30;
export const MAX_CHARS = 2_000_000;
const PREFIX = 'eee-draft:';
/** When a draft was last written or removed here. A copy in IndexedDB that is newer never reached localStorage. */
const LAST_CHANGE = 'eee-drafts-changed';

export type DraftKind = 'note' | 'track';

export interface Draft<T = unknown> {
  id: string;
  kind: DraftKind;
  /** What it belongs to: a note key, a track slug, or 'new' for a track that was never saved */
  target: string;
  label: string;
  value: T;
  /** Fingerprint of the saved version this text started from */
  base: string;
  saved: number;
  /** The draft this one continues, as it was at that moment */
  from?: { id: string; saved: number };
  /** Account it was typed under; null when signed out */
  owner: string | null;
  /** A saved version the user chose to replace, kept in case they want it back */
  replaced?: boolean;
}

export interface DraftSession<T> {
  /** Id of the entry on this device: the draft being continued, until the first change */
  readonly id: string | null;
  /** When the text was last stored on this device, or null if nothing has been typed yet */
  readonly saved: number | null;
  /** True while the latest text could not be stored (storage full or blocked) */
  readonly failed: boolean;
  /** Store the text. Returns false if the device refused. */
  save: (value: T, label?: string) => boolean;
  /** The text reached the account, or the user discarded it: remove this draft and the ones it continued */
  finish: () => void;
}

type NewDraft = Pick<Draft, 'kind' | 'target' | 'label' | 'base' | 'owner'>;

function getStorage(): Storage | null {
  try {
    return localStorage;
  } catch {
    return null;
  }
}

/** A short text that is the same for the same content, whatever the order of an object's keys. */
export function fingerprint(value: unknown): string {
  const text = JSON.stringify(value ?? null, (_key, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : v);
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${text.length}-${(h2 >>> 0).toString(36)}${(h1 >>> 0).toString(36)}`;
}

function readAll(storage: Storage): Draft[] {
  const drafts: Draft[] = [];
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (!key?.startsWith(PREFIX)) continue;
    try {
      const draft = JSON.parse(storage.getItem(key) ?? '') as Draft;
      if (draft && typeof draft.saved === 'number' && PREFIX + draft.id === key) drafts.push(draft);
    } catch { /* unreadable: leave it where it is */ }
  }
  return drafts.sort((a, b) => b.saved - a.saved);
}

/** Drafts whose text lives on, unchanged, in a newer draft */
function continued(drafts: Draft[]): Set<Draft> {
  return new Set(drafts.filter(d => drafts.some(n => n.from?.id === d.id && n.from.saved === d.saved)));
}

/** Drafts the user can still continue, newest first */
export function listDrafts<T = unknown>(
  kind: DraftKind, owner: string | null, isWanted: (target: string) => boolean = () => true,
): Draft<T>[] {
  const storage = getStorage();
  if (!storage) return [];
  const all = readAll(storage);
  const hidden = continued(all);
  return all.filter(d => !hidden.has(d) && d.kind === kind && isWanted(d.target)
    && (d.owner === null || d.owner === owner)) as Draft<T>[];
}

/** While signed out: are there drafts that belong to an account? They are not shown, but not lost either. */
export function hasLockedDrafts(kind: DraftKind, owner: string | null, isWanted: (target: string) => boolean = () => true): boolean {
  const storage = getStorage();
  return owner === null && !!storage && readAll(storage).some(d => d.owner !== null && d.kind === kind && isWanted(d.target));
}

export function getDraft<T = unknown>(id: string): Draft<T> | null {
  const storage = getStorage();
  return storage ? (readAll(storage).find(d => d.id === id) as Draft<T> | undefined) ?? null : null;
}

/** Remove a draft and the ones it continued, unless those were changed since (another tab is still typing). */
export function removeDraft(id: string): void {
  const storage = getStorage();
  if (!storage) return;
  const all = readAll(storage);
  let draft = all.find(d => d.id === id);
  noteChange(storage, Date.now());
  while (draft) {
    forget(storage, draft.id);
    const from: Draft['from'] = draft.from;
    draft = from && all.find(d => d.id === from.id && d.saved === from.saved);
  }
}

/** Drafts this page saved or discarded */
const gone = new Set<string>();

function forget(storage: Storage, id: string): void {
  gone.add(id);
  storage.removeItem(PREFIX + id);
  backUpDraft(id, null);
}

/** When a draft last changed here. A time still to come says nothing: the clock was ahead then. */
function lastChange(storage: Storage): number {
  const at = Number(storage.getItem(LAST_CHANGE)) || 0;
  return at > Date.now() ? 0 : at;
}

function noteChange(storage: Storage, at: number): void {
  try {
    storage.setItem(LAST_CHANGE, String(Math.max(at, lastChange(storage))));
  } catch { /* full: at worst a draft that was finished is offered once more */ }
}

function write(storage: Storage, draft: Draft): boolean {
  const key = PREFIX + draft.id;
  const text = JSON.stringify(draft);
  const others = () => readAll(storage).filter(d => d.id !== draft.id);
  const store = () => {
    storage.setItem(key, text);
    noteChange(storage, draft.saved);
    backUpDraft(draft.id, text);
    return true;
  };
  try {
    if (storage.getItem(key) === null) {
      let count = 1;
      let size = text.length;
      // Drafts the user can still open come first. Older copies of a draft that was continued get the room that is
      // left, so coming back to one draft many times never pushes out another.
      const all = others();
      const spent = continued([...all, draft]);
      for (const other of [...all.filter(d => !spent.has(d)), ...all.filter(d => spent.has(d))]) {
        size += storage.getItem(PREFIX + other.id)?.length ?? 0;
        if (++count > MAX_DRAFTS || size > MAX_CHARS) forget(storage, other.id);
      }
    }
    return store();
  } catch { /* full: make room below */ }
  // Only drafts whose text lives on in a newer one may go. A failed write leaves the previous text in place.
  try {
    for (const old of continued([...others(), draft])) forget(storage, old.id);
    return store();
  } catch {
    return false;
  }
}

/**
 * Bring back drafts that localStorage lost because the browser was killed before it wrote them to the disk.
 * Wait for this before listing drafts. A slow or stuck database doesn't hold up the page: what it has comes back later.
 */
export function restoreDrafts(patience = 3000): Promise<void> {
  return (restored ??= Promise.race([bringBack(), new Promise<void>(resolve => { setTimeout(resolve, patience); })]));
}
let restored: Promise<void> | null = null;

async function bringBack(): Promise<void> {
  const storage = getStorage();
  if (!storage) return;
  const changedBefore = lastChange(storage);
  for (const text of await readBackup()) {
    try {
      const draft = JSON.parse(text) as Draft;
      if (gone.has(draft.id)) continue;
      const here = storage.getItem(PREFIX + draft.id);
      const known = here ? (JSON.parse(here) as Draft).saved : changedBefore;
      if (draft.saved > known) storage.setItem(PREFIX + draft.id, text);
      else if (!here) backUpDraft(draft.id, null); // finished or discarded since
    } catch { /* unreadable, or no room: the copy stays where it is */ }
  }
}

const newId = (): string => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

/** Keep a saved version that the user chose to replace. Returns false if this device refused: then don't replace it. */
export function keepReplaced(draft: NewDraft & { value: unknown }): boolean {
  const storage = getStorage();
  return !!storage && write(storage, { ...draft, id: newId(), saved: Date.now(), replaced: true });
}

/** What the drafts of one kind belong to got another name: file them under the new one */
export function renameDraftTargets(kind: DraftKind, rename: (target: string) => string): void {
  const storage = getStorage();
  if (!storage) return;
  for (const draft of readAll(storage)) {
    const target = draft.kind === kind ? rename(draft.target) : draft.target;
    if (target !== draft.target) write(storage, { ...draft, target });
  }
}

/** Start an editor. Nothing is stored until the first change. Pass `from` to continue a draft. */
export function startDraft<T>(draft: NewDraft, from: Draft<T> | null = null): DraftSession<T> {
  let id: string | null = null;
  let saved: number | null = from?.saved ?? null;
  let label = draft.label;
  let failed = false;
  let finished = false;

  return {
    get id() { return id ?? from?.id ?? null; },
    get saved() { return saved; },
    get failed() { return failed; },
    save(value, newLabel) {
      if (finished) return true;
      const storage = getStorage();
      label = newLabel ?? label;
      const entry: Draft<T> = {
        ...draft, label, value,
        id: id ?? newId(),
        saved: Math.max(Date.now(), (saved ?? 0) + 1),
        ...(from && { from: { id: from.id, saved: from.saved } }),
      };
      failed = !storage || !write(storage, entry);
      if (!failed) {
        id = entry.id;
        saved = entry.saved;
      }
      return !failed;
    },
    finish() {
      finished = true;
      failed = false;
      const last = id ?? from?.id;
      if (last) removeDraft(last);
    },
  };
}
