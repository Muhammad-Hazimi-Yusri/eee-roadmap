import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  MAX_CHARS, MAX_DRAFTS, fingerprint, getDraft, hasLockedDrafts, keepReplaced, listDrafts, removeDraft, renameDraftTargets, startDraft,
} from './drafts';

// The copy in IndexedDB, as another run of the browser would find it
const backup = vi.hoisted(() => new Map<string, string>());
vi.mock('./draftBackup', () => ({
  backUpDraft: (id: string, text: string | null) => { if (text === null) backup.delete(id); else backup.set(id, text); },
  readBackup: async () => [...backup.values()],
}));

let store: Map<string, string>;
let room: number;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-01-01T10:00:00Z'));
  store = new Map();
  backup.clear();
  room = Infinity;
  const storage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      const others = [...store].reduce((n, [key, value]) => (key === k ? n : n + value.length), 0);
      if (others + v.length > room) throw new DOMException('full', 'QuotaExceededError');
      store.set(k, v);
    },
    removeItem: (k: string) => { store.delete(k); },
    key: (i: number) => [...store.keys()][i] ?? null,
    get length() { return store.size; },
  };
  Object.defineProperty(globalThis, 'localStorage', { value: storage, writable: true, configurable: true });
});
afterEach(() => { vi.useRealTimers(); });

const note = { kind: 'note' as const, target: 't/topic/Name', label: 'Name', base: fingerprint(''), owner: 'u1' };
const entries = () => [...store.keys()].filter(key => key.startsWith('eee-draft:')).length;
const texts = (owner: string | null = 'u1') => listDrafts<string>('note', owner).map(d => d.value);

