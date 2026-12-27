// The ways a learner could lose progress: tab closed halfway, two devices, an old save, a failed
// download, changed content under a save. Two devices share one fake cloud row.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mockSupabase = vi.hoisted(() => ({ supabase: null as any, isSupabaseConfigured: true }));
vi.mock('./supabase', () => mockSupabase);

import { pullAndMerge, queueSync, syncOnLogin, loadCustomContent, saveCustomContent } from './sync';
import { createProgressStore } from '../utils/progress';
import { addProgress, asProgress, replaceProgress } from '../utils/progressState';
import { emptyCustomContent } from '../types/custom-content';

const KEY = 'eee-progress-v2';
type Row = Record<string, any> | null;
let row: Row;
let readFails: boolean;
let writeFails: boolean;
let duringRead: (() => void) | null;

function device(initial?: unknown) {
  const store: Record<string, string> = {};
  if (initial !== undefined) store[KEY] = typeof initial === 'string' ? initial : JSON.stringify(initial);
  return {
    store,
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => { store[k] = v; },
    removeItem: (k: string) => { delete store[k]; },
  };
}
const use = (d: ReturnType<typeof device>) =>
  Object.defineProperty(globalThis, 'localStorage', { value: d, writable: true, configurable: true });
const saved = (d: ReturnType<typeof device>) => JSON.parse(d.store[KEY]);
const store = () => createProgressStore(KEY, 'local');
const upload = async () => { queueSync(); await vi.advanceTimersByTimeAsync(1500); };

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-01-01T10:00:00Z'));
  vi.spyOn(console, 'log').mockImplementation(() => {});
  row = null; readFails = false; writeFails = false; duringRead = null;
  mockSupabase.supabase = {
    auth: { getSession: async () => ({ data: { session: { user: { id: 'u1' } } } }) },
    from: () => ({
      select: () => ({ eq: () => ({ single: async () => {
        const seen = row ? structuredClone(row) : null;
        duringRead?.();
        if (readFails) return { data: null, error: { code: '500', message: 'network' } };
        return seen ? { data: seen, error: null } : { data: null, error: { code: 'PGRST116', message: 'no rows' } };
      } }) }),
      upsert: async (v: any) => {
        if (writeFails) return { error: { message: 'network' } };
        row = { ...(row ?? {}), ...structuredClone(v) };
        return { error: null };
      },
    }),
  };
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

