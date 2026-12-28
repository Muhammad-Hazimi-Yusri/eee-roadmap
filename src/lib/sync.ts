import { supabase, isSupabaseConfigured } from './supabase';
import type { CustomContent } from '../types/custom-content';
import {
  asProgress, mergeProgress, readProgress, sameItems, sameProgress, emptyProgress, type ProgressState,
} from '../utils/progressState';

export { mergeProgress };

const STORAGE_KEY = 'eee-progress-v2';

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
async function readCloud(): Promise<CloudRead> {
  if (!isSupabaseConfigured || !supabase) return { status: 'unavailable' };
  try {
    const userId = await getCurrentUserId();
    if (!userId) return { status: 'unavailable' };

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
  const cloud = await readCloud();
  return cloud.status === 'found' ? cloud.progress : null;
}

// Save progress to Supabase
export async function saveCloudProgress(progress: ProgressState): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  
  const userId = await getCurrentUserId();
  if (!userId) return;

  const { error } = await supabase
    .from('user_progress')
    .upsert({
      user_id: userId,
      progress,
      updated_at: new Date().toISOString(),
    });
  // Nothing is lost: this device keeps its copy, and the next page load merges and sends it again.
  if (error) console.warn('Progress not uploaded yet:', error.message);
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

// One sync: read the cloud, merge item by item, keep the result on both sides. No copy replaces another.
async function syncOnce(): Promise<boolean> {
  const cloud = await readCloud();
  if (cloud.status === 'unavailable') return false;

  // Read this device's copy after the download, so a tick made meanwhile counts.
  const local = getLocalProgress();
  const merged = cloud.status === 'found' ? mergeProgress(local, cloud.progress) : local;

  if (!sameProgress(merged, local)) saveLocalProgress(merged);
  if (cloud.status === 'empty' || !sameProgress(merged, cloud.progress)) await saveCloudProgress(merged);

  return !sameItems(local, merged);
}

let lastSync: Promise<unknown> = Promise.resolve();

// Merge with the cloud, one sync at a time - returns true if this device's items changed
export function pullAndMerge(): Promise<boolean> {
  if (!isSupabaseConfigured) return Promise.resolve(false);
  const sync = lastSync.then(syncOnce, syncOnce);
  lastSync = sync;
  return sync;
}

// Sync on login - merge local and cloud, save to both
export async function syncOnLogin(): Promise<void> {
  await pullAndMerge();
}

// Sync on page load - merge with the cloud and reload if items changed
export async function syncOnPageLoad(): Promise<void> {
  const hasChanges = await pullAndMerge();
  if (hasChanges) {
    window.location.reload();
  }
}

// Debounced sync for continuous updates
let syncTimeout: ReturnType<typeof setTimeout> | null = null;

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
