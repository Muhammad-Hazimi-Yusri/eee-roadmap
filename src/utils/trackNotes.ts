/**
 * Where the notes of a custom track live, and how two notes are kept from sharing one place.
 *
 * - A note has one home: `conceptNotes["track/topic id/concept name"]`. Earlier versions also kept notes inside the
 *   track itself, so a note could be in one place, in the other, or differ between the two.
 * - Topics are told apart by their id. Earlier versions made the id from the title without checking that it was free,
 *   so two topics called "Exercises" shared their notes.
 *
 * `tidyTrack` puts both right. It gives the same result every time and changes nothing the second time, so it can
 * run when a track is read and again inside every save, even if an older tab wrote the old form in between.
 */
import type { CustomContent } from '../types/custom-content';
import { conceptKey } from './progressKeys';

type Notes = Record<string, string>;
interface Concept { name?: string; notes?: string }
interface Topic { id: string; title?: string; concepts?: Concept[] }
interface Section { id: string; title?: string; items?: (Topic | null)[] }
export interface TrackShape { sections?: Section[] }

const DIVIDER = '\n\n---\n\n';

/** Both texts, with neither shown twice */
export function joinNotes(first: string, second: string): string {
  if (!second.trim() || first.includes(second.trim())) return first;
  if (!first.trim() || second.includes(first.trim())) return second;
  return first + DIVIDER + second;
}

/** `wanted`, or the first of wanted-2, wanted-3, ... that is not taken */
export function freeId(wanted: string, isTaken: (id: string) => boolean): string {
  let id = wanted;
  for (let n = 2; isTaken(id); n++) id = `${wanted}-${n}`;
  return id;
}

export const topicsOf = (track: TrackShape): Topic[] =>
  (track.sections ?? []).flatMap(section => (section.items ?? []).filter((item): item is Topic => !!item));

/** Topics that got an id of their own, as [shared id, new id] */
export type SplitTopics = [from: string, to: string][];

/** Give each topic, and each section, an id of its own. Notes that two topics shared go to both. */
function separateIds(track: TrackShape, slug: string, notes: Notes): SplitTopics {
  const split: SplitTopics = [];
  const separate = (parts: { id: string }[], onSplit: (from: string, to: string) => void) => {
    const all = new Set(parts.map(part => part.id));
    const used = new Set<string>();
    for (const part of parts) {
      if (part.id && used.has(part.id)) {
        const id = freeId(part.id, taken => all.has(taken));
        all.add(id);
        onSplit(part.id, id);
        part.id = id;
      }
      used.add(part.id);
    }
  };
  separate(track.sections ?? [], () => {});
  separate(topicsOf(track), (from, to) => {
    split.push([from, to]);
    const prefix = `${slug}/${from}/`;
    for (const [key, text] of Object.entries(notes)) {
      if (key.startsWith(prefix)) notes[`${slug}/${to}/${key.slice(prefix.length)}`] ??= text;
    }
  });
  return split;
}

/** Call `visit` for each concept, with the key of its note */
function eachConcept(track: TrackShape, slug: string, visit: (concept: Concept, key: string) => void): void {
  for (const topic of topicsOf(track)) {
    for (const concept of topic.concepts ?? []) {
      if (concept?.name) visit(concept, `${slug}/${topic.id}/${concept.name}`);
    }
  }
}

/** Put a track and its notes in today's form, in place. Where a note was in two places and differed, both are kept. */
export function tidyTrack(track: TrackShape | undefined, slug: string, notes: Notes): SplitTopics {
  if (!track) return [];
  const split = separateIds(track, slug, notes);
  eachConcept(track, slug, (concept, key) => {
    if (concept.notes?.trim()) notes[key] = joinNotes(notes[key] ?? '', concept.notes);
    delete concept.notes;
  });
  return split;
}

/** Tidy one track of the content */
export function tidyContent(content: CustomContent, slug: string): SplitTopics {
  return tidyTrack(content.tracks?.[slug] as TrackShape | undefined, slug, (content.conceptNotes ??= {}));
}

/** For the editor: a copy of a tidy track with each note back in its concept */
export function withNotes<T extends TrackShape>(track: T, slug: string, notes: Notes): T {
  const copy = structuredClone(track);
  eachConcept(copy, slug, (concept, key) => { if (notes[key]) concept.notes = notes[key]; });
  return copy;
}

/** The notes held inside a track, by "topic id/concept name" */
export function notesInside(track: TrackShape): Notes {
  const found: Notes = {};
  eachConcept(track, '', (concept, key) => {
    if (concept.notes) found[key.slice(1)] = joinNotes(found[key.slice(1)] ?? '', concept.notes);
  });
  return found;
}

/** A copy of a track without its notes: what is stored, and what two versions of a track are compared by */
export function withoutNotes<T extends TrackShape>(track: T): T {
  const copy = structuredClone(track);
  eachConcept(copy, '', concept => { delete concept.notes; });
  return copy;
}

/**
 * Save the notes typed in the track editor. Only what was changed there is written; a note that was changed there
 * and somewhere else meanwhile keeps both texts.
 */
export function saveTypedNotes(track: TrackShape, slug: string, notes: Notes, typed: Notes, opened: Notes): void {
  eachConcept(track, '', (_concept, key) => {
    const name = key.slice(1);
    const mine = typed[name] ?? '';
    const before = opened[name] ?? '';
    if (mine === before) return;
    const place = `${slug}/${name}`;
    const theirs = notes[place] ?? '';
    const text = theirs === before ? mine : joinNotes(mine, theirs);
    if (text.trim()) notes[place] = text;
    else delete notes[place];
  });
}

/** Before custom tracks had ticks of their own: where the ticks of this track were, and where they are now */
export function tickMoves(track: TrackShape, slug: string, split: SplitTopics): [string, string][] {
  const oldId = new Map(split.map(([from, to]) => [to, from]));
  return topicsOf(track).flatMap(topic => (topic.concepts ?? []).flatMap((concept): [string, string][] =>
    (concept?.name ? [[conceptKey(oldId.get(topic.id) ?? topic.id, concept.name), conceptKey(topic.id, concept.name, slug)]] : [])));
}

/** Give notes stored under one track's name another name. `isWanted` gets "topic id/concept name". */
export function renameNotes(notes: Notes, from: string, to: string, keep = false, isWanted = (_rest: string) => true): void {
  for (const [key, text] of Object.entries(notes)) {
    if (!key.startsWith(`${from}/`)) continue;
    const rest = key.slice(from.length + 1);
    if (!isWanted(rest)) continue;
    const place = `${to}/${rest}`;
    notes[place] = joinNotes(notes[place] ?? '', text);
    if (!keep) delete notes[key];
  }
}

/**
 * Remove a track with its own notes. Earlier versions gave a track called "Fundamentals" the same address as the
 * site's Fundamentals track (`atSiteTrack`). Whose a note is can't be told there, so all of them stay.
 */
export function removeTrack(content: CustomContent, slug: string, atSiteTrack: boolean): void {
  const notes = (content.conceptNotes ??= {});
  const track = content.tracks?.[slug] as TrackShape | undefined;
  if (!track) return;
  if (atSiteTrack) {
    delete content.tracks[slug];
    return;
  }
  tidyTrack(track, slug, notes);
  const own = topicsOf(track).map(topic => `${slug}/${topic.id}`);
  for (const key of Object.keys(notes)) {
    if (own.some(topic => key.startsWith(`${topic}/`))) delete notes[key];
  }
  for (const key of own) delete content.concepts?.[key];
  delete content.tracks[slug];
}
