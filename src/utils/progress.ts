/**
 * Progress tracking utilities for storing completion and importance states.
 * Supports both localStorage (persistent) and sessionStorage (per-session).
 * 
 * @module progress
 */

import { emptyProgress, readProgress, setItems, type ProgressField, type ProgressState } from './progressState';

/** Storage type options */
export type StorageType = 'local' | 'session';

export type { ProgressState } from './progressState';

/** Progress store interface with all state management methods */
export interface ProgressStore {
  /** Get full progress state */
  getProgress: () => ProgressState;
  /** Check if key is marked complete */
  isComplete: (key: string) => boolean;
  /** Check if key is marked important */
  isImportant: (key: string) => boolean;
  /** Toggle complete state, returns new state */
  toggleComplete: (key: string) => boolean;
  /** Toggle important state, returns new state */
  toggleImportant: (key: string) => boolean;
  /** Set key as complete (idempotent), returns true if state changed */
  setComplete: (key: string) => boolean;
  /** Set key as important (idempotent), returns true if state changed */
  setImportant: (key: string) => boolean;
  /** Reset both states for a key */
  resetState: (key: string) => void;
  /** Clear all progress data */
  clearAll: () => void;
}

/**
 * Factory function to create a progress store.
 * 
 * @param storageKey - Key used in storage (e.g., 'eee-progress-v2')
 * @param storageType - 'local' for persistent, 'session' for per-tab
 * @returns ProgressStore instance
 * 
 * @example
 * // Persistent storage for real roadmap
 * const store = createProgressStore('eee-progress-v2', 'local');
 * 
 * @example
 * // Session storage for demo (clears on tab close)
 * const demoStore = createProgressStore('eee-demo', 'session');
 */
export function createProgressStore(
  storageKey: string,
  storageType: StorageType = 'local'
): ProgressStore {
  
  function getStorage(): Storage | null {
    try {
      return storageType === 'local' ? localStorage : sessionStorage;
    } catch {
      return null;
    }
  }

  function getProgress(): ProgressState {
    const storage = getStorage();
    return storage ? readProgress(storage, storageKey) : emptyProgress();
  }

  function saveProgress(progress: ProgressState): void {
    const storage = getStorage();
    if (!storage) return;
    storage.setItem(storageKey, JSON.stringify(progress));
  }

  function isComplete(key: string): boolean {
    return getProgress().complete.includes(key);
  }

  function isImportant(key: string): boolean {
    return getProgress().important.includes(key);
  }

  /** Switch an item on or off; returns true if that changed anything */
  function set(field: ProgressField, key: string, on: boolean): boolean {
    const progress = getProgress();
    if (progress[field].includes(key) === on) return false;
    saveProgress(setItems(progress, field, [key], on));
    return true;
  }

  function toggleComplete(key: string): boolean {
    const on = !isComplete(key);
    set('complete', key, on);
    return on;
  }

  function toggleImportant(key: string): boolean {
    const on = !isImportant(key);
    set('important', key, on);
    return on;
  }

  function setComplete(key: string): boolean {
    return set('complete', key, true);
  }

  function setImportant(key: string): boolean {
    return set('important', key, true);
  }

  function resetState(key: string): void {
    set('complete', key, false);
    set('important', key, false);
  }

  function clearAll(): void {
    const storage = getStorage();
    if (!storage) return;
    storage.removeItem(storageKey);
  }

  return {
    getProgress,
    isComplete,
    isImportant,
    toggleComplete,
    toggleImportant,
    setComplete,
    setImportant,
    resetState,
    clearAll,
  };
}