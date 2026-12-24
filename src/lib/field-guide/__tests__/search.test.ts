import { describe, it, expect } from 'vitest';
import { parseQuery, search, type SearchDoc } from '../search';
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
