// Tests for the field-guide build: the real content must resolve cleanly,
// and broken references must be reported rather than silently dropped.

import { describe, it, expect } from 'vitest';
import { readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { loadInputs, buildFieldGuide, VISUALS } from '../build-field-guide.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const FIXED_TIME = { generatedAt: '2026-10-24T00:00:00.000Z' };

function withTopic(inputs, patch) {
  const [first, ...rest] = inputs.topics;
  return { ...inputs, topics: [{ ...first, data: { ...first.data, ...patch } }, ...rest] };
}

describe('build-field-guide on the real content', () => {
  const inputs = loadInputs();
  const { guide, errors } = buildFieldGuide(inputs, FIXED_TIME);

  it('resolves every reference', () => {
    expect(errors).toEqual([]);
  });

  it('emits every topic file, in order, with no two sharing a place', () => {
    const files = readdirSync(join(ROOT, 'content', 'field-guide')).filter(f => /^[a-z].*\.yaml$/.test(f)).map(f => f.replace('.yaml', ''));
    expect(guide.topics.map(t => t.id).sort()).toEqual(files.sort());
    const orders = guide.topics.map(t => t.order);
    expect(orders).toEqual([...new Set(orders)].sort((a, b) => a - b));
  });

  it('every topic has a visual, key ideas, a matrix and a reading list (empty only if we hold no book on it)', () => {
    for (const t of guide.topics) {
      expect(t.visuals.length, t.id).toBeGreaterThan(0);
      expect(t.keyIdeas.length, t.id).toBeGreaterThan(0);
      expect(t.matrix?.rows.length, t.id).toBeGreaterThan(0);
      if (!['power-quality', 'planning-standards'].includes(t.id)) expect(t.reading.length, t.id).toBeGreaterThan(0);
      for (const v of t.visuals) expect(VISUALS.has(v)).toBe(true);
    }
  });

  it('every key idea cites at least one clause, document or source', () => {
    for (const t of guide.topics) {
      for (const k of t.keyIdeas) expect(k.refs.length, `${t.id}: ${k.title}`).toBeGreaterThan(0);
    }
  });

  it('clause refs carry a document, a link and a viewer target', () => {
    const clauseRefs = guide.topics.flatMap(t => t.keyIdeas.flatMap(k => k.refs)).filter(r => r.kind === 'clause');
    expect(clauseRefs.length).toBeGreaterThan(10);
    for (const r of clauseRefs) {
      expect(r.doc.id).toBeTruthy();
      expect(r.href).toMatch(/^https:\/\//);
      expect(r.viewer.doc).toBe(r.doc.id);
    }
  });

  it('lists every document that a statement refers to once, with a link for the credits page', () => {
    const used = new Set(guide.claims.flatMap(c => c.refs).filter(r => r.kind !== 'source').map(r => r.doc.id));
    expect(guide.documents.map(d => d.id).sort()).toEqual([...used].sort());
    for (const d of guide.documents) expect(d.href, d.id).toMatch(/^https:\/\//);
  });

  it('pinned PDF pages become #page deep links', () => {
    const scu = guide.cited.find(c => c.ref === 'eirgrid-grid-code/SCU1');
    expect(scu.href).toMatch(/GridCodeVersion18\.pdf#page=431$/);
  });

  it('concepts resolve to names and roadmap locations', () => {
    const swing = guide.topics.flatMap(t => t.concepts).find(c => c.id === 'the-swing-equation');
    expect(swing.name).toBeTruthy();
    expect(swing.locations.length).toBeGreaterThan(0);
    expect(swing.locations[0]).toHaveProperty('track');
    expect(swing.locations[0]).toHaveProperty('topicId');
  });

  it('textbook refs carry their verification status', () => {
    const reading = guide.topics.flatMap(t => t.reading);
    const kundur13 = reading.find(r => r.ref === 'kundur-1994' && r.label.includes('ch. 13'));
    expect(kundur13.status).toBe('inferred');
    const mach = reading.find(r => r.ref === 'machowski-2020' && r.label.includes('§6.3.4'));
    expect(mach.status).toBe('checked');
    expect(mach.page).toBe(252);
  });
});

describe('build-field-guide error reporting', () => {
  const inputs = loadInputs();

  it('reports an unknown clause', () => {
    const bad = withTopic(inputs, { keyIdeas: [{ title: 'x', body: 'y', refs: ['grid-code/ECC.9.9.9'] }] });
    const { errors } = buildFieldGuide(bad, FIXED_TIME);
    expect(errors.some(e => e.includes('unknown clause "grid-code/ECC.9.9.9"'))).toBe(true);
  });

  it('reports an unknown source section', () => {
    const bad = withTopic(inputs, { reading: [{ source: 'machowski-2020', section: '99.9' }] });
    const { errors } = buildFieldGuide(bad, FIXED_TIME);
    expect(errors.some(e => e.includes('has no section "99.9"'))).toBe(true);
  });

  it('reports a table cell that is there but says nothing, instead of showing it as blank', () => {
    const rows = [{ param: 'p', cells: { GB: null, IE: { text: '' }, NI: { text: 'fine' } } }];
    const { errors } = buildFieldGuide(withTopic(inputs, { matrix: { caption: '', rows } }), FIXED_TIME);
    expect(errors.filter(e => /empty cell/.test(e))).toHaveLength(2);
  });

  it('builds a plant sheet, and refuses rows without a reference or with a dead link', () => {
    const row = { label: 'Ride-through', text: '0.15 pu for 625 ms', refs: ['eirgrid-grid-code/PPM1.4.1'], see: 'fault-ride-through/Deepest dip to ride through' };
    const sheet = { id: 'p', title: 'Battery, Ireland', column: 'IE', applies: 'A battery.', counts_as: [row], numbers: [row], owe: [row], ask: [row] };
    const good = buildFieldGuide({ ...inputs, checks: {}, plants: [sheet] }, FIXED_TIME);
    expect(good.errors).toEqual([]);
    expect(good.guide.plants[0].numbers[0].see).toEqual({ topic: 'fault-ride-through', title: 'Deepest dip to ride through', anchor: 'row-deepest-dip-to-ride-through' });
    expect(good.guide.claims.map(c => c.id)).toContain('plants/p/number/ride-through');
    const bad = { ...sheet, numbers: [{ ...row, refs: [] }], ask: [{ ...row, see: 'fault-ride-through/No such row' }] };
    const { errors } = buildFieldGuide({ ...inputs, checks: {}, plants: [bad] }, FIXED_TIME);
    expect(errors.join('\n')).toMatch(/needs at least one reference[\s\S]*not on the site/);
  });

  it('reports an unknown concept, visual, related topic and matrix column', () => {
    const bad = withTopic(inputs, {
      concepts: ['no-such-concept'],
      visuals: ['no-such-visual'],
      related: ['no-such-topic'],
      matrix: { caption: '', rows: [{ param: 'p', cells: { XX: { text: 't' } } }] },
    });
    const { errors } = buildFieldGuide(bad, FIXED_TIME);
    expect(errors.some(e => e.includes('unknown concept "no-such-concept"'))).toBe(true);
    expect(errors.some(e => e.includes('unknown visual "no-such-visual"'))).toBe(true);
    expect(errors.some(e => e.includes('unknown related topic "no-such-topic"'))).toBe(true);
    expect(errors.some(e => e.includes('unknown column "XX"'))).toBe(true);
  });

  it('reports a topic whose id does not match its file name', () => {
    const bad = withTopic(inputs, { id: 'renamed' });
    const { errors } = buildFieldGuide(bad, FIXED_TIME);
    expect(errors.some(e => e.includes('must match the file name'))).toBe(true);
  });
});
