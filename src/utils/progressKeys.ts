import renamedConcepts from '../../content/renamed-concepts.json';
import type { ProgressState } from './progressState';

/** Concepts whose published name or topic changed: what people ticked or wrote under the old key belongs to the new one */
export const RENAMED: Record<string, string> = renamedConcepts;

/** The key of a concept's tick. A custom track has its own: two tracks may both have an "Intro" with an "Overview". */
export function conceptKey(topicId: string, concept: string | null, customTrack?: string | null): string {
  const key = `${topicId}:${concept}`;
  return customTrack ? `custom:${customTrack}/${key}` : key;
}

/** The same, for the page that is open */
export function keyOnPage(topicId: string, concept: string | null): string {
  const { isCustomTrack, trackSlug } = window as unknown as { isCustomTrack?: boolean; trackSlug?: string };
  return conceptKey(topicId, concept, isCustomTrack ? trackSlug : null);
}

/** Every key a state knows, ticked or not */
function keysIn(state: ProgressState): string[] {
  return [...new Set([
    ...state.complete, ...state.important,
    ...Object.keys(state.marks?.complete ?? {}), ...Object.keys(state.marks?.important ?? {}),
  ])];
}

/** Pairs [old, new] for everything ticked in one custom track, to go with it to another address */
export function trackMoves(state: ProgressState, from: string, to: string): [string, string][] {
  const prefix = `custom:${from}/`;
  return keysIn(state).filter(key => key.startsWith(prefix)).map(key => [key, `custom:${to}/${key.slice(prefix.length)}`]);
}
