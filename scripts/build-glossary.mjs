/**
 * Builds glossary JSON from YAML and generates reverse index.
 * Run via: npm run build:glossary
 */

import { readFileSync, writeFileSync, existsSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import YAML from 'yaml';
import { buildMatches, createMatcher, plainText } from './glossary-match.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const CONTENT_DIR = join(ROOT, 'content');
const DATA_DIR = join(ROOT, 'src/data');
const GLOSSARY_PATH = join(CONTENT_DIR, '_glossary.yaml');
const OUTPUT_PATH = join(DATA_DIR, '_glossary.json');

/**
 * Slugify a term for use as ID
 * e.g., "Ohm's Law" → "ohms-law"
 */
function slugify(text) {
  return text
    .toLowerCase()
    .replace(/['']/g, '')      // Remove apostrophes
    .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric with hyphens
    .replace(/^-|-$/g, '');      // Trim leading/trailing hyphens
}

/**
 * Scan all roadmap content and build reverse index. Also returns every place,
 * so that a mistyped only_in is noticed.
 */
function buildReverseIndex(terms, matcher) {
  const places = new Set();
  // Initialize appears_in for each term
  const appearsIn = {};
  for (const entry of terms) {
    appearsIn[entry.id] = [];
  }
  
  // Find all roadmap JSON files
  const jsonFiles = readdirSync(DATA_DIR)
    .filter(f => f.endsWith('.json'))
    .filter(f => !['sample.json', '_glossary.json', 'pdf-manifest.json', 'search-index.json', 'graph-data.json', 'concept-library.json', 'standards-index.json'].includes(f));
  
  for (const file of jsonFiles) {
    const trackSlug = file.replace('.json', '');
    const data = JSON.parse(readFileSync(join(DATA_DIR, file), 'utf-8'));
    const trackTitle = data.meta?.title || trackSlug;
    
    for (const section of data.sections || []) {
      for (const topic of section.items || []) {
        // Every text is read with the meanings of the place it stands in
        const topicPlace = `${trackSlug}/${topic.id}`;
        const texts = [[topicPlace, [topic.description, ...(topic.outcomes || [])].join(' ')]];
        for (const c of topic.concepts || []) texts.push([`${topicPlace}/${c.name}`, `${c.name} ${plainText(c.notes)}`]);
        places.add(trackSlug);
        for (const [place] of texts) places.add(place);

        const foundTermIds = new Set(texts.flatMap(([place, text]) => matcher(place).find(text).map(m => m.id)));
        
        // Add to reverse index
        for (const termId of foundTermIds) {
          // Avoid duplicates for same topic
          const existing = appearsIn[termId];
          if (!existing.some(e => e.track === trackSlug && e.topicId === topic.id)) {
            existing.push({
              track: trackSlug,
              trackTitle,
              topicId: topic.id,
              topicTitle: topic.title,
              sectionId: section.id,
              sectionTitle: section.title
            });
          }
        }
      }
    }
  }
  
  return { appearsIn, places };
}

function buildGlossary() {
  console.log('📖 Building glossary...\n');
  
  // Check if glossary file exists
  if (!existsSync(GLOSSARY_PATH)) {
    console.log('  ⚠️  No _glossary.yaml found, skipping');
    return;
  }
  
  // Parse YAML
  const yamlContent = readFileSync(GLOSSARY_PATH, 'utf-8');
  const data = YAML.parse(yamlContent);
  
  if (!data.terms || !Array.isArray(data.terms)) {
    console.log('  ❌ Invalid glossary format: missing "terms" array');
    process.exit(1);
  }
  
  // Process terms
  const entries = data.terms.map(entry => ({ ...entry, id: slugify(entry.term) }));
  const matches = buildMatches(entries);
  const terms = entries.map(entry => ({
    id: entry.id,
    term: entry.term,
    acronyms: (entry.acronyms || []).map(a => (typeof a === 'string' ? a : a.text)),
    categories: entry.categories || ['general'],
    definition: entry.definition || '',
    see_also: entry.see_also || []
  }));
  
  console.log(`  📝 Loaded ${terms.length} terms`);
  
  console.log(`  🔑 ${matches.length} words to match`);
  
  // Build reverse index (scan roadmap content)
  const { appearsIn, places } = buildReverseIndex(terms, createMatcher(matches));
  const unknown = matches.flatMap(m => (m.only_in || []).filter(p => !places.has(p)).map(p => `${m.text}: ${p}`));
  if (unknown.length) {
    console.log(`  ❌ only_in names places that don't exist:\n     ${unknown.join('\n     ')}`);
    process.exit(1);
  }
  
  // "See also" names one term: a short form with two meanings would lead to either
  const wrongLinks = terms.flatMap(t => t.see_also
    .filter(ref => terms.filter(o => o.term === ref || o.acronyms.includes(ref)).length !== 1)
    .map(ref => `${t.term}: ${ref}`));
  if (wrongLinks.length) {
    console.log(`  ❌ see_also must name exactly one term:\n     ${wrongLinks.join('\n     ')}`);
    process.exit(1);
  }

  // Attach appears_in to each term
  for (const entry of terms) {
    entry.appears_in = appearsIn[entry.id] || [];
  }
  
  // Count appearances
  const totalAppearances = terms.reduce((sum, t) => sum + t.appears_in.length, 0);
  console.log(`  📍 Found ${totalAppearances} term appearances across roadmaps`);
  
  // Output structure
  const output = {
    terms,
    matches
  };
  
  writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2));
  console.log(`\n  ✅ Written to ${OUTPUT_PATH}`);
  console.log(`\n✨ Glossary built successfully\n`);
}

buildGlossary();