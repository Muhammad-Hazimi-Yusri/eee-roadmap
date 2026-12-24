import { describe, it, expect } from 'vitest';
import { parseQuery, search, unknownWords, type SearchDoc } from '../search';
import { plainText } from '../text';

const doc = (id: string, title: string, text: string, extra: Partial<SearchDoc> = {}): SearchDoc => ({
  id, topic: 't', topicTitle: 'Topic', kind: 'idea', column: '', title, text, anchor: 'a', checked: true, cites: [], ...extra,
});

const docs = [
  doc('ni-frt', 'Deepest dip to ride through', 'Non-RfG, incl. batteries: 0.15 pu for 625 ms', { column: 'NI', kind: 'matrix' }),
  doc('ie-frt', 'Deepest dip to ride through', 'Non-RfG, incl. batteries: 0.15 pu for 625 ms', { column: 'IE', kind: 'matrix' }),
  doc('gb-frt', 'Deepest dip to ride through', '0.10 pu for 140 ms below 110 kV', { column: 'GB', kind: 'matrix' }),
  doc('unit', 'Know the unit', 'Every unit in the community has an opinion.'),
  doc('slope', 'Slope definitions differ', 'GB counts zero to full Q.'),
];

describe('field-guide search', () => {
  it('finds storage and ride-through wording from BESS and FRT', () => {
    expect(search(docs, 'BESS FRT NI')[0].doc.id).toBe('ni-frt');
    expect(search(docs, 'battery ride through Ireland')[0].doc.id).toBe('ie-frt');
  });

  it('keeps Ireland and Northern Ireland apart', () => {
    expect(search(docs, 'ride through Ireland').map(h => h.doc.id)).toEqual(['ie-frt']);
    expect(search(docs, 'ride through Northern Ireland').map(h => h.doc.id)).toEqual(['ni-frt']);
  });

  it('does not match short codes inside other words', () => {
    expect(search(docs, 'NI').map(h => h.doc.id)).toEqual(['ni-frt']);
  });

  it('ignores filler words in a full question', () => {
    expect(parseQuery('What does my slope mean?')).toEqual([['slope'], ['mean']]);
    expect(search(docs, 'what is the slope')[0].doc.id).toBe('slope');
  });

  it('falls back to the closest statements when nothing matches every word', () => {
    const hits = search(docs, 'slope zebra');
    expect(hits[0].doc.id).toBe('slope');
    expect(hits[0].missing).toBe(1);
    expect(search(docs, 'zebra')).toEqual([]);
    expect(search(docs, 'the of')).toEqual([]);
  });

  it('survives regular-expression characters', () => {
    expect(() => search(docs, '(0.15 [pu] ^ $ \\ *')).not.toThrow();
  });
});

describe('plainText', () => {
  it('reduces markdown and simple TeX', () => {
    expect(plainText('- **Droop.** $\\dfrac{\\Delta P}{P_{base}}$ and *slope*')).toBe('Droop. (ΔP)/(P_base) and slope');
  });
});

describe('how people ask', () => {
  const doc = (id: string, title: string, text: string): SearchDoc => ({
    id, topic: 't', topicTitle: 'T', kind: 'idea', column: '', title, text, anchor: id, checked: true, cites: [],
  });
  const set = [
    doc('range', 'Stay on through the frequency range', '49–51 Hz without limit, and 20 s at 47–47.5 Hz.'),
    doc('droop', 'Droop', 'LFSM-O starts at 50.4 Hz with 10% droop.'),
    doc('frt', 'Battery ride through', 'A battery stays connected through a dip to 0 pu for 140 ms.'),
    doc('old', 'Old plant that is changed', 'A substantial modification brings the new rules.'),
  ];

  it('finds the range a value falls in', () => {
    expect(search(set, '47.3 Hz')[0].doc.id).toBe('range');
    expect(search(set, '50.4 Hz')[0].doc.id).toBe('droop');
    expect(search(set, '47.3 kV').map(h => h.doc.id)).not.toContain('range');
  });

  it('treats the size of the plant as context, not as a word that must appear', () => {
    const [best] = search(set, '100 MW battery at 132 kV ride through');
    expect(best.doc.id).toBe('frt');
    expect(best.missing).toBe(0);
  });

  it('knows that repowering is a modification', () => {
    expect(search(set, 'repowering')[0].doc.id).toBe('old');
  });

  it('prefers the narrowest range that holds the value', () => {
    const wide = doc('wide', 'Trips', 'Outside 47 to 52 Hz.');
    expect(search([wide, ...set], '47.3 Hz')[0].doc.id).toBe('range');
  });

  it('lets a rare word outrank a common one, and ignores words nothing mentions', () => {
    const wind = ['a', 'b', 'c', 'd', 'e'].map(i => doc(i, `Wind farm rule ${i}`, 'Short.'));
    const row = doc('row', 'Old plant that is repowered', 'New rules may apply.');
    const hits = search([...wind, ...set, row], 'repowering wind farm 2014');
    expect(hits[0].doc.id).toBe('row');
    expect(hits[0].missing).toBe(2);
  });

  it('uses the unit of a value to tell a frequency question from a planning one', () => {
    const planning = doc('plan', 'Battery in planning', 'No charging case is given here.');
    const freq = doc('freq', 'Battery when frequency falls', 'When charging below 49.5 Hz, cut import and then trip if it cannot reverse.');
    expect(search([planning, freq], '48.8 Hz battery charging')[0].doc.id).toBe('freq');
    expect(search([planning, freq], '61 Hz')).toEqual([]);
  });

  it('reads Hz/s as one unit', () => {
    expect(unknownWords(set, 'battery 0.5 Hz/s ok')).toEqual([]);
  });

  it('says which words nothing on the site mentions', () => {
    expect(unknownWords(set, 'battery tariff')).toEqual(['tariff']);
    expect(unknownWords(set, 'battery ride through')).toEqual([]);
  });
});

describe('trade words and gaps', () => {
  const row = (id: string, title: string, text: string, column: string, extra: Partial<SearchDoc> = {}): SearchDoc => ({
    id, topic: 't', topicTitle: 'T', kind: 'matrix', column, title, text, anchor: id, checked: true, cites: [], ...extra,
  });
  const set = [
    row('trip', 'Voltage trip settings', '20% low for 2.5 s, 10% high for 1.0 s.', 'G99', { also: 'gb dno distribution' }),
    row('soft', 'Software', 'PowerFactory for RMS.', 'GB'),
    row('ver', 'New software version', '90 Business Days from the request.', 'IE'),
    row('unb', 'Voltage unbalance', '2% at 150 kV and below.', 'GB'),
    row('unb-gap', 'Voltage unbalance', 'This guide has not pinned a clause for Ireland.', 'IE', { kind: 'gap', checked: false }),
  ];
  it.each([
    ['overvoltage settings G99', 'trip'], ['undervoltage trips England', 'trip'], ['PSS/E', 'soft'],
    ['firmware', 'ver'], ['unbalance Ireland', 'unb-gap'], ['unbalance', 'unb'],
  ])('%s', (q, id) => expect(search(set, q)[0].doc.id).toBe(id));
});