describe('drafts', () => {
  it('stores nothing until something is typed, then every change', () => {
    const s = startDraft<string>(note);
    expect(entries()).toBe(0);
    s.save('H'); s.save('He'); s.save('Hel');
    expect(texts()).toEqual(['Hel']);
    expect(entries()).toBe(1);
  });

  it('two tabs on one note keep two drafts', () => {
    const a = startDraft<string>(note);
    const b = startDraft<string>(note);
    a.save('from tab one'); b.save('from tab two'); a.save('from tab one, more');
    expect(texts().sort()).toEqual(['from tab one, more', 'from tab two']);
  });

  it('continuing a draft shows one draft, and leaves the older entry until the save', () => {
    startDraft<string>(note).save('first half');
    const s = startDraft<string>(note, listDrafts<string>('note', 'u1')[0]);
    s.save('first half, second half');
    expect(texts()).toEqual(['first half, second half']);
    expect(entries()).toBe(2);
    s.finish();
    expect(entries()).toBe(0);
  });

  it('a draft that another tab is still typing in survives when its continuation is saved', () => {
    const one = startDraft<string>(note);
    one.save('text');
    const two = startDraft<string>(note, listDrafts<string>('note', 'u1')[0]);
    two.save('text from two');
    one.save('text from one');
    two.finish();
    expect(texts()).toEqual(['text from one']);
  });

  it('a late keystroke after the save does not bring the draft back', () => {
    const s = startDraft<string>(note);
    s.save('a'); s.finish(); s.save('ab');
    expect(entries()).toBe(0);
  });

  it('a full storage keeps the previous text and says so', () => {
    const s = startDraft<string>(note);
    s.save('kept');
    room = 0;
    expect(s.save('kept and more')).toBe(false);
    expect(s.failed).toBe(true);
    expect(texts()).toEqual(['kept']);
    room = Infinity;
    expect(s.save('kept and more')).toBe(true);
    expect(s.failed).toBe(false);
    expect(texts()).toEqual(['kept and more']);
  });

  it('a full storage makes room only by dropping text that lives on in a newer draft', () => {
    startDraft<string>({ ...note, target: 'other' }).save('someone else');
    startDraft<string>(note).save('x'.repeat(200));
    const s = startDraft<string>(note, listDrafts<string>('note', 'u1').find(d => d.target === note.target));
    s.save('x'.repeat(201));
    room = [...store.values()].reduce((n, v) => n + v.length, 0) + 10;
    expect(s.save('x'.repeat(300))).toBe(true);
    expect(texts().sort()).toEqual(['someone else', 'x'.repeat(300)]);
  });

  it(`keeps ${MAX_DRAFTS} drafts and drops the oldest beyond that`, () => {
    for (let i = 0; i <= MAX_DRAFTS; i++) {
      vi.advanceTimersByTime(1000);
      startDraft<string>({ ...note, target: `n${i}` }).save(`text ${i}`);
    }
    expect(texts()).toHaveLength(MAX_DRAFTS);
    expect(texts()).not.toContain('text 0');
    expect(texts()).toContain('text 1');
  });

  it('coming back to one draft many times never pushes out another', () => {
    startDraft<string>({ ...note, target: 'only copy' }).save('the only copy of another note');
    for (let visit = 0; visit < 3 * MAX_DRAFTS; visit++) {
      vi.advanceTimersByTime(1000);
      startDraft<string>(note, listDrafts<string>('note', 'u1', target => target === note.target)[0]).save(`visit ${visit}`);
    }
    expect(texts()).toEqual([`visit ${3 * MAX_DRAFTS - 1}`, 'the only copy of another note']);
    expect(entries()).toBeLessThanOrEqual(MAX_DRAFTS);
  });

  it('nor does a large draft with its own older copies', () => {
    startDraft<string>({ ...note, target: 'only copy' }).save('the only copy of another note');
    for (let visit = 0; visit < 12; visit++) {
      vi.advanceTimersByTime(1000);
      startDraft<string>(note, listDrafts<string>('note', 'u1', target => target === note.target)[0]).save(`${visit}`.padEnd(MAX_CHARS / 4, '.'));
    }
    expect(texts()).toContain('the only copy of another note');
    expect(texts()).toHaveLength(2);
  });

  it('drafts leave room for progress: the oldest go when all together are too large', () => {
    for (const name of ['old', 'mid', 'new']) {
      vi.advanceTimersByTime(1000);
      startDraft<string>({ ...note, target: name }).save(name + 'x'.repeat(MAX_CHARS * 0.45));
    }
    expect(texts().map(t => t.slice(0, 3))).toEqual(['new', 'mid']);
  });

  it('signed out, an account\'s draft is not shown but its existence is known', () => {
    startDraft<string>(note).save('mine');
    expect(texts(null)).toEqual([]);
    expect(hasLockedDrafts('note', null)).toBe(true);
    expect(hasLockedDrafts('note', 'u1')).toBe(false);
  });

  it('is not shown to another account, but a signed-out draft is shown after signing in', () => {
    startDraft<string>(note).save('mine');
    startDraft<string>({ ...note, owner: null }).save('typed signed out');
    expect(texts('u2')).toEqual(['typed signed out']);
    expect(texts('u1').sort()).toEqual(['mine', 'typed signed out']);
  });

  it('leaves an unreadable entry alone', () => {
    store.set('eee-draft:broken', '{"id":"broken","va');
    startDraft<string>(note).save('fine');
    expect(texts()).toEqual(['fine']);
    expect(store.has('eee-draft:broken')).toBe(true);
  });

  it('keeps a replaced version', () => {
    keepReplaced({ ...note, value: 'the other version' });
    expect(listDrafts('note', 'u1')[0]).toMatchObject({ replaced: true, value: 'the other version' });
  });

  it('says so when there is no room to keep a replaced version', () => {
    room = 100;
    expect(keepReplaced({ ...note, value: 'theirs'.repeat(100) })).toBe(false);
    room = Infinity;
    expect(keepReplaced({ ...note, value: 'theirs' })).toBe(true);
  });

  it('follows a track to its new name, and leaves the drafts of other tracks', () => {
    startDraft<string>({ ...note, target: 'new-1/intro/One' }).save('mine');
    startDraft<string>({ ...note, target: 'new-10/intro/One' }).save('another track');
    renameDraftTargets('note', target => target.replace(/^new-1\//, 'signals/'));
    expect(listDrafts('note', 'u1', target => target === 'signals/intro/One').map(d => d.value)).toEqual(['mine']);
    expect(listDrafts('note', 'u1', target => target === 'new-10/intro/One').map(d => d.value)).toEqual(['another track']);
  });

  it('discards one draft and not the others', () => {
    startDraft<string>(note).save('a');
    const b = startDraft<string>(note);
    b.save('b');
    removeDraft(b.id!);
    expect(texts()).toEqual(['a']);
    expect(getDraft(b.id!)).toBeNull();
  });
});

describe('fingerprint', () => {
  it('ignores the order of keys, as the database does not keep it', () => {
    expect(fingerprint({ a: 1, b: { c: [1, 2], d: 'x' } })).toBe(fingerprint({ b: { d: 'x', c: [1, 2] }, a: 1 }));
  });
  it('sees a change in text, order of a list, or a missing value', () => {
    expect(fingerprint('a')).not.toBe(fingerprint('b'));
    expect(fingerprint([1, 2])).not.toBe(fingerprint([2, 1]));
    expect(fingerprint(undefined)).not.toBe(fingerprint({}));
  });
});

describe('the browser was killed before localStorage reached the disk', () => {
  const nextStart = async () => {
    vi.resetModules();
    const again = await import('./drafts');
    await again.restoreDrafts();
  };

  it('brings back a draft that is missing, and the newer text of one that is behind', async () => {
    const one = startDraft<string>(note);
    one.save('Old text');
    const onDisk = new Map(store);
    vi.advanceTimersByTime(30_000);
    one.save('Old text, and half a minute more');
    startDraft<string>({ ...note, target: 'another' }).save('never reached the disk');
    store.clear();
    onDisk.forEach((value, key) => store.set(key, value));
    await nextStart();
    expect(texts().sort()).toEqual(['Old text, and half a minute more', 'never reached the disk']);
  });

  it('also after the clock had been ahead for a while', async () => {
    const now = Date.now();
    vi.setSystemTime(now + 3 * 86_400_000);
    startDraft<string>(note).save('typed with the wrong date');
    vi.setSystemTime(now);
    const onDisk = new Map(store);
    startDraft<string>({ ...note, target: 'another' }).save('never reached the disk');
    store.clear();
    onDisk.forEach((value, key) => store.set(key, value));
    await nextStart();
    expect(texts().sort()).toEqual(['never reached the disk', 'typed with the wrong date']);
  });

  it('does not bring back a draft that was saved or discarded', async () => {
    const one = startDraft<string>(note);
    one.save('text');
    const copy = new Map(backup);
    one.finish();
    copy.forEach((value, key) => backup.set(key, value)); // the page left before the copy was removed
    await nextStart();
    expect(texts()).toEqual([]);
    expect(backup.size).toBe(0);
  });
});
