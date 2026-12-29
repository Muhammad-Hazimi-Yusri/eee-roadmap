import { supabase, isSupabaseConfigured } from './supabase';
import type { CustomContent } from '../types/custom-content';
import {
  adoptItems, asProgress, mergeProgress, readProgress, sameItems, sameProgress, emptyProgress, type ProgressState,
} from '../utils/progressState';
import { showToast } from '../utils/toast';

export { mergeProgress };

const STORAGE_KEY = 'eee-progress-v2';

/** Whose progress is under STORAGE_KEY. Not set: ticks made while signed out, which go to whoever signs in next. */
const OWNER_KEY = 'eee-progress-owner';

/** Where one person's progress waits while somebody else uses this browser */
const putAwayKey = (userId: string): string => `${STORAGE_KEY}:${userId}`;

/** Postgres' code for "that row already exists" */
const ROW_EXISTS = '23505';

/** PostgREST's code for "no such row": the user has saved nothing yet. Any other error means we don't know. */
const NO_ROW = 'PGRST116';

// Get current user ID
export async function getCurrentUserId(): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data: { session } } = await supabase.auth.getSession();
  return session?.user?.id ?? null;
}

type CloudRead =
  | { status: 'found'; progress: ProgressState }
  | { status: 'empty' }
  | { status: 'unavailable' };

// Read the cloud copy. "Nothing saved yet" and "could not read it" must stay apart: only the first may be written over.
async function readCloud(userId: string | null): Promise<CloudRead> {
  if (!isSupabaseConfigured || !supabase || !userId) return { status: 'unavailable' };
  try {
    const { data, error } = await supabase
      .from('user_progress')
      .select('progress')
      .eq('user_id', userId)
      .single();

    if (error) return { status: error.code === NO_ROW ? 'empty' : 'unavailable' };
    return data?.progress ? { status: 'found', progress: asProgress(data.progress) } : { status: 'empty' };
  } catch {
    return { status: 'unavailable' };
  }
}

// Load progress from Supabase
export async function loadCloudProgress(): Promise<ProgressState | null> {
  const cloud = await readCloud(await getCurrentUserId());
  return cloud.status === 'found' ? cloud.progress : null;
}

// Save progress to Supabase. Returns true once it is there. `owner`: only if this person is still the one signed in.
export async function saveCloudProgress(progress: ProgressState, owner?: string): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false;
  
  const userId = await getCurrentUserId();
  if (!userId || (owner && owner !== userId)) return false;

  const { error } = await supabase
    .from('user_progress')
    .upsert({
      user_id: userId,
      progress,
      updated_at: new Date().toISOString(),
    });
  // Nothing is lost: this device keeps its copy, and the next page load merges and sends it again.
  if (error) console.warn('Progress not uploaded yet:', error.message);
  return !error;
}

// Local storage helpers
export function getLocalProgress(): ProgressState {
  try {
    return readProgress(localStorage, STORAGE_KEY);
  } catch {
    return emptyProgress();
  }
}

