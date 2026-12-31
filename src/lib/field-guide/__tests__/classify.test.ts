import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'fs';
import { classify, gbSize, gbType, type Area, type Kind, type Place } from '../classify';
import type { Guide } from '../types';

describe('GB Type', () => {
  it.each([[0.5, 11, 'A'], [1, 11, 'B'], [9.9, 33, 'B'], [10, 33, 'C'], [49.9, 33, 'C'], [50, 33, 'D'], [5, 132, 'D'], [5, 110, 'D']] as const)(
    '%d MW at %d kV is Type %s', (mw, kv, type) => expect(gbType(mw, kv)).toBe(type));
});

describe('GB size', () => {
  it.each([[100, 'ngte', 'Large'], [99.9, 'ngte', 'Medium'], [50, 'ngte', 'Medium'], [49.9, 'ngte', 'Small'], [30, 'spt', 'Large'], [29, 'spt', 'Small'],
    [10, 'shet', 'Large'], [9.9, 'shet', 'Small'], [10, 'offshore', 'Large']] as const)(
    '%d MW in %s is %s', (mw, area, size) => expect(gbSize(mw, area)).toBe(size));
});

describe('classify', () => {
  const text = (p: Parameters<typeof classify>[0]) => classify(p).lines.map(l => l.text).join(' | ');
  it('sends a 30 MW wind farm near Inverness to the Grid Code, not to G99 alone', () => {
    const p = { place: 'gb-dno', area: 'shet', kind: 'ppm', mw: 30, kv: 33 } as const;
    expect(text(p)).toMatch(/Type C.*Large.*NESO Grid Code/);
    expect(classify(p).sheet).toBe('wind-solar-gb-transmission');
  });
  it('keeps the same plant in Kent under G99', () => {
    const p = { place: 'gb-dno', area: 'ngte', kind: 'ppm', mw: 30, kv: 33 } as const;
    expect(text(p)).toMatch(/Type C.*Small.*G99/);
    expect(classify(p).sheet).toBe('wind-solar-gb-dno');
  });
  it('uses the 10 MW offshore limit only for a direct connection, not for a farm that lands on a DNO network', () => {
    const p = { area: 'offshore', kind: 'ppm', mw: 20, kv: 33 } as const;
    expect(text({ ...p, place: 'gb-dno' })).toMatch(/Small.*G99/);
    expect(classify({ ...p, place: 'gb-dno' }).sheet).toBe('wind-solar-gb-dno');
    expect(text({ ...p, place: 'gb-tx' })).toMatch(/Large/);
  });
  it('says which clause applies the PPM schedule to a battery on NI distribution', () => {
    expect(text({ place: 'ni-dist', area: 'ngte', kind: 'battery', mw: 20, kv: 33 })).toMatch(/CC\.S2\.2\.7\.2/);
    expect(text({ place: 'ni-tx', area: 'ngte', kind: 'battery', mw: 20, kv: 110 })).not.toMatch(/CC\.S2\.2\.7\.2/);
  });
  it('says that several engines are typed one by one', () => {
    expect(text({ place: 'gb-dno', area: 'ngte', kind: 'synchronous', mw: 20, kv: 11 })).toMatch(/Type C, if it is one machine.*each has its own Type/);
    expect(text({ place: 'gb-dno', area: 'ngte', kind: 'ppm', mw: 20, kv: 11 })).not.toMatch(/engine/);
  });
  it('calls a new Irish battery Non-RfG and a new Irish solar farm RfG', () => {
    expect(text({ place: 'ie', area: 'ngte', kind: 'battery', mw: 200, kv: 220 })).toMatch(/Non-RfG/);
    expect(text({ place: 'ie', area: 'ngte', kind: 'ppm', mw: 60, kv: 110 })).toMatch(/^RfG unit if it is new/);
  });

  const file = new URL('../../../data/field-guide/guide.json', import.meta.url);
  it.skipIf(!existsSync(file))('cites only clauses the guide holds, and opens only sheets that exist', () => {
    const guide = JSON.parse(readFileSync(file, 'utf8')) as Guide;
    const refs = new Set(guide.cited.map(c => c.ref));
    const sheets = new Set(guide.plants.map(p => p.id));
    for (const place of ['gb-tx', 'gb-dno', 'ie', 'ni-tx', 'ni-dist'] as Place[]) for (const area of ['ngte', 'spt', 'shet', 'offshore'] as Area[])
      for (const kind of ['battery', 'ppm', 'synchronous', 'syncon'] as Kind[]) for (const mw of [0.5, 5, 20, 60, 200]) {
        const a = classify({ place, area, kind, mw, kv: 33 });
        for (const l of a.lines) for (const r of l.refs) expect(refs.has(r), `${place} ${kind}: ${r}`).toBe(true);
        if (a.sheet && sheets.size) expect(sheets.has(a.sheet), a.sheet).toBe(true);
      }
  });
});
