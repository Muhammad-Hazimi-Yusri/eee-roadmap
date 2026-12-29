import { describe, it, expect } from 'vitest';
import {
  freeId, joinNotes, notesInside, removeTrack, renameNotes, saveTypedNotes, tidyTrack, withNotes, withoutNotes,
} from './trackNotes';

const topic = (id: string, ...concepts: { name: string; notes?: string }[]) => ({ id, title: id, concepts });
const track = (...items: ReturnType<typeof topic>[]) => ({ sections: [{ id: 's', title: 'S', items }] });
const ids = (t: ReturnType<typeof track>) => t.sections[0]!.items.map(item => item.id);

describe('tidyTrack', () => {
  it('gives two topics with the same id an id each, and the note they shared goes to both', () => {
    const t = track(topic('exercises', { name: 'Results' }), topic('exercises', { name: 'Results' }));
    const notes: Record<string, string> = { 'c/exercises/Results': 'shared' };
    tidyTrack(t, 'c', notes);
    expect(ids(t)).toEqual(['exercises', 'exercises-2']);
    expect(notes).toEqual({ 'c/exercises/Results': 'shared', 'c/exercises-2/Results': 'shared' });
  });

  it('never picks an id that a later topic already has', () => {
    const t = track(topic('x'), topic('x'), topic('x-2'));
    tidyTrack(t, 'c', {});
    expect(ids(t)).toEqual(['x', 'x-3', 'x-2']);
  });

  it('moves a note inside the track to its one home, and keeps both texts where they differ', () => {
    const t = track(topic('a', { name: 'One', notes: 'inside' }, { name: 'Two', notes: 'from the editor' }));
    const notes: Record<string, string> = { 'c/a/Two': 'from the window' };
    tidyTrack(t, 'c', notes);
    expect(notes).toEqual({ 'c/a/One': 'inside', 'c/a/Two': 'from the window\n\n---\n\nfrom the editor' });
    expect(t.sections[0]!.items[0]!.concepts[0]).toEqual({ name: 'One' });
  });

  it('changes nothing the second time', () => {
    const t = track(topic('a', { name: 'One', notes: 'inside' }), topic('a', { name: 'One', notes: 'other' }));
    const notes: Record<string, string> = { 'c/a/One': 'window' };
    tidyTrack(t, 'c', notes);
    const once = structuredClone({ t, notes });
    tidyTrack(t, 'c', notes);
    expect({ t, notes }).toEqual(once);
  });

  it('keeps fields it does not know', () => {
    const t = { extra: 1, sections: [{ id: 's', colour: 'red', items: [{ id: 'a', later: true, concepts: [{ name: 'One', stars: 5 }] }] }] };
    const before = structuredClone(t);
    tidyTrack(t, 'c', {});
    expect(t).toEqual(before);
  });
});

describe('notes typed in the track editor', () => {
  const t = track(topic('a', { name: 'One' }));
  it('writes only what was changed there', () => {
    const notes: Record<string, string> = { 'c/a/One': 'newer, from the phone' };
    saveTypedNotes(t, 'c', notes, { 'a/One': 'old' }, { 'a/One': 'old' });
    expect(notes).toEqual({ 'c/a/One': 'newer, from the phone' });
  });
  it('replaces or clears a note nobody else touched', () => {
    const notes: Record<string, string> = { 'c/a/One': 'old' };
    saveTypedNotes(t, 'c', notes, { 'a/One': 'new' }, { 'a/One': 'old' });
    expect(notes).toEqual({ 'c/a/One': 'new' });
    saveTypedNotes(t, 'c', notes, {}, { 'a/One': 'new' });
    expect(notes).toEqual({});
  });
  it('keeps both when both sides changed it, and theirs when mine was only cleared', () => {
    const notes: Record<string, string> = { 'c/a/One': 'theirs' };
    saveTypedNotes(t, 'c', notes, { 'a/One': 'mine' }, { 'a/One': 'old' });
    expect(notes['c/a/One']).toBe('mine\n\n---\n\ntheirs');
    const cleared: Record<string, string> = { 'c/a/One': 'theirs' };
    saveTypedNotes(t, 'c', cleared, {}, { 'a/One': 'old' });
    expect(cleared['c/a/One']).toBe('theirs');
  });
  it('goes into the editor and out again unchanged', () => {
    const open = withNotes(t, 'c', { 'c/a/One': 'text' });
    expect(notesInside(open)).toEqual({ 'a/One': 'text' });
    expect(withoutNotes(open)).toEqual(t);
  });
});

describe('moving and removing', () => {
  it('moves only the notes asked for', () => {
    const notes: Record<string, string> = { 'p/a/One': '1', 'p/b/Two': '2', 'pp/a/One': '3' };
    renameNotes(notes, 'p', 'c', false, rest => rest === 'a/One');
    expect(notes).toEqual({ 'c/a/One': '1', 'p/b/Two': '2', 'pp/a/One': '3' });
  });
  it('removes a track with its own notes and concepts, and nothing of another track', () => {
    const content = {
      tracks: { mine: track(topic('a', { name: 'One', notes: 'inside' })) },
      concepts: { 'mine/a': [], 'mine-too/a': [] },
      conceptNotes: { 'mine/a/One': 'own', 'mine-too/a/One': 'another' },
    };
    removeTrack(content as any, 'mine', false);
    expect(content).toEqual({ tracks: {}, concepts: { 'mine-too/a': [] }, conceptNotes: { 'mine-too/a/One': 'another' } });
  });
  it('removing a track at an official address leaves every note there, also on a topic both have', () => {
    const notes = { 'fundamentals/dc-circuits/Ohm': 'a month of work', 'fundamentals/algebra-trig/Vectors': 'more' };
    const content = {
      tracks: { fundamentals: track(topic('dc-circuits', { name: 'Ohm', notes: 'inside the track' }, { name: 'Mine' })) },
      concepts: { 'fundamentals/dc-circuits': [] },
      conceptNotes: { ...notes },
    };
    removeTrack(content as any, 'fundamentals', true);
    expect(content).toEqual({ tracks: {}, concepts: { 'fundamentals/dc-circuits': [] }, conceptNotes: notes });
  });
});

it('joinNotes never repeats a text, freeId never repeats an id', () => {
  expect(joinNotes('a b', 'b')).toBe('a b');
  expect(joinNotes('b', 'a b')).toBe('a b');
  expect(joinNotes('', 'x')).toBe('x');
  expect(joinNotes('x', ' ')).toBe('x');
  expect(freeId('a', id => ['a', 'a-2'].includes(id))).toBe('a-3');
});
