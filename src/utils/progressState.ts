/**
 * The saved progress and how two copies of it are merged.
 *
 * `complete` and `important` are plain lists, as every earlier version saved them. `marks` adds when each item
 * was last switched on or off, so two devices merge item by item: the later change wins, and an item that was
 * switched off stays off. Items from older saves have no time; they count as on, and any timed change beats them.
 */

/** [1 = on, 0 = off, time in ms] */
export type ProgressMark = [on: 0 | 1, at: number];
export type ProgressField = 'complete' | 'important';

export interface ProgressState {
  complete: string[];
  important: string[];
  marks?: Partial<Record<ProgressField, Record<string, ProgressMark>>>;
}

const FIELDS: ProgressField[] = ['complete', 'important'];
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const strings = (v: unknown): string[] =>
  Array.isArray(v) ? [...new Set(v.filter((k): k is string => typeof k === 'string'))] : [];

export const emptyProgress = (): ProgressState => ({ complete: [], important: [] });

/** Any stored value as a progress state. Fields this version does not know are kept. */
export function asProgress(value: unknown): ProgressState {
  if (!isObject(value)) return emptyProgress();
  return { ...value, complete: strings(value.complete), important: strings(value.important) } as ProgressState;
}

/**
 * Every item with its latest mark, listed items first. The list is the truth: if an older version of the site
 * changed it without updating the mark, that change came after the mark.
 */
function resolve(state: ProgressState, field: ProgressField): Map<string, ProgressMark> {
  const stored = new Map<string, ProgressMark>();
  const raw = isObject(state.marks) ? state.marks[field] : undefined;
  for (const [key, mark] of Object.entries(isObject(raw) ? raw : {})) {
    if (Array.isArray(mark) && Number.isFinite(mark[1])) stored.set(key, [mark[0] ? 1 : 0, mark[1] as number]);
  }
  const items = new Map<string, ProgressMark>();
  for (const key of state[field]) {
    const mark = stored.get(key);
    items.set(key, !mark ? [1, 0] : mark[0] ? mark : [1, mark[1] + 1]);
  }
  for (const [key, mark] of stored) {
    if (!items.has(key)) items.set(key, mark[0] ? [0, mark[1] + 1] : mark);
  }
  return items;
}

function withItems(base: ProgressState, items: Record<ProgressField, Map<string, ProgressMark>>): ProgressState {
  const next: ProgressState = { ...base };
  const marks: NonNullable<ProgressState['marks']> = {};
  for (const field of FIELDS) {
    next[field] = [...items[field]].filter(([, mark]) => mark[0]).map(([key]) => key);
    const timed = [...items[field]].filter(([, mark]) => mark[1] > 0);
    if (timed.length) marks[field] = Object.fromEntries(timed);
  }
  if (Object.keys(marks).length) next.marks = marks;
  else delete next.marks;
  return next;
}

const resolveAll = (state: ProgressState) =>
  ({ complete: resolve(state, 'complete'), important: resolve(state, 'important') });

/** Merge two copies item by item: the later change wins, and on a tie the item stays on. */
export function mergeProgress(a: ProgressState, b: ProgressState): ProgressState {
  const items = resolveAll(a);
  const other = resolveAll(b);
  for (const field of FIELDS) {
    for (const [key, mark] of other[field]) {
      const mine = items[field].get(key);
      if (!mine || mark[1] > mine[1] || (mark[1] === mine[1] && mark[0] > mine[0])) items[field].set(key, mark);
    }
  }
  return withItems({ ...b, ...a }, items);
}

/** Switch items on or off. The new time is always later than any time this device has seen for the item. */
export function setItems(
  state: ProgressState, field: ProgressField, keys: string[], on: boolean, now: number = Date.now(),
): ProgressState {
  const items = resolveAll(state);
  for (const key of keys) {
    const before = items[field].get(key);
    if (before && !!before[0] === on) continue;
    items[field].delete(key); // a newly switched-on item goes to the end of the list
    items[field].set(key, [on ? 1 : 0, Math.max(now, (before?.[1] ?? 0) + 1)]);
  }
  return withItems(state, items);
}

/**
 * Items that got another key. The new key takes over the state of the old one, unless it already has a state of its
 * own. The old key stays as it was. Returns the same object if there was nothing to do.
 */
export function adoptItems(state: ProgressState, moves: Iterable<readonly [from: string, to: string]>): ProgressState {
  const items = resolveAll(state);
  let changed = false;
  for (const [from, to] of moves) {
    for (const field of FIELDS) {
      const mark = items[field].get(from);
      if (!mark || items[field].has(to)) continue;
      items[field].set(to, mark);
      changed = true;
    }
  }
  return changed ? withItems(state, items) : state;
}

/** Add everything in an imported file. */
export function addProgress(current: ProgressState, imported: ProgressState): ProgressState {
  return FIELDS.reduce((state, field) => setItems(state, field, strings(imported[field]), true), current);
}

/** Make the lists equal to an imported file. Dropped items are marked off, so a sync does not bring them back. */
export function replaceProgress(current: ProgressState, imported: ProgressState): ProgressState {
  return FIELDS.reduce((state, field) => {
    const keep = new Set(strings(imported[field]));
    return setItems(state, field, state[field].filter(key => !keep.has(key)), false);
  }, addProgress(current, imported));
}

/** Same items on, in any order. */
export function sameItems(a: ProgressState, b: ProgressState): boolean {
  return FIELDS.every(field => {
    const keys = new Set(b[field]);
    return a[field].length === keys.size && a[field].every(key => keys.has(key));
  });
}

/** Same items and same times: nothing to send to the other side. */
export function sameProgress(a: ProgressState, b: ProgressState): boolean {
  const left = resolveAll(a);
  const right = resolveAll(b);
  return FIELDS.every(field => left[field].size === right[field].size
    && [...left[field]].every(([key, mark]) => {
      const twin = right[field].get(key);
      return !!twin && twin[0] === mark[0] && twin[1] === mark[1];
    }))
    && Object.keys(a).every(key => key in b);
}

/** Read a save. One that cannot be read is set aside under "<key>-damaged" before anything replaces it. */
export function readProgress(storage: Storage, key: string): ProgressState {
  const raw = storage.getItem(key);
  if (!raw) return emptyProgress();
  try {
    const value: unknown = JSON.parse(raw);
    if (isObject(value)) return asProgress(value);
  } catch { /* handled below */ }
  try { storage.setItem(`${key}-damaged`, raw); } catch { /* storage full: the save itself is still there */ }
  return emptyProgress();
}
