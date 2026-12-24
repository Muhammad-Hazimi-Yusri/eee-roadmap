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
  /** Extra words that should find this statement, never shown. */
  also?: string;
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
  ['gb', 'neso', 'britain', 'england', 'wales', 'scotland'],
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
  ['repower', 'repowering', 'repowered', 'modification', 'modified', 'modernisation', 'refurbishment', 'replacement', 'upgrade'],
  ['charging', 'charge', 'importing', 'import'],
  ['evidence', 'proof', 'paperwork', 'documents', 'checklist'],
  ['software', 'pscad', 'powerfactory', 'emtp', 'pss/e', 'psse', 'digsilent'],
  ['encrypted', 'black-box', 'black box', 'source code'],
  ['firmware', 'software version', 'software change', 'control change', 'controller change'],
  ['undervoltage', 'overvoltage', 'under-voltage', 'over-voltage', 'voltage trip'],
  ['double circuit', 'double-circuit', 'two circuits', 'both circuits', 'tower line'],
  ['weak', 'weak grid', 'grid strength'],
  ['n-1', 'sqss', 'tssps', 'security standard'],
];

const STOP = new Set(['a', 'an', 'the', 'is', 'are', 'do', 'does', 'my', 'i', 'in', 'on', 'at', 'to', 'for', 'of',
  'and', 'or', 'what', 'whats', 'which', 'how', 'much', 'many', 'when', 'where', 'it', 'be', 'have', 'has', 'with', 'must', 'need', 'if',
  'ok', 'okay', 'fine', 'can', 'could', 'should', 'there', 'we', 'our', 'you', 'your']);

// "Northern Ireland" becomes "ni" before anything else, or a search for Ireland
// would return the wrong rulebook.
const norm = (s: string) => s.toLowerCase().replace(/northern ireland/g, 'ni').replace(/[’']/g, '')
  .replace(/[^a-z0-9.%+\-/]+/g, ' ').trim();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
/** Whole-word match for short terms (so "ni" does not hit "unit"); prefix match for longer ones. */
const matcher = (term: string) => new RegExp(`(^|[^a-z0-9])${escape(term)}${term.length <= 3 ? '(?![a-z0-9])' : ''}`);

// "47.3 Hz" should find "47–47.5 Hz". A value that nothing contains is context
// (the size of the caller's plant), so it never counts as a missing word.
const VALUE = /(\d+(?:\.\d+)?) ?(hz\/s|hz|kv|pu|mw|mva|mvar|ms|%)(?![a-z0-9])/g;
const RANGE = /(\d+(?:\.\d+)?) ?(?:hz\/s|hz|kv|pu|mw|mva|mvar|ms|%)? ?(?:[–-]|to) ?(\d+(?:\.\d+)?) ?(hz\/s|hz|kv|pu|mw|mva|mvar|ms|%)(?![a-z0-9])/g;

interface Value { n: number; unit: string }
function splitValues(query: string): { values: Value[]; rest: string } {
  const values: Value[] = [];
  const rest = query.toLowerCase().replace(VALUE, (_, n: string, unit: string) => { values.push({ n: Number(n), unit }); return ' '; });
  return { values, rest };
}
/** 2 when the statement prints the value, 1 to 2 when it gives a range that holds it
 *  (narrower is better), 0.75 when it only talks about the same unit. */
function valueScore(text: string, v: Value): number {
  let best = 0;
  for (const m of text.matchAll(VALUE)) if (m[2] === v.unit) best = Math.max(best, Number(m[1]) === v.n ? 2 : 0.75);
  for (const m of text.matchAll(RANGE)) {
    const [lo, hi] = [Number(m[1]), Number(m[2])];
    if (m[3] === v.unit && lo <= v.n && v.n <= hi) best = Math.max(best, 1 + 1 / (1 + hi - lo));
  }
  return best;
}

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
  // Longer words match by their start, so dropping a plural "s" finds both forms.
  for (const w of rest.split(/\s+/)) if (w && !STOP.has(w)) groups.push([w.length > 4 && /[^s]s$/.test(w) ? w.slice(0, -1) : w]);
  return groups;
}

export interface Hit { doc: SearchDoc; score: number; missing: number }

export function search(docs: SearchDoc[], query: string, limit = 12): Hit[] {
  const { values, rest } = splitValues(query);
  const texts = docs.map(doc => ({
    doc,
    title: norm(`${doc.title} ${doc.column} ${doc.also ?? ''} `),
    body: norm(`${doc.text} ${doc.cites.join(' ')} ${doc.topicTitle}`),
    printed: `${doc.title} ${doc.text}`.toLowerCase(),
  }));
  // A rare word says more about the question than a common one, so it weighs more:
  // 1 for a word in every statement, 2 for a word in only one.
  const groups = parseQuery(rest).map(g => {
    const words = g.map(matcher);
    const found = texts.filter(t => words.some(r => r.test(t.title) || r.test(t.body))).length;
    const weight = docs.length > 1 && found > 0 ? 2 - Math.log(found) / Math.log(docs.length) : 1;
    return { words, found, weight };
  });
  // A word nothing mentions cannot choose between statements. The page names it instead.
  const unknown = groups.filter(g => g.found === 0).length;
  const known = groups.filter(g => g.found > 0);
  const hits: Hit[] = [];
  for (const { doc, title, body, printed } of texts) {
    let score = 0;
    let missing = unknown;
    for (const { words, weight } of known) {
      if (words.some(r => r.test(title))) score += 3 * weight;
      else if (words.some(r => r.test(body))) score += weight;
      else missing++;
    }
    const byValue = values.map(v => valueScore(printed, v));
    // On its own, sharing a unit is no answer: "61 Hz" must not list every frequency.
    if (score === 0 && !byValue.some(s => s >= 1)) continue;
    score += byValue.reduce((a, b) => a + b, 0);
    // Statements that answer directly rank above headline text.
    if (doc.kind === 'matrix' || doc.kind === 'idea') score += 0.5;
    // "No answer here" is worth saying, after the statements that have one.
    if (doc.kind === 'gap') score -= 0.5;
    hits.push({ doc, score, missing });
  }
  hits.sort((a, b) => a.missing - b.missing || b.score - a.score || a.doc.text.length - b.doc.text.length);
  const fewest = hits[0]?.missing ?? 0;
  return hits.filter(h => h.missing === fewest).slice(0, limit);
}

/** Words in the query that no statement on the site contains, so the page can say so. */
export function unknownWords(docs: SearchDoc[], query: string): string[] {
  const all = docs.map(d => norm(`${d.title} ${d.column} ${d.text} ${d.cites.join(' ')} ${d.topicTitle}`));
  return parseQuery(splitValues(query).rest)
    .filter(g => !g.map(matcher).some(r => all.some(s => r.test(s))))
    .map(g => g[0]);
}
