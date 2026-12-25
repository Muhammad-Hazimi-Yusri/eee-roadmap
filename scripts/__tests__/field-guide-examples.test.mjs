import { describe, it, expect } from 'vitest';
import katex from 'katex';
import { evaluateExample, fmt } from '../field-guide-examples.mjs';
import { listClaims, applyChecks, claimHash } from '../field-guide-claims.mjs';

const droop = () => ({
  id: 'droop', title: 'Droop', question: 'Frequency falls to {f} Hz.',
  given: [
    { name: 'P', tex: 'P_{RC}', value: 40, unit: 'MW' },
    { name: 'f', value: 49.9, unit: 'Hz', digits: 2 },
    { name: 's', value: 4, unit: '%' },
  ],
  steps: [
    { name: 'df', tex: '\\Delta f', expr: '50 - f', unit: 'Hz', digits: 2 },
    { name: 'dP', tex: '\\Delta P', expr: '(df/50)/(s/100)*P', unit: 'MW', digits: 2, expect: 2 },
  ],
  answer: 'It adds {dP} MW.',
});

describe('evaluateExample', () => {
  it('computes the numbers and fills them into the text', () => {
    const errors = [];
    const ex = evaluateExample(droop(), 't', errors);
    expect(errors).toEqual([]);
    expect(ex.question).toBe('Frequency falls to 49.90 Hz.');
    expect(ex.answer).toBe('It adds 2.00 MW.');
  });

  it('emits LaTeX that KaTeX accepts, including symbols after a multiplication', () => {
    const ex = evaluateExample(droop(), 't', []);
    for (const line of [...ex.given, ...ex.steps]) {
      expect(() => katex.renderToString(line.tex, { throwOnError: true })).not.toThrow();
    }
  });

  it('fails when the computed value disagrees with the separately worked one', () => {
    const bad = droop();
    bad.steps[1].expect = 1.7;
    const errors = [];
    expect(evaluateExample(bad, 't', errors)).toBeNull();
    expect(errors[0]).toContain('author expected 1.7');
  });

  it('fails on undefined names, repeated names and a missing expect', () => {
    const run = change => { const ex = droop(); change(ex); const e = []; evaluateExample(ex, 't', e); return e.join('\n'); };
    expect(run(ex => { ex.steps[0].expr = '50 - g'; })).toContain('undefined g');
    expect(run(ex => { ex.steps[1].name = 'f'; })).toContain('defined twice');
    expect(run(ex => { delete ex.steps[1].expect; })).toContain('independently worked');
    expect(run(ex => { ex.answer = '{nope}'; })).toContain('undefined {nope}');
  });

  it('formats with fixed digits or six significant figures', () => {
    expect(fmt(0.1 + 0.2)).toBe('0.3');
    expect(fmt(2, 2)).toBe('2.00');
  });
});

describe('stacked fractions', () => {
  const ex = (expr, expect) => ({ id: 'x', title: 'T', question: 'Q', answer: '{d}', given: [
    { name: 'f', value: 49.3 }, { name: 's', value: 1.2 }, { name: 'P', value: 40 }],
  steps: [{ name: 'd', expr, expect, digits: 1 }] });
  it('are drawn as one, and the formula as written is kept', () => {
    const errors = [];
    const [step] = evaluateExample(ex('(49.5 - f) / 50 / (s / 100) * P', 13.3), 'test', errors).steps;
    expect(errors).toEqual([]);
    expect(step.drawn.match(/frac/g)).toHaveLength(2);
    expect(step.tex.match(/frac/g).length).toBeGreaterThan(2);
    expect(step.drawn).toContain('= 13.3');
  });
  it('leaves a single fraction alone', () => {
    expect(evaluateExample(ex('P * f / 50', 39.44), 'test', []).steps[0].drawn).toBeUndefined();
  });
});

describe('independent checks', () => {
  const topic = body => ({
    id: 't', summary: 'S', bigPicture: 'B', pitfalls: [], inStudies: [], examples: [],
    keyIdeas: [{ title: 'Idea one', body, refs: [{ kind: 'clause', ref: 'd/1', pin: null }] }],
  });

  it('drops a tick when the wording or the citation changes', () => {
    const before = listClaims([topic('Four percent.')]);
    const id = 't/idea/idea-one';
    const checks = { [id]: { hash: before.find(c => c.id === id).hash } };
    const status = claims => applyChecks(claims, checks).joined.find(c => c.id === id).status;
    expect(status(before)).toBe('checked');
    expect(status(listClaims([topic('Five percent.')]))).toBe('stale');
    expect(claimHash('x', [{ kind: 'clause', ref: 'a' }])).not.toBe(claimHash('x', [{ kind: 'clause', ref: 'b' }]));
  });

  it('drops a worked example\'s tick when a number in it changes', () => {
    const withSteps = v => ({ ...topic('x'), examples: [{
      id: 'e', title: 'E', question: 'Q?', refs: [], given: [], answer: `It is ${v}.`, takeaway: 'T',
      steps: [{ name: 'a', tex: 'a', substituted: `= ${v}` }],
    }] });
    const hash = v => listClaims([withSteps(v)]).find(c => c.id === 't/example/e').hash;
    expect(hash(500)).not.toBe(hash(740));
    expect(hash(500)).toBe(hash(500));
  });

  it('tells a page check from a reasoning check', () => {
    const claims = listClaims([topic('x')]);
    const hash = claims.find(c => c.id === 't/idea/idea-one').hash;
    const status = docs => applyChecks(claims, { 't/idea/idea-one': { hash, evidence: docs.map(doc => ({ doc })) } })
      .joined.find(c => c.id === 't/idea/idea-one').status;
    expect(status(['grid-code', 'theory'])).toBe('checked');
    expect(status(['theory'])).toBe('reasoned');
  });

  it('ignores line wrapping, and reports checks for statements that no longer exist', () => {
    expect(claimHash('a  b\nc')).toBe(claimHash('a b c'));
    expect(applyChecks([], { 't/idea/gone': { hash: 'x' } }).problems[0]).toContain('no longer exists');
  });
});
