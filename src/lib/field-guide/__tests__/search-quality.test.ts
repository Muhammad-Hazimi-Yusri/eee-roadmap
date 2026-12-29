// Does the search box find the answer? Scored on real questions against the real guide.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'fs';
import { search } from '../search';
import { searchDocs } from '../search-docs';
import type { Guide } from '../types';
import { PLANT, READER, UNSEEN } from './search-questions';

const file = new URL('../../../data/field-guide/guide.json', import.meta.url);

describe.skipIf(!existsSync(file))('search on the real guide', () => {
  const guide = JSON.parse(readFileSync(file, 'utf8')) as Guide;
  const docs = searchDocs(guide);
  const rank = ([q, ...want]: [string, ...string[]]) => {
    const patterns = want.map(w => new RegExp(`^${w}`));
    return search(docs, q).findIndex(h => patterns.some(p => p.test(h.doc.id))) + 1;
  };
  const inTopThree = (set: [string, ...string[]][]) => set.filter(q => { const r = rank(q); return r > 0 && r <= 3; }).length / set.length;

  it('every pattern still points at a statement that exists', () => {
    const ids = docs.map(d => d.id);
    const dead = [...READER, ...UNSEEN, ...PLANT].flatMap(([, ...want]) => want)
      .filter(w => guide.plants.length > 0 || !w.startsWith('plants/'))
      .filter(w => !ids.some(id => new RegExp(`^${w}`).test(id)));
    expect(dead).toEqual([]);
  });

  it('puts an answer in the top three for most questions', () => {
    expect(inTopThree(READER)).toBeGreaterThanOrEqual(0.85);
    expect(inTopThree(UNSEEN)).toBeGreaterThanOrEqual(0.9);
  });

  it('puts the sheet for the plant first when a question names one', () => {
    expect(inTopThree(PLANT)).toBeGreaterThanOrEqual(0.9);
    for (const h of search(docs, 'gas engine stabiliser')) expect(h.doc.topic).not.toMatch(/^plants\/(syncon|battery|wind)/);
    expect(search(docs, 'battery trips Scotland')[0].doc.id).toBe('plants/battery-gb-transmission/number/trips-in-scotland');
  });

  it('gives the whole sheet when a question names only a plant and a place', () => {
    for (const [q, id] of [
      ['60 MW wind farm Northern Ireland 110 kV', 'wind-solar-ni'], ['new solar farm Ireland', 'wind-solar-ireland'],
      ['gas engines Wales', 'engine-gb-dno'], ['syncon NI', 'syncon-ni'],
    ]) expect(search(docs, q)[0].doc.id, q).toBe(`plants/${id}`);
    expect(search(docs, '40 MW battery DNO 33 kV Aberdeen').slice(0, 2).map(h => h.doc.kind)).toEqual(['sheet', 'sheet']);
    // With a real question, the line that answers it comes before the sheet.
    expect(search(docs, 'battery trips Scotland')[0].doc.kind).toBe('plant');
  });

  it('answers a question about time at a frequency with a frequency row, not a voltage dip', () => {
    const hits = search(docs, 'battery 49.2 Hz Northern Ireland how long').slice(0, 3);
    expect(hits.length).toBe(3);
    for (const h of hits) expect(h.doc.topic).toBe('frequency-response');
  });

  it('never shows one weak match alone, and never a cell for a country that was not asked about', () => {
    for (const [q] of [...READER, ...UNSEEN]) expect(search(docs, q).length, q).toBeGreaterThan(1);
    for (const h of search(docs, 'ride through battery Ireland')) expect(['', 'IE', 'RfG']).toContain(h.doc.column);
  });
});
