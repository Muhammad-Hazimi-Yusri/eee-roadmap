// src/lib/field-guide/search.ts
// Search over every statement in the field guide. Plain word matching with the
// trade's own synonyms: whoever asks about a "BESS" should find "storage".

export interface SearchDoc {
  id: string;
  topic: string;       // topic id
  topicTitle: string;
  kind: string;
  /** GB, G99, IE, NI, RfG when the statement is one cell of a comparison. */
  column: string;
  title: string;
  text: string;
  anchor: string;      // element id on the topic page
  checked: boolean;
  cites: string[];     // short labels, e.g. "EirGrid GC PPM1.4.1"
}

/** Each group means the same thing to a searcher. Phrases are matched as written. */
const SYNONYMS: string[][] = [
  ['battery', 'batteries', 'bess', 'storage', 'esps', 'esu'],
  ['syncon', 'syncons', 'scu', 'synchronous condenser', 'synchronous condensers', 'synchronous compensator'],
  ['frt', 'ride through', 'ride-through', 'lvrt'],
  ['ffci', 'fast fault current'],
  ['ppm', 'ppms', 'power park module', 'wind farm', 'wind', 'solar'],
  ['ireland', 'irish', 'ie', 'eirgrid'],
  ['ni', 'soni'],
  ['gb', 'neso', 'britain'],
  ['rocof', 'rate of change of frequency'],
  ['q', 'reactive', 'mvar'],
  ['scr', 'short-circuit ratio', 'short circuit ratio'],
  ['fault level', 'short-circuit level', 'short circuit level', 'short-circuit'],
  ['emt', 'electromagnetic transient'],
  ['rms', 'positive-sequence', 'positive sequence'],
  ['gfm', 'gbgf', 'grid forming', 'grid-forming'],
  ['harmonics', 'harmonic', 'g5'],
  ['flicker', 'voltage step', 'p28', 'rapid voltage change'],
  ['lom', 'loss of mains', 'loss-of-mains', 'islanding'],
  ['n-1', 'sqss', 'tssps', 'security standard'],
];

const STOP = new Set(['a', 'an', 'the', 'is', 'are', 'do', 'does', 'my', 'i', 'in', 'on', 'at', 'to', 'for', 'of',
  'and', 'or', 'what', 'whats', 'which', 'how', 'much', 'many', 'when', 'where', 'it', 'be', 'have', 'has', 'with', 'must', 'need', 'if']);

// "Northern Ireland" becomes "ni" before anything else, or a search for Ireland
// would return the wrong rulebook.
const norm = (s: string) => s.toLowerCase().replace(/northern ireland/g, 'ni').replace(/[’']/g, '')
  .replace(/[^a-z0-9.%+\-/]+/g, ' ').trim();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
/** Whole-word match for short terms (so "ni" does not hit "unit"); prefix match for longer ones. */
const matcher = (term: string) => new RegExp(`(^|[^a-z0-9])${escape(term)}${term.length <= 3 ? '(?![a-z0-9])' : ''}`);

/** Split a query into groups of alternatives; a statement should match every group. */
export function parseQuery(query: string): string[][] {
  let rest = ` ${norm(query)} `;
  const groups: string[][] = [];
  for (const g of SYNONYMS) {
    const hit = [...g].sort((a, b) => b.length - a.length).find(t => rest.includes(` ${t} `));
    if (hit) {
      groups.push(g);
      for (const t of g) rest = rest.split(` ${t} `).join('  ');
    }
  }
  for (const w of rest.split(/\s+/)) if (w && !STOP.has(w)) groups.push([w]);
  return groups;
}

export interface Hit { doc: SearchDoc; score: number; missing: number }

export function search(docs: SearchDoc[], query: string, limit = 12): Hit[] {
  const groups = parseQuery(query).map(g => g.map(matcher));
  if (groups.length === 0) return [];
  const hits: Hit[] = [];
  for (const doc of docs) {
    const title = norm(`${doc.title} ${doc.column} `);
    const body = norm(`${doc.text} ${doc.cites.join(' ')} ${doc.topicTitle}`);
    let score = 0;
    let missing = 0;
    for (const g of groups) {
      if (g.some(r => r.test(title))) score += 3;
      else if (g.some(r => r.test(body))) score += 1;
      else missing++;
    }
    if (score === 0) continue;
    // Statements that answer directly rank above headline text.
    if (doc.kind === 'matrix' || doc.kind === 'idea') score += 0.5;
    hits.push({ doc, score, missing });
  }
  hits.sort((a, b) => a.missing - b.missing || b.score - a.score || a.doc.text.length - b.doc.text.length);
  const fewest = hits[0]?.missing ?? 0;
  return hits.filter(h => h.missing === fewest).slice(0, limit);
}