describe('progress is never lost', () => {
  it('tab closed before the upload: the tick survives the next page load', async () => {
    row = { progress: { complete: ['a'], important: [] } };
    const d = device({ complete: ['a', 'b'], important: [] }); use(d);
    await pullAndMerge();
    expect(saved(d).complete).toEqual(['a', 'b']);
    expect(row!.progress.complete).toEqual(['a', 'b']);
  });

  it('upload failed: the tick survives and goes up later', async () => {
    row = { progress: { complete: [], important: [] } };
    const d = device(); use(d);
    writeFails = true;
    store().toggleComplete('a'); await upload();
    writeFails = false;
    await pullAndMerge();
    expect(saved(d).complete).toEqual(['a']);
    expect(row!.progress.complete).toEqual(['a']);
  });

  it('signing in while the download fails does not overwrite the cloud copy', async () => {
    row = { progress: { complete: ['a', 'b', 'c'], important: ['x'] } };
    use(device({ complete: ['old'], important: [] }));
    readFails = true;
    await syncOnLogin();
    expect(row!.progress.complete).toEqual(['a', 'b', 'c']);
    readFails = false;
    await syncOnLogin();
    expect([...row!.progress.complete].sort()).toEqual(['a', 'b', 'c', 'old']);
  });

  it('two devices: a stale one does not wipe the other one\'s ticks', async () => {
    const a = device(), b = device();
    use(a); store().toggleComplete('from-a'); await upload();
    use(b); store().toggleComplete('from-b'); await upload();
    expect([...row!.progress.complete].sort()).toEqual(['from-a', 'from-b']);
    use(a); await pullAndMerge();
    expect([...saved(a).complete].sort()).toEqual(['from-a', 'from-b']);
  });

  it('two devices: an untick is not undone by an old copy, and a later tick wins', async () => {
    const a = device(), b = device();
    use(a); store().toggleComplete('t'); await upload();
    use(b); await pullAndMerge();
    use(a); store().toggleComplete('t'); await upload();
    use(b); store().toggleImportant('other'); await upload();
    expect(row!.progress.complete).toEqual([]);
    expect(saved(b).complete).toEqual([]);
    store().toggleComplete('t'); await upload();
    use(a); await pullAndMerge();
    expect(saved(a).complete).toEqual(['t']);
    expect(saved(a).important).toEqual(['other']);
  });

  it('a device whose clock is behind can still change an item', async () => {
    const a = device(), b = device();
    use(a); store().toggleComplete('t'); await upload();
    vi.setSystemTime(new Date('2025-01-01T00:00:00Z'));
    use(b); await pullAndMerge();
    store().toggleComplete('t'); await upload();
    use(a); await pullAndMerge();
    expect(saved(a).complete).toEqual([]);
  });

  it('a tick made while the download is running is kept', async () => {
    row = { progress: { complete: ['a'], important: [] } };
    const d = device(); use(d);
    duringRead = () => { duringRead = null; store().toggleComplete('meanwhile'); };
    await pullAndMerge();
    expect([...saved(d).complete].sort()).toEqual(['a', 'meanwhile']);
  });

  it('an old save without times merges, and fields this version does not know survive', async () => {
    row = { progress: { complete: ['a'], important: [], streak: 7 } };
    const d = device({ complete: ['b'], important: ['i'], note: 'keep' }); use(d);
    await pullAndMerge();
    store().toggleComplete('c'); await upload();
    for (const p of [saved(d), row!.progress]) {
      expect([...p.complete].sort()).toEqual(['a', 'b', 'c']);
      expect(p).toMatchObject({ important: ['i'], streak: 7, note: 'keep' });
    }
  });

  it('a save for a concept the site no longer has is kept', async () => {
    const d = device({ complete: ['removed-topic:gone'], important: [] }); use(d);
    store().toggleComplete('new'); await upload(); await pullAndMerge();
    expect(saved(d).complete).toEqual(['removed-topic:gone', 'new']);
  });

  it('a damaged save is set aside, not thrown away', async () => {
    const d = device('{"complete":["a","b"'); use(d);
    store().toggleComplete('c');
    expect(saved(d).complete).toEqual(['c']);
    expect(d.store[`${KEY}-damaged`]).toBe('{"complete":["a","b"');
  });

  it('a database row that only has the default empty progress does not empty the device', async () => {
    row = { progress: {} };
    const d = device({ complete: ['a'], important: ['i'] }); use(d);
    await pullAndMerge();
    expect(saved(d)).toMatchObject({ complete: ['a'], important: ['i'] });
    expect(row!.progress).toMatchObject({ complete: ['a'], important: ['i'] });
  });

  it('page load settles: the second load finds nothing new', async () => {
    row = { progress: { complete: ['b'], important: [] } };
    use(device({ complete: ['a'], important: [] }));
    expect(await pullAndMerge()).toBe(true);
    expect(await pullAndMerge()).toBe(false);
  });
});

describe('importing a file, and devices on the older site version', () => {
  it('"replace" holds after a sync, on both devices', async () => {
    const a = device(), b = device();
    use(a); store().toggleComplete('old'); await upload();
    use(b); await pullAndMerge();
    use(a);
    a.setItem(KEY, JSON.stringify(replaceProgress(saved(a), asProgress({ complete: ['new'], important: [] }))));
    await upload();
    use(b); await pullAndMerge();
    expect(saved(a).complete).toEqual(['new']);
    expect(saved(b).complete).toEqual(['new']);
  });

  it('"merge" adds an item from the file even if it was unticked since', async () => {
    const d = device(); use(d);
    store().toggleComplete('t');
    const file = asProgress(saved(d));
    store().toggleComplete('t');
    expect(addProgress(saved(d), file).complete).toEqual(['t']);
  });

  it('an older version edits the lists only: its change still counts', async () => {
    const a = device(), b = device();
    use(a); store().toggleComplete('t'); store().toggleComplete('u'); await upload();
    use(b); await pullAndMerge();
    b.setItem(KEY, JSON.stringify({ ...saved(b), complete: ['u', 'v'] })); // unticks t, ticks v, leaves the times alone
    await pullAndMerge();
    use(a); await pullAndMerge();
    expect([...saved(a).complete].sort()).toEqual(['u', 'v']);
  });
});

describe('custom tracks and notes are never lost', () => {
  it('a save after a failed download is refused instead of wiping everything', async () => {
    row = { custom_content: { tracks: { mine: { meta: { title: 'Mine' } } }, concepts: {}, conceptNotes: { k: 'note' } } };
    use(device());
    readFails = true;
    const content = await loadCustomContent();
    readFails = false;
    content.conceptNotes!['new'] = 'text';
    expect(await saveCustomContent(content)).toBe(false);
    expect(row!.custom_content.tracks.mine).toBeDefined();
    expect(row!.custom_content.conceptNotes).toEqual({ k: 'note' });
    expect(emptyCustomContent.conceptNotes).toEqual({});
  });

  it('a new user can still save', async () => {
    use(device());
    const content = await loadCustomContent();
    content.conceptNotes!['new'] = 'text';
    expect(await saveCustomContent(content)).toBe(true);
    expect(row!.custom_content.conceptNotes).toEqual({ new: 'text' });
  });
});
