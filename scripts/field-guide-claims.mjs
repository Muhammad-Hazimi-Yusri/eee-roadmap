/**
 * field-guide-claims.mjs
 *
 * Every checkable statement in the field guide, with a stable id and a hash of
 * its wording. Independent checks are recorded against that hash in
 * content/field-guide/_checks.yaml, so editing a statement automatically
 * returns it to "not checked": a tick can never outlive the words it was for.
 *
 *   node scripts/field-guide-claims.mjs                 summary of check status
 *   node scripts/field-guide-claims.mjs --json [topic]  dump claims as JSON
 */

import { createHash } from 'crypto';
import { pathToFileURL } from 'url';

const squash = s => String(s ?? '').replace(/\s+/g, ' ').trim();

export function claimHash(text, refs = []) {
  const cites = refs.map(r => `${r.kind}:${r.ref}:${r.pin ?? r.section ?? ''}`).join('|');
  return createHash('sha256').update(`${squash(text)}\n${cites}`).digest('hex').slice(0, 10);
}

export const slug = s => squash(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);

/** Flatten resolved topics into claims. Ids use titles, not positions, so reordering is safe. */
export function listClaims(topics, plants = []) {
  const out = [];
  // anchor: the element id on the topic page, so search results and checks can link to it.
  const add = (id, kind, text, refs, anchor) => out.push({ id, kind, anchor, text: squash(text), refs, hash: claimHash(text, refs) });
  for (const t of topics) {
    add(`${t.id}/summary`, 'summary', t.summary, [], 'main-content');
    add(`${t.id}/big-picture`, 'big-picture', t.bigPicture, [], 'picture');
    for (const [key, items] of [['idea', t.keyIdeas], ['pitfall', t.pitfalls], ['study', t.inStudies]]) {
      for (const it of items) add(`${t.id}/${key}/${slug(it.title)}`, key, `${it.title}. ${it.body}`, it.refs, `${key}-${slug(it.title)}`);
    }
    for (const row of t.matrix?.rows ?? []) {
      for (const [col, cell] of Object.entries(row.cells)) {
        add(`${t.id}/matrix/${slug(row.param)}/${col}`, 'matrix', `${row.param} [${col}]: ${cell.text}`, cell.refs, `row-${slug(row.param)}`);
      }
    }
    for (const ex of t.examples ?? []) {
      // The hash covers the working too, so a changed number or step drops the tick.
      const text = `${ex.title}. ${ex.question} Answer: ${ex.answer}`;
      // `drawn` is only another drawing of the same formula; the build proves both give one value.
      const working = JSON.stringify([ex.given, ex.steps.map(({ drawn: _, ...s }) => s), ex.takeaway]);
      out.push({ id: `${t.id}/example/${ex.id}`, kind: 'example', anchor: `example-${ex.id}`, text: squash(text), refs: ex.refs, hash: claimHash(`${text}\n${working}`, ex.refs) });
    }
  }
  for (const p of plants) {
    for (const [kind, rows] of [['counts', p.countsAs], ['number', p.numbers], ['owe', p.owe], ['ask', p.ask]]) {
      for (const r of rows) {
        const extra = [r.when && `When: ${r.when}`, r.where && `Measured at: ${r.where}`].filter(Boolean).join('. ');
        add(`plants/${p.id}/${kind}/${slug(r.label)}`, 'plant', `${p.title}. ${r.label}: ${r.text}${extra ? ` (${extra})` : ''}`, r.refs, r.anchor);
      }
    }
  }
  return out;
}

/** Evidence that is the reviewer's own reasoning or arithmetic, not a page they opened. */
export const REASONING = 'theory';

/**
 * Join claims to recorded checks. Status: checked (against a page) | reasoned (the
 * reviewer agreed from theory or arithmetic, no page opened) | stale (wording changed
 * since) | unchecked.
 */
export function applyChecks(claims, checks = {}) {
  const problems = [];
  const ids = new Set();
  const joined = claims.map(c => {
    if (ids.has(c.id)) problems.push(`duplicate claim id "${c.id}" — give the two items different titles`);
    ids.add(c.id);
    const k = checks[c.id];
    if (!k) return { ...c, status: 'unchecked', check: null };
    const reasoned = k.evidence?.length > 0 && k.evidence.every(e => e.doc === REASONING);
    return { ...c, status: k.hash !== c.hash ? 'stale' : reasoned ? 'reasoned' : 'checked', check: k };
  });
  for (const id of Object.keys(checks)) {
    if (!ids.has(id)) problems.push(`_checks.yaml records "${id}", which no longer exists`);
  }
  return { joined, problems };
}

async function main() {
  const { loadInputs, buildFieldGuide } = await import('./build-field-guide.mjs');
  const inputs = loadInputs();
  const { guide, errors } = buildFieldGuide(inputs);
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  const args = process.argv.slice(2);
  const only = args.find(a => !a.startsWith('--'));
  const { joined, problems } = applyChecks(listClaims(guide.topics, guide.plants), inputs.checks);
  const claims = only ? joined.filter(c => c.id.startsWith(`${only}/`)) : joined;
  if (args.includes('--json')) {
    console.log(JSON.stringify(claims.map(c => ({
      id: c.id, hash: c.hash, status: c.status, text: c.text,
      refs: c.refs.map(r => (r.kind === 'source' ? r.label : `${r.ref}${r.pin ? ` (${r.pin})` : ''}`)),
    })), null, 1));
    return;
  }
  const tally = {};
  for (const c of claims) {
    const topic = c.id.split('/')[0];
    (tally[topic] ??= { checked: 0, stale: 0, unchecked: 0 })[c.status]++;
  }
  console.table(tally);
  for (const p of problems) console.log(`⚠ ${p}`);
  if (args.includes('--open')) for (const c of claims.filter(c => c.status !== 'checked')) console.log(`${c.status.padEnd(9)} ${c.id}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
