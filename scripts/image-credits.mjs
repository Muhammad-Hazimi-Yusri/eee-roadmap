/**
 * image-credits.mjs
 *
 * Every Wikimedia Commons image on the site needs its author and licence shown
 * (CC BY and CC BY-SA require it). This keeps content/image-credits.json in step.
 *
 *   node scripts/image-credits.mjs          check only, no network: exits 1 if an image has no credit
 *   node scripts/image-credits.mjs --fetch  ask Commons about new images and drop unused ones
 *
 * An image Commons does not have is reported and never credited, so a broken link fails the check.
 */

import { readFileSync, readdirSync, writeFileSync, existsSync } from 'fs';
import { join, dirname, relative } from 'path';
import { fileURLToPath } from 'url';

/* global URLSearchParams, setTimeout */
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'content/image-credits.json');
const IMAGE = /https?:\/\/(?:commons\.wikimedia\.org\/wiki\/Special:FilePath\/|upload\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/)([^\s"'<>]*?\.(?:svg|png|jpe?g|gif))/gi;

/** Pure: the Commons file names in a text, as Commons spells them. */
export function commonsImages(text) {
  const names = new Set();
  for (const [, raw] of text.matchAll(IMAGE)) {
    let name;
    try { name = decodeURIComponent(raw); } catch { name = raw; }
    name = name.replace(/_/g, ' ').trim();
    names.add(name[0].toUpperCase() + name.slice(1));
  }
  return names;
}

/** Commons returns credit lines as HTML, sometimes with notes about the upload. */
export function cleanAuthor(html) {
  const text = (html ?? '').replace(/<[^>]+>/g, ' ').replace(/(?:\s|&nbsp;|&#160;)+/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;/g, "'").replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ').replace(/\(\s*talk\s*(?:·\s*contribs\s*)?\)/gi, '').replace(/^\d+px\s+/, '')
    .replace(/No machine-readable author provided\.\s*(.*?) assumed.*$/, '$1')
    .replace(/^(?:The )?original uploader was (.*?) at (?:English Wikipedia|[a-z]+\.wikipedia)\s*\.?\s*$/i, '$1')
    .replace(/\s\d\d:\d\d, \d+ \w+ \d{4} \(UTC\)/g, '').replace(/\s*This photo was taken with.*$/i, '').replace(/\s*\(no mention of.*?\)/i, '')
    .replace(/\b(?:en:)?User:/gi, '').replace(/\s+/g, ' ').replace(/ ([,.])/g, '$1').trim();
  // Someone's email address as a user name: point to the file page instead of printing it.
  if (/\S@\S/.test(text)) return 'see file page';
  return /^(me|own work|unknown.*)$/i.test(text) ? '' : text.slice(0, 160);
}

function usedImages() {
  const used = new Map();
  const walk = dir => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      if (e.isDirectory()) { if (relative(ROOT, p).replace(/\\/g, '/') !== 'src/data') walk(p); }
      else if (/\.(ya?ml|astro|tsx?)$/.test(e.name)) {
        for (const n of commonsImages(readFileSync(p, 'utf-8'))) {
          used.set(n, [...(used.get(n) ?? []), relative(ROOT, p).replace(/\\/g, '/')]);
        }
      }
    }
  };
  walk(join(ROOT, 'content'));
  walk(join(ROOT, 'src'));
  return used;
}

async function lookUp(names) {
  const query = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', prop: 'imageinfo', iiprop: 'extmetadata|url|user',
    redirects: '1', titles: names.map(n => `File:${n}`).join('|'),
  });
  const res = await fetch(`https://commons.wikimedia.org/w/api.php?${query}`, { headers: { 'User-Agent': 'image-credit-check/1.0' } });
  if (!res.ok) throw new Error(`Commons answered ${res.status}; wait a few minutes and run this again`);
  const { query: q } = await res.json();
  const from = new Map([...(q.normalized ?? []), ...(q.redirects ?? [])].map(x => [x.to, x.from]));
  const found = {};
  for (const page of q.pages) {
    const info = page.imageinfo?.[0];
    if (!info) continue;
    let asked = page.title;
    while (from.has(asked) && from.get(asked) !== asked) asked = from.get(asked);
    const m = info.extmetadata ?? {};
    found[asked.replace(/^File:/, '')] = {
      author: cleanAuthor(m.Artist?.value) || info.user,
      licence: m.LicenseShortName?.value ?? 'see file page',
      ...(m.LicenseUrl?.value && { licenceUrl: m.LicenseUrl.value.replace(/^\/\//, 'https://') }),
      page: info.descriptionurl,
    };
  }
  return found;
}

async function main() {
  const used = usedImages();
  const known = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf-8')) : {};
  let credits = known;
  if (process.argv.includes('--fetch')) {
    const todo = [...used.keys()].filter(n => !known[n]);
    credits = Object.fromEntries(Object.entries(known).filter(([n]) => used.has(n)));
    for (let i = 0; i < todo.length; i += 40) {
      if (i > 0) await new Promise(r => setTimeout(r, 3000)); // Commons limits bursts
      Object.assign(credits, await lookUp(todo.slice(i, i + 40)));
    }
    const sorted = Object.fromEntries(Object.entries(credits).sort(([a], [b]) => a.localeCompare(b)));
    writeFileSync(OUT, JSON.stringify(sorted, null, 2) + '\n');
  }
  const missing = [...used.keys()].filter(n => !credits[n]).sort();
  for (const n of missing) console.error(`  ❌ no credit for "${n}" in ${used.get(n).join(', ')}`);
  console.log(`🖼️  ${used.size - missing.length} of ${used.size} Wikimedia images credited`);
  if (missing.length) {
    console.error('  Run: node scripts/image-credits.mjs --fetch. If it is still listed, the file does not exist on Commons.');
    process.exit(1);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
