/**
 * record-field-guide-checks.mjs
 *
 * Turns reviewers' result files into content/field-guide/_checks.yaml.
 *
 *   node scripts/record-field-guide-checks.mjs <folder> <round>[,<round>] [<round> ...]
 *
 * Each round is a pair of files: <round>-claims.json (what the reviewer was given,
 * [{id, hash}]) and <round>-result.json ([{id, hash, verdict, evidence}]).
 * Rounds joined by a comma ran side by side, each on its own rulebooks: all of them must
 * pass a statement. Rounds separated by spaces are oldest first, and the last one to see
 * the current wording decides, because a later round re-checks what an earlier one faulted.
 * One "wrong", "imprecise" or "cite", or no answer, leaves a statement unchecked.
 * Existing records for unchanged wording are kept.
 */

import { readFileSync, writeFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import YAML from 'yaml';
import { loadInputs, buildFieldGuide } from './build-field-guide.mjs';
import { listClaims } from './field-guide-claims.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'content/field-guide/_checks.yaml');

/** Pure: current claims + groups of parallel rounds + old records → new records. */
export function recordChecks(claims, groups, previous = {}, date = '') {
  const checks = {};
  const open = [];
  for (const c of claims) {
    const spot = previous[c.id]?.spot;
    const same = x => x.id === c.id && x.hash === c.hash;
    const seen = groups.map(g => g.filter(r => r.claims.some(same))).filter(g => g.length > 0);
    const given = seen.at(-1) ?? [];
    const answers = given.map(r => r.results.find(same));
    const passed = given.length > 0 && answers.every(a => a?.verdict === 'ok' || a?.verdict === 'n/a')
      && answers.some(a => a?.verdict === 'ok');
    if (passed) {
      const evidence = seen.flat().map(r => r.results.find(same)).filter(a => a?.verdict === 'ok').flatMap(a => a.evidence ?? []).map(({ doc, clause, page, note }) => ({ doc, clause, page: page ?? 0, note }));
      checks[c.id] = { hash: c.hash, date, ...(spot && { spot }), evidence };
    } else if (previous[c.id]?.hash === c.hash && given.length === 0) {
      checks[c.id] = previous[c.id];
    } else {
      open.push(c.id);
      if (spot) checks[c.id] = { hash: '', date: '', spot, evidence: [] };
    }
  }
  return { checks, open };
}

function main() {
  const [folder, ...names] = process.argv.slice(2);
  const { guide, errors } = buildFieldGuide({ ...loadInputs(), checks: {} });
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  const json = p => JSON.parse(readFileSync(p, 'utf-8'));
  const read = n => ({ claims: json(join(folder, `${n}-claims.json`)), results: json(join(folder, `${n}-result.json`)) });
  const groups = names.map(g => g.split(',').map(read));
  const previous = existsSync(OUT) ? YAML.parse(readFileSync(OUT, 'utf-8'))?.checks ?? {} : {};
  const claims = listClaims(guide.topics, guide.plants);
  const { checks, open } = recordChecks(claims, groups, previous, new Date().toISOString().slice(0, 10));
  const header = '# Independent checks of field-guide statements, written by scripts/record-field-guide-checks.mjs.\n'
    + '# `hash` is the wording and citations that were checked: edit a statement and its tick goes.\n'
    + '# `spot` puts a statement on the ten-minute shortlist and says why.\n';
  writeFileSync(OUT, header + YAML.stringify({ checks }, { lineWidth: 0 }));
  console.log(`${claims.length - open.length} of ${claims.length} reviewed (the site counts those reviewed without a page apart); ${open.length} open`);
  if (process.env.OPEN) console.log(open.join('\n'));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