export function saveLocalProgress(progress: ProgressState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

/** Ticks whose concept got another key go along with it: a renamed concept, or a custom track with a new address */
export function adoptLocalProgress(moves: (state: ProgressState) => Iterable<readonly [from: string, to: string]>): void {
  const before = getLocalProgress();
  const after = adoptItems(before, moves(before));
  if (after === before) return;
  try {
    saveLocalProgress(after);
  } catch {
    return; // storage full: the old keys are still there, so the next visit tries again
  }
  queueSync();
}

/** Put this device's copy away under its owner's name, so that nobody else's progress is mixed with it. */
function putAwayProgress(owner: string): void {
  const key = putAwayKey(owner);
  localStorage.setItem(key, JSON.stringify(mergeProgress(getLocalProgress(), readProgress(localStorage, key))));
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(OWNER_KEY);
}

/** Make the copy on this device the one of the person who is signed in, with what they left here before. */
function claimProgress(userId: string): void {
  const owner = localStorage.getItem(OWNER_KEY);
  if (owner === userId) return;
  if (owner) putAwayProgress(owner);
  const key = putAwayKey(userId);
  if (localStorage.getItem(key) !== null) {
    saveLocalProgress(mergeProgress(getLocalProgress(), readProgress(localStorage, key)));
    localStorage.removeItem(key);
  }
  try {
    localStorage.setItem(OWNER_KEY, userId);
  } catch { /* storage full: the ticks can still be sent, and the name is written next time */ }
}

interface SyncResult {
  /** This device's items are different now */
  changed: boolean;
  /** Everything on this device is in the account */
  uploaded: boolean;
}

/** Set when the user signs out: a sync that is still on its way must not put their progress back */
let signedOut = false;

// One sync: read the cloud, merge item by item, keep the result on both sides. No copy replaces another.
async function syncOnce(): Promise<SyncResult> {
  const nothing = { changed: false, uploaded: false };
  const userId = await getCurrentUserId().catch(() => null);
  if (!userId || signedOut) return nothing;

  const shown = getLocalProgress();
  try {
    claimProgress(userId);
  } catch {
    return nothing; // storage full: rather no sync than two people's progress in one account
  }
  const owner = localStorage.getItem(OWNER_KEY);

  const cloud = await readCloud(userId);
  // Signed out meanwhile, here or in another tab: their progress is put away and must not come back for the next person
  const stillIn = await getCurrentUserId().catch(() => null) === userId;
  if (signedOut || !stillIn || localStorage.getItem(OWNER_KEY) !== owner) return nothing;

  // Read this device's copy after the download, so a tick made meanwhile counts.
  const local = getLocalProgress();
  if (cloud.status === 'unavailable') return { changed: !sameItems(shown, local), uploaded: false };
  const merged = cloud.status === 'found' ? mergeProgress(local, cloud.progress) : local;

  if (!sameProgress(merged, local)) saveLocalProgress(merged);
  const uploaded = cloud.status === 'found' && sameProgress(merged, cloud.progress) ? true : await saveCloudProgress(merged, userId);

  return { changed: !sameItems(shown, merged), uploaded };
}

let lastSync: Promise<unknown> = Promise.resolve();

/** Waiting to upload a change */
let syncTimeout: ReturnType<typeof setTimeout> | null = null;

/** Sent on `document` when ticks from another device arrived. A page that draws them calls preventDefault. */
export const PROGRESS_ARRIVED = 'eee-progress-arrived';

/** The page shows the ticks that arrived last */
let drawn = false;

async function syncAndDraw(): Promise<SyncResult> {
  const result = await syncOnce();
  if (result.changed && typeof document !== 'undefined') {
    drawn = !document.dispatchEvent(new Event(PROGRESS_ARRIVED, { cancelable: true }));
  }
  return result;
}

function startSync(): Promise<SyncResult> {
  const sync = lastSync.then(syncAndDraw, syncAndDraw);
  lastSync = sync;
  return sync;
}

// Merge with the cloud, one sync at a time - returns true if this device's items changed
export async function pullAndMerge(): Promise<boolean> {
  return isSupabaseConfigured && (await startSync()).changed;
}

/**
 * Before signing out: send what is not in the account yet, then clear this browser for the next person.
 * Returns false if it could not all be sent, or if the sign-in had run out. Either way a copy stays here under the
 * user's name, and comes back when they sign in again.
 */
export async function finishBeforeSignOut(patience = 8000): Promise<boolean> {
  const userId = await getCurrentUserId().catch(() => null) ?? localStorage.getItem(OWNER_KEY);
  if (!userId) return false;
  if (syncTimeout) clearTimeout(syncTimeout);
  syncTimeout = null;
  const { uploaded } = await Promise.race([
    startSync().catch(() => ({ uploaded: false })),
    new Promise<{ uploaded: boolean }>(resolve => { setTimeout(() => resolve({ uploaded: false }), patience); }),
  ]);
  signedOut = true;
  try {
    putAwayProgress(userId);
  } catch { /* storage full: it stays where it is, marked as theirs */ }
  return uploaded;
}

/**
 * Take the sign-in out of this browser, also when the server can't be reached. The library then keeps it, and the
 * next person at this computer would be in this account.
 */
export async function forgetSignIn(patience = 5000): Promise<void> {
  await Promise.race([
    supabase?.auth.signOut().catch(() => {}),
    new Promise(resolve => { setTimeout(resolve, patience); }),
  ]);
  for (const key of Object.keys(localStorage)) {
    if (/^sb-.+-auth-token/.test(key)) localStorage.removeItem(key);
  }
}

// Sync on login - merge local and cloud, save to both
export async function syncOnLogin(): Promise<void> {
  await pullAndMerge();
}

// A page that someone has started to use is not reloaded under their hands
let inUse = false;
if (typeof document !== 'undefined') {
  for (const type of ['keydown', 'input', 'pointerdown']) {
    document.addEventListener(type, () => { inUse = true; }, { capture: true, once: true, passive: true });
  }
}

// Sync on page load - merge with the cloud and show the result
export async function syncOnPageLoad(): Promise<void> {
  if (!await pullAndMerge()) return;
  if (!inUse) window.location.reload();
  else if (drawn) showToast('Progress from another device has arrived.', 'info');
  else showToast('Progress from another device has arrived. Reload the page to see it.', 'info', 8000);
}

// Debounced sync for continuous updates
export function queueSync(): void {
  if (!isSupabaseConfigured) return;
  
  if (syncTimeout) clearTimeout(syncTimeout);
  
  syncTimeout = setTimeout(() => {
    syncTimeout = null;
    void pullAndMerge();
  }, 1000);
}

// Leaving the page: don't wait for the timer. If this doesn't finish, the next page load does it.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'hidden' || !syncTimeout) return;
    clearTimeout(syncTimeout);
    syncTimeout = null;
    void pullAndMerge();
  });
}

