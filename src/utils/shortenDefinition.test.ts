import { describe, it, expect } from 'vitest';
import { shortenDefinition } from './shortenDefinition';

describe('shortenDefinition', () => {
  it('leaves a short text alone', () => {
    expect(shortenDefinition('Ratio of real\nto apparent power.\n', 200)).toBe('Ratio of real to apparent power.');
  });
  it('stops at a whole word', () => {
    expect(shortenDefinition('one two three, four five', 15)).toBe('one two three…');
  });
  it('never cuts a formula, also one with spaces in it', () => {
    const text = 'For sine waves $Q = VI \\sin \\phi$, in VAr.';
    expect(shortenDefinition(text, 17)).toBe('For sine waves…');
    expect(shortenDefinition(text, 200)).toBe(text);
  });
  it('counts a formula by what is seen, not by its code', () => {
    expect(shortenDefinition('So $\\frac{\\omega_{0}}{\\omega_{1}}$ is large', 20)).toBe('So $\\frac{\\omega_{0}}{\\omega_{1}}$ is large');
  });
});
