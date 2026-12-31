import { describe, it, expect } from 'vitest';
import { buildMatches, createMatcher, plainText } from '../glossary-match.mjs';

const entries = [
  { id: 'ask', term: 'Amplitude Shift Keying', acronyms: ['ASK'] },
  { id: 'pf', term: 'Power Factor', acronyms: ['PF', 'pf'] },
  { id: 'opamp', term: 'Operational Amplifier', acronyms: ['Op-amp'] },
  { id: 'machine', term: 'Finite State Machine', acronyms: ['FSM'], only_in: ['core'] },
  { id: 'mode', term: 'Frequency Sensitive Mode', acronyms: ['FSM'], only_in: ['grid'] },
  { id: 'quality', term: 'Quality Factor', acronyms: ['High-Q', { text: 'Q', only_in: ['basics/ac/Resonance'] }] },
  { id: 'reactive', term: 'Reactive Power', acronyms: [{ text: 'Q', only_in: ['grid', 'basics/ac/Power factor'] }] },
];
const matcher = createMatcher(buildMatches(entries));
const found = (text, place) => matcher(place).find(text).map(m => `${m.text}=${m.id}`);

describe('glossary matching', () => {
  it('takes short forms by their exact capitals', () => {
    expect(found('Ask the operator, then ask again. ASK is a modulation.', 'core')).toEqual(['ASK=ask']);
    expect(found('a 10 pF capacitor at 0.95 pf', 'core')).toEqual(['pf=pf']);
  });
  it('takes names and word-like short forms in any capitals', () => {
    expect(found('Power factor of an op-amp', 'core')).toEqual(['Power factor=pf', 'op-amp=opamp']);
  });
  it('gives one short form the meaning of the place', () => {
    expect(found('FSM', 'core/logic')).toEqual(['FSM=machine']);
    expect(found('FSM', 'grid/codes/Key requirements')).toEqual(['FSM=mode']);
    expect(found('FSM', 'other')).toEqual([]);
    expect(found('Q', 'basics/ac/Resonance')).toEqual(['Q=quality']);
    expect(found('Q', 'basics/ac/Power factor')).toEqual(['Q=reactive']);
    expect(found('Q', 'basics/ac')).toEqual([]);
  });
  it('does not take a place whose name only starts the same', () => {
    expect(found('FSM', 'core-extras/logic')).toEqual([]);
  });
  it('prefers the longer form', () => {
    expect(found('High-Q loads absorb Q', 'grid')).toEqual(['High-Q=quality', 'Q=reactive']);
  });
  it('refuses two meanings in the same place', () => {
    const clash = (a, b) => () => buildMatches([
      { id: 'a', term: 'First', acronyms: [{ text: 'XY', only_in: a }] },
      { id: 'b', term: 'Second', acronyms: [{ text: 'XY', only_in: b }] },
    ]);
    expect(clash(['grid'], ['grid/codes'])).toThrow(/XY/);
    expect(clash(undefined, ['grid'])).toThrow(/XY/);
    expect(clash(['grid'], ['core'])).not.toThrow();
  });
  it('leaves formulas, code and addresses out of the plain text', () => {
    expect(plainText('A $V_{ASK}$ `ASK` ![ASK](https://x.org/ASK.svg) $$ASK$$ [the ASK note](https://x.org/ASK) end').replace(/\s+/g, ' ').trim())
      .toBe('A the ASK note end');
  });
});