// Content handed out because the real one could not be read. Saving it would wipe the user's tracks and notes.
const notLoaded = new WeakSet<CustomContent>();

function contentNotLoaded(): CustomContent {
  const content = newCustomContent();
  notLoaded.add(content);
  return content;
}

/** False if this is only a stand-in for content that could not be read */
export function isContentLoaded(content: CustomContent): boolean {
  return !notLoaded.has(content);
}

const newCustomContent = (): CustomContent => ({ tracks: {}, concepts: {}, conceptNotes: {} });

// Load custom content from Supabase
export async function loadCustomContent(): Promise<CustomContent> {
  if (!isSupabaseConfigured || !supabase) return contentNotLoaded();
  
  try {
    const userId = await getCurrentUserId();
    if (!userId) return contentNotLoaded();

    const { data, error } = await supabase
      .from('user_progress')
      .select('custom_content')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== NO_ROW) return contentNotLoaded();
    return (data?.custom_content as CustomContent | undefined) ?? newCustomContent();
  } catch {
    return contentNotLoaded();
  }
}

// Save custom content to Supabase
export async function saveCustomContent(content: CustomContent): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase || notLoaded.has(content)) return false;
  
  const userId = await getCurrentUserId();
  if (!userId) return false;

  const { error } = await supabase
    .from('user_progress')
    .upsert({
      user_id: userId,
      custom_content: content,
      updated_at: new Date().toISOString(),
    });

  return !error;
}

/**
 * Change the custom content without losing what another tab or device saves at the same moment.
 *
 * All tracks and notes share one database field, so a save writes all of them. This reads the newest copy,
 * applies the change to it, and writes only if nobody wrote in between; otherwise it starts again. `change`
 * may therefore run more than once. It returns false to stop without saving.
 */
export async function updateCustomContent(
  change: (content: CustomContent) => boolean | void,
): Promise<'saved' | 'cancelled' | 'failed'> {
  if (!isSupabaseConfigured || !supabase) return 'failed';
  try {
    let lastSeen: string | null | undefined;
    for (let attempt = 0; attempt < 6; attempt++) {
      const userId = await getCurrentUserId();
      if (!userId) return 'failed';

      const { data, error } = await supabase
        .from('user_progress')
        .select('custom_content, updated_at')
        .eq('user_id', userId)
        .single();
      if (error && error.code !== NO_ROW) return 'failed';

      const content = (data?.custom_content as CustomContent | undefined) ?? newCustomContent();
      if (change(content) === false) return 'cancelled';
      const values = { custom_content: content, updated_at: new Date().toISOString() };

      if (!data) {
        const { error: insertError } = await supabase.from('user_progress').insert({ user_id: userId, ...values });
        if (!insertError) return 'saved';
        if (insertError.code !== ROW_EXISTS) return 'failed';
        continue;
      }

      const seen = (data.updated_at as string | null) ?? null;
      // Refused although nobody wrote: the check itself does not work here, so save without it.
      if (seen === lastSeen) return (await saveCustomContent(content)) ? 'saved' : 'failed';
      lastSeen = seen;

      const update = supabase.from('user_progress').update(values).eq('user_id', userId);
      const { data: written, error: updateError } = await (seen === null
        ? update.is('updated_at', null)
        : update.eq('updated_at', seen)
      ).select('user_id');
      if (updateError) return 'failed';
      if (written?.length) return 'saved';
    }
  } catch { /* offline: the caller still has the text */ }
  return 'failed';
}
