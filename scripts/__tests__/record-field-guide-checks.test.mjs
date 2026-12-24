import { describe, it, expect } from 'vitest';
import { recordChecks } from '../record-field-guide-checks.mjs';

const claim = { id: 't/idea/a', hash: 'h1' };
const round = (verdict, hash = 'h1') => ({
  claims: [{ id: claim.id, hash }],
  results: verdict ? [{ id: claim.id, hash, verdict, evidence: [{ doc: 'd', clause: 'c', page: 3, note: 'n' }] }] : [],
});

describe('recordChecks', () => {
  it('needs every reviewer who saw the wording to pass it', () => {
    expect(recordChecks([claim], [[round('ok'), round('ok')]]).checks[claim.id].evidence).toHaveLength(2);
    expect(recordChecks([claim], [[round('ok'), round('imprecise')]]).open).toEqual([claim.id]);
    expect(recordChecks([claim], [[round('ok'), round(null)]]).open).toEqual([claim.id]);
  });

  it('does not count a statement nobody could judge', () => {
    expect(recordChecks([claim], [[round('unchecked')]]).open).toEqual([claim.id]);
    expect(recordChecks([claim], [[round('n/a')]]).open).toEqual([claim.id]);
    expect(recordChecks([claim], [[round('n/a'), round('ok')]]).open).toEqual([]);
  });

  it('ignores a check of older wording, but keeps earlier records for wording that has not changed', () => {
    expect(recordChecks([claim], [[round('ok', 'h0')]]).open).toEqual([claim.id]);
    const old = { [claim.id]: { hash: 'h1', date: 'x', evidence: [] } };
    expect(recordChecks([claim], [], old).checks[claim.id].date).toBe('x');
    expect(recordChecks([{ ...claim, hash: 'h2' }], [], old).open).toEqual([claim.id]);
  });

  it('lets a later round overrule an earlier one, in both directions', () => {
    expect(recordChecks([claim], [[round('cite')], [round('ok')]]).open).toEqual([]);
    expect(recordChecks([claim], [[round('ok')], [round('imprecise')]]).open).toEqual([claim.id]);
    expect(recordChecks([claim], [[round('cite')], [round('ok')]]).checks[claim.id].evidence).toHaveLength(1);
  });

  it('keeps a shortlist reason even while the statement is open', () => {
    const old = { [claim.id]: { hash: 'h0', spot: 'why', evidence: [] } };
    expect(recordChecks([claim], [], old).checks[claim.id].spot).toBe('why');
  });
});
