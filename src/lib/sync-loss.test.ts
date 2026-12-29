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

describe('two people, one browser', () => {
  const rows: Record<string, Row> = {};
  let user: string | null;
  beforeEach(() => {
    for (const id of Object.keys(rows)) delete rows[id];
    user = 'ann';
    mockSupabase.supabase = {
      auth: { getSession: async () => ({ data: { session: user ? { user: { id: user } } : null } }) },
      from: () => ({
        select: () => ({ eq: (_: string, id: string) => ({ single: async () => {
          const seen = structuredClone(rows[id] ?? null);
          return seen ? { data: seen, error: null } : { data: null, error: { code: 'PGRST116', message: 'no rows' } };
        } }) }),
        upsert: async (v: any) => {
          if (writeFails) return { error: { message: 'network' } };
          rows[v.user_id] = { ...rows[v.user_id], ...structuredClone(v) };
          return { error: null };
        },
      }),
    };
  });
  /** A page load: the module starts anew, as it does in a browser */
  const page = async () => { vi.resetModules(); return import('./sync'); };
  const done = (id: string) => [...(rows[id]?.progress?.complete ?? [])].sort();

  it('the next person gets none of the ticks, and cannot take any away', async () => {
    const laptop = device();
    use(laptop);
    store().setComplete('a'); store().setComplete('b');
    let sync = await page();
    await sync.syncOnLogin();
    await sync.finishBeforeSignOut();
    user = null;
    expect(store().getProgress().complete).toEqual([]);

    user = 'ben';
    sync = await page();
    await sync.syncOnLogin();
    store().setComplete('a'); store().toggleComplete('a'); store().setComplete('c');
    await sync.finishBeforeSignOut();
    expect(done('ben')).toEqual(['c']);

    user = 'ann';
    await (await page()).syncOnLogin();
    expect(done('ann')).toEqual(['a', 'b']);
    expect(store().getProgress().complete.sort()).toEqual(['a', 'b']);
  });

  it('also when the first sign-in simply ran out', async () => {
    use(device());
    store().setComplete('a');
    await (await page()).syncOnLogin();
    user = null;
    store().setComplete('typed after it ran out');
    user = 'ben';
    await (await page()).syncOnLogin();
    expect(done('ben')).toEqual([]);
    user = 'ann';
    await (await page()).syncOnLogin();
    expect(done('ann')).toEqual(['a', 'typed after it ran out']);
  });

  it('ticks made while signed out go to whoever signs in', async () => {
    use(device());
    store().setComplete('a');
    user = 'ben';
    await (await page()).syncOnLogin();
    expect(done('ben')).toEqual(['a']);
  });

  it('a download still running in another tab does not put the ticks back after the sign-out', async () => {
    use(device());
    store().setComplete('a');
    const tab = await page();
    const other = await page();
    await tab.syncOnLogin();
    const single = async () => { await waiting; return { data: structuredClone(rows.ann), error: null }; };
    let arrive = () => {};
    const waiting = new Promise<void>(resolve => { arrive = resolve; });
    const { from } = mockSupabase.supabase;
    mockSupabase.supabase.from = () => ({ ...from(), select: () => ({ eq: () => ({ single }) }) });
    const late = other.pullAndMerge();
    await vi.advanceTimersByTimeAsync(0);
    mockSupabase.supabase.from = from;
    await tab.finishBeforeSignOut();
    user = null;
    arrive();
    await late;
    expect(store().getProgress().complete).toEqual([]);
    user = 'ben';
    await (await page()).syncOnLogin();
    expect(done('ben')).toEqual([]);
  });

  it('nor does one in the tab that signs out', async () => {
    use(device());
    store().setComplete('a');
    const sync = await page();
    await sync.syncOnLogin();
    let arrive = () => {};
    const { from } = mockSupabase.supabase;
    const waiting = new Promise<void>(resolve => { arrive = resolve; });
    mockSupabase.supabase.from = () => ({ ...from(), select: () => ({ eq: () => ({ single: async () => {
      await waiting;
      return { data: structuredClone(rows.ann), error: null };
    } }) }) });
    const out = sync.finishBeforeSignOut(1000);
    await vi.advanceTimersByTimeAsync(1100);
    expect(await out).toBe(false);
    arrive();
    await vi.advanceTimersByTimeAsync(0);
    expect(store().getProgress().complete).toEqual([]);
  });

  it('a sign-in that ran out: does not say that everything is in the account, and keeps the ticks for that person', async () => {
    use(device());
    const sync = await page();
    await sync.syncOnLogin();
    store().setComplete('a');
    user = null;
    expect(await sync.finishBeforeSignOut()).toBe(false);
    expect(store().getProgress().complete).toEqual([]);
    user = 'ann';
    await (await page()).syncOnLogin();
    expect(done('ann')).toEqual(['a']);
  });

  it('signs out here, also when the server cannot be reached or never answers', async () => {
    for (const signOut of [async () => ({ error: { message: 'network' } }), () => new Promise(() => {})]) {
      const laptop = device();
      use(laptop);
      // The real localStorage lists its keys
      Object.defineProperty(globalThis, 'localStorage', { value: new Proxy(laptop, {
        ownKeys: () => Object.keys(laptop.store),
        getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }),
      }), writable: true, configurable: true });
      laptop.setItem('sb-project-auth-token', '{}');
      laptop.setItem(KEY, '{}');
      mockSupabase.supabase.auth.signOut = signOut;
      const out = (await page()).forgetSignIn(1000);
      await vi.advanceTimersByTimeAsync(1100);
      await out;
      expect(Object.keys(laptop.store)).toEqual([KEY]);
    }
  });

  it('signing out sends the last tick first; if that fails it says so and the tick waits here', async () => {
    use(device());
    let sync = await page();
    await sync.syncOnLogin();
    store().setComplete('a');
    sync.queueSync();
    expect(await sync.finishBeforeSignOut()).toBe(true);
    expect(done('ann')).toEqual(['a']);

    sync = await page();
    await sync.syncOnLogin();
    store().setComplete('b');
    writeFails = true;
    expect(await sync.finishBeforeSignOut()).toBe(false);
    writeFails = false;
    user = null;
    expect(store().getProgress().complete).toEqual([]);
    user = 'ann';
    await (await page()).syncOnLogin();
    expect(done('ann')).toEqual(['a', 'b']);
  });
});
