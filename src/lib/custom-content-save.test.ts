// All custom tracks and notes share one database field. Two devices saving at once must both be kept.
import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockSupabase = vi.hoisted(() => ({ supabase: null as any, isSupabaseConfigured: true }));
vi.mock('./supabase', () => mockSupabase);
import { updateCustomContent } from './sync';

let row: Record<string, any> | null;
let clock: number;
let beforeWrite: (() => void) | null;
let readError: { code: string; message: string } | null;
let checkWorks: boolean;
let signedIn: boolean;

const stamp = () => `2026-01-01T00:00:00.${String(++clock).padStart(6, '0')}+00:00`;
const write = (v: Record<string, unknown>) => { row = { ...(row ?? {}), ...structuredClone(v), updated_at: stamp() }; };
/** Another device saves this note right now */
const otherDevice = (key: string) => write({ custom_content: { ...row?.custom_content, conceptNotes: { ...row?.custom_content?.conceptNotes, [key]: 'theirs' } } });
const addNote = (key: string) => updateCustomContent(c => { (c.conceptNotes ??= {})[key] = 'mine'; });

beforeEach(() => {
  row = null; clock = 0; beforeWrite = null; readError = null; checkWorks = true; signedIn = true;
  const interrupt = () => { const f = beforeWrite; beforeWrite = null; f?.(); };
  mockSupabase.supabase = {
    auth: { getSession: async () => ({ data: { session: signedIn ? { user: { id: 'u1' } } : null } }) },
    from: () => ({
      select: () => ({ eq: () => ({ single: async () => readError ? { data: null, error: readError }
        : row ? { data: structuredClone(row), error: null } : { data: null, error: { code: 'PGRST116', message: 'no rows' } } }) }),
      insert: async (v: any) => {
        interrupt();
        if (row) return { error: { code: '23505', message: 'exists' } };
        write(v);
        return { error: null };
      },
      upsert: async (v: any) => { write(v); return { error: null }; },
      update: (v: any) => ({ eq: () => {
        const when = (matches: (seen: unknown) => boolean) => ({ select: async () => {
          interrupt();
          if (!checkWorks || !matches(row?.updated_at ?? null)) return { data: [], error: null };
          write(v);
          return { data: [{ user_id: 'u1' }], error: null };
        } });
        return { eq: (_c: string, value: string) => when(seen => seen === value), is: () => when(seen => seen === null) };
      } }),
    }),
  };
});

describe('updateCustomContent', () => {
  it('keeps what another device saved between reading and writing', async () => {
    row = { custom_content: { tracks: { t: {} }, conceptNotes: { old: 'x' } }, updated_at: stamp() };
    beforeWrite = () => otherDevice('b');
    expect(await addNote('a')).toBe('saved');
    expect(row!.custom_content).toEqual({ tracks: { t: {} }, conceptNotes: { old: 'x', a: 'mine', b: 'theirs' } });
  });

  it('keeps both when two devices make the very first save', async () => {
    beforeWrite = () => otherDevice('b');
    expect(await addNote('a')).toBe('saved');
    expect(row!.custom_content.conceptNotes).toEqual({ a: 'mine', b: 'theirs' });
  });

  it('writes nothing if the change says stop', async () => {
    row = { custom_content: { conceptNotes: { a: 'x' } }, updated_at: stamp() };
    const before = structuredClone(row);
    expect(await updateCustomContent(c => { c.conceptNotes = {}; return false; })).toBe('cancelled');
    expect(row).toEqual(before);
  });

  it('writes nothing if the content could not be read, or nobody is signed in', async () => {
    row = { custom_content: { conceptNotes: { a: 'x' } }, updated_at: stamp() };
    const before = structuredClone(row);
    readError = { code: '500', message: 'network' };
    expect(await addNote('b')).toBe('failed');
    readError = null; signedIn = false;
    expect(await addNote('b')).toBe('failed');
    expect(row).toEqual(before);
  });

  it('does not touch progress in the same row', async () => {
    row = { progress: { complete: ['a'] }, custom_content: null, updated_at: null };
    expect(await addNote('a')).toBe('saved');
    expect(row!.progress).toEqual({ complete: ['a'] });
  });

  it('still saves if the "nobody wrote" check never matches', async () => {
    row = { custom_content: {}, updated_at: stamp() };
    checkWorks = false;
    expect(await addNote('a')).toBe('saved');
    expect(row!.custom_content.conceptNotes).toEqual({ a: 'mine' });
  });
});
