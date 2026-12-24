/**
 * merge-field-guide-draft.mjs
 *
 * Adds a drafted topic to the field guide:
 *   node scripts/merge-field-guide-draft.mjs <draft-folder> <visual-key> <Component> "<caption>"
 *
 * The folder holds topic.yaml, clauses.yaml, documents.yaml and Visual.astro.
 * References and documents that already exist are never overwritten; a different
 * page, version or URL is reported so a person can decide.
 */

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'fs';
import { join, dirname, basename } from 'path';
import { fileURLToPath } from 'url';
import YAML from 'yaml';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const [draft, key, component, caption] = process.argv.slice(2);
if (!caption) { console.error('usage: merge-field-guide-draft.mjs <folder> <visual-key> <Component> "<caption>"'); process.exit(1); }
const name = basename(draft);
const read = p => readFileSync(p, 'utf-8').replace(/\r\n/g, '\n');

function mergeList(target, file, top, idField) {
  if (!existsSync(file)) return;
  const current = read(target);
  const have = new Map(YAML.parse(current)[top].map(e => [e[idField], e]));
  const raw = read(file).split('\n').filter(l => !/^\s*#/.test(l)).join('\n');
  const parsed = YAML.parse(raw);
  const entries = Array.isArray(parsed) ? parsed : parsed?.[top] ?? [];
  const blocks = raw.split(new RegExp(`^(?=[ \\t]*- ${idField}: )`, 'm')).slice(1);
  if (blocks.length !== entries.length) throw new Error(`${file}: ${blocks.length} blocks but ${entries.length} entries`);
  const added = [];
  entries.forEach((e, i) => {
    const old = have.get(e[idField]);
    if (old) {
      const diff = ['pageStart', 'version', 'pdfUrl'].filter(k => k in e && old[k] !== e[k]).map(k => `${k}: kept ${old[k]}, draft has ${e[k]}`);
      console.log(`  exists  ${e[idField]}${diff.length ? `  ⚠ ${diff.join('; ')}` : ''}`);
      return;
    }
    const lead = blocks[i].length - blocks[i].trimStart().length;
    added.push(blocks[i].trimEnd().split('\n').map(l => (l.trim() ? `  ${l.slice(lead)}` : '')).join('\n'));
  });
  if (added.length) writeFileSync(target, `${current.trimEnd()}\n\n  # ─── Added with the ${name} topic ───\n\n${added.join('\n\n')}\n`);
  console.log(`  ${basename(target)}: +${added.length}`);
}

mergeList(join(ROOT, 'content/standards/_catalogue.yaml'), join(draft, 'documents.yaml'), 'documents', 'id');
mergeList(join(ROOT, 'content/standards/_clauses.yaml'), join(draft, 'clauses.yaml'), 'clauses', 'ref');

const topic = read(join(draft, 'topic.yaml')).replace(/^visuals:.*\n(?:\s+- .*\n)*/m, `visuals: [${key}]\n`);
writeFileSync(join(ROOT, `content/field-guide/${name}.yaml`), topic);

const dir = join(ROOT, 'src/components/field-guide');
copyFileSync(join(draft, 'Visual.astro'), join(dir, `${component}.astro`));
const slot = join(dir, 'VisualSlot.astro');
let v = read(slot);
if (!v.includes(`kind === '${key}'`)) {
  v = v.replace('\n\ninterface Props {', `\nimport ${component} from './${component}.astro';\n\ninterface Props {`)
    .replace('};\n---', `  '${key}': ${JSON.stringify(caption).replace(/^"|"$/g, "'")},\n};\n---`)
    .replace('  <figcaption>', `  {kind === '${key}' && <${component} />}\n  <figcaption>`);
  writeFileSync(slot, v);
}
const build = join(ROOT, 'scripts/build-field-guide.mjs');
let b = read(build);
if (!b.includes(`'${key}'`)) writeFileSync(build, b.replace("  'droop-explorer', 'frequency-timeline',\n", `  'droop-explorer', 'frequency-timeline',\n  '${key}',\n`));
console.log(`  merged ${name}`);
