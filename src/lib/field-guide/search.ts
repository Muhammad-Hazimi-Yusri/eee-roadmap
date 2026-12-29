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
  ['scotland', 'scottish', 'shetl', 'spt', 'aberdeen', 'inverness', 'dundee', 'perth', 'glasgow', 'edinburgh'],
  ['gb', 'neso', 'britain', 'england', 'wales'],
  ['rocof', 'rate of change of frequency'],
  ['q', 'reactive', 'mvar', 'power factor', 'pf'],
  ['scr', 'short-circuit ratio', 'short circuit ratio'],
  ['fault level', 'short-circuit level', 'short circuit level', 'short-circuit'],
  ['emt', 'electromagnetic transient'],
  ['rms', 'positive-sequence', 'positive sequence'],
  ['gfm', 'gbgf', 'grid forming', 'grid-forming'],
  ['harmonics', 'harmonic', 'g5'],
  ['flicker', 'voltage step', 'p28', 'rapid voltage change'],
  ['lom', 'loss of mains', 'loss-of-mains', 'islanding'],
  ['nvd', 'neutral voltage displacement', 'neutral displacement', 'residual voltage'],
  ['sso', 'ssci', 'ssti', 'sub-synchronous', 'subsynchronous', 'oscillation', 'oscillations', 'control interaction', 'control-interaction'],
  ['auto-reclose', 'autoreclose', 'auto-reclosing', 'reclose', 'reclosing', 'reconnect', 'reconnects', 'reconnecting', 'reconnection'],
  ['breaker fail', 'breaker-fail', 'breaker fails', 'breaker failure', 'cbf'],
  ['fsm', 'frequency sensitive mode', 'frequency sensitive'],
  ['lfsm-o', 'lfsm', 'overfrequency', 'over-frequency', 'high frequency'],
  ['synchronous', 'synchronous generator', 'gas engine', 'gas engines', 'engine', 'engines', 'gas turbine', 'steam turbine', 'diesel', 'chp', 'alternator'],
  ['mec', 'maximum export capacity', 'export capacity', 'export limit', 'export cap'],
  ['large', 'medium', 'small'],
  ['repower', 'repowering', 'repowered', 'modification', 'modified', 'modernisation', 'refurbishment', 'replacement', 'upgrade'],
  ['charging', 'charge', 'importing', 'import'],
  ['evidence', 'proof', 'paperwork', 'documents', 'checklist'],
  ['software', 'pscad', 'powerfactory', 'emtp', 'pss/e', 'psse', 'digsilent'],
  ['encrypted', 'black-box', 'black box', 'source code'],
  ['firmware', 'software version', 'software change', 'control change', 'controller change'],
  ['undervoltage', 'under-voltage', 'voltage trip'],
  ['overvoltage', 'over-voltage', 'voltage trip', 'tov'],
  ['automatic', 'automatically', 'by itself'],
  ['double circuit', 'double-circuit', 'two circuits', 'both circuits', 'tower line'],
  ['weak', 'weak grid', 'grid strength'],
  ['n-1', 'sqss', 'tssps', 'security standard'],
];

const STOP = new Set(['a', 'an', 'the', 'is', 'are', 'do', 'does', 'my', 'i', 'in', 'on', 'at', 'to', 'for', 'of',
  'and', 'or', 'what', 'whats', 'which', 'who', 'how', 'much', 'many', 'when', 'where', 'it', 'be', 'have', 'has', 'with', 'must', 'need', 'if',
  'ok', 'okay', 'fine', 'can', 'could', 'should', 'may', 'there', 'we', 'our', 'us', 'you', 'your', 'they', 'this', 'that', 'by', 'from', 'after', 'vs', 'versus',
  'want', 'wants', 'ask', 'asks', 'say', 'says', 'tell', 'get', 'give', 'gives', 'allowed', 'wait']);
// "How long" asks for a duration. It is not a question about long dips.
const ASKING = /\bhow (?:long|deep|fast|quick|quickly|often|big|large|high|low|soon|far|weak|strong)\b/g;

// "Northern Ireland" becomes "ni" before anything else, or a search for Ireland
// would return the wrong rulebook.
/** Drop common endings, so "allocation" finds "allocated". Terms match by their start. */
const stem = (w: string) => {
  const m = w.length > 5 && w.match(/^([a-z-]{5,}?)(?:ically|ations?|ating|ated|ates?|ions?|ings?|ally|ed|es|(?<!s)s)$/);
  return m ? m[1] : w;
};
const norm = (s: string) => s.toLowerCase().replace(/northern ireland/g, 'ni').replace(/[’']/g, '')
  .replace(/[^a-z0-9.%+\-/]+/g, ' ').trim();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
/** Whole-word match for short terms (so "ni" does not hit "unit"); prefix match for longer ones. */
const matcher = (term: string) => new RegExp(`(^|[^a-z0-9])${escape(term)}${term.length <= 3 ? '(?![a-z0-9])' : ''}${
  // A question about a gas engine is not about a synchronous condenser.
  term === 'synchronous' ? '(?! (?:condenser|compensator))' : ''}`);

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

/** Split a query into groups of alternatives; the best statement matches every group. */
export function parseQuery(query: string): string[][] {
  let rest = ` ${norm(query).replace(ASKING, ' ')} `;
  const groups: string[][] = [];
  for (const g of SYNONYMS) {
    const hit = [...g].sort((a, b) => b.length - a.length).find(t => rest.includes(` ${t} `));
    if (hit) {
      groups.push(g);
      for (const t of g) rest = rest.split(` ${t} `).join('  ');
    }
  }
  for (const w of rest.split(/\s+/)) if (w && !STOP.has(w)) groups.push([stem(w)]);
  return groups;
}

export interface Hit { doc: SearchDoc; score: number; missing: number }

// A frequency or a per-unit voltage in the question says what the question is about, so a
// statement without one is probably about something else. MW and kV only describe the plant.
const TELLING = new Set(['hz', 'hz/s', 'pu']);

/** The columns a question names. A cell for another country answers another question. */
function columnsNamed(groups: string[][]): Set<string> {
  const has = (w: string) => groups.some(g => g.includes(w));
  const named = new Set<string>();
  if (has('ireland')) named.add('IE');
  if (has('ni')) named.add('NI');
  if (has('gb') || has('scotland')) named.add('GB').add('G99');
  if (has('g99') || has('dno')) named.add('G99').add('GB');
  if (named.size) named.add('RfG').add('');
  return named;
}

// The word group that names each kind of plant sheet, by the start of the sheet's id.
const SHEETS: [string, string][] = [['battery', 'battery-'], ['ppm', 'wind-solar-'], ['syncon', 'syncon-'], ['gas engine', 'engine-']];
/** The kinds of sheet a question names. A sheet for another plant answers another question. */
const sheetsNamed = (groups: string[][]) => SHEETS.filter(([w]) => groups.some(g => g.includes(w)));

// Words that say where the plant is, or nothing at all: they do not ask anything about it.
const PLACE = new Set(['ireland', 'ni', 'gb', 'scotland', 'dno', 'g99', 'transmission', 'distribution', 'network',
  'connected', 'connect', 'connection', 'farm', 'plant', 'station', 'site', 'new', 'sheet', 'near'].map(stem));

interface Ready { doc: SearchDoc; title: string; body: string; topic: string; printed: string }
const prepared = new WeakMap<SearchDoc[], Ready[]>();
/** The statements ready for matching, worked out once: a search runs on every keystroke. */
function ready(docs: SearchDoc[]): Ready[] {
  let r = prepared.get(docs);
  if (!r) {
    r = docs.map(doc => ({
      doc,
      title: norm(`${doc.title} ${doc.column} ${doc.also ?? ''} `),
      body: norm(`${doc.text} ${doc.cites.join(' ')}`),
      topic: norm(doc.topicTitle),
      printed: `${doc.title} ${doc.text}`.toLowerCase(),
    }));
    prepared.set(docs, r);
  }
  return r;
}

export function search(docs: SearchDoc[], query: string, limit = 12): Hit[] {
  const { values, rest } = splitValues(query);
  const parsed = parseQuery(rest);
  const columns = columnsNamed(parsed);
  const sheets = sheetsNamed(parsed);
  const isSheet = (doc: SearchDoc) => doc.kind === 'plant' || doc.kind === 'sheet';
  const onNamedSheet = (doc: SearchDoc) => isSheet(doc) && sheets.some(([, id]) => doc.topic.startsWith(`plants/${id}`));
  const texts = ready(docs).filter(t => (!columns.size || columns.has(t.doc.column))
    && (!isSheet(t.doc) || !sheets.length || onNamedSheet(t.doc)));
  // A rare word says more about the question than a common one, so it weighs more:
  // 1 for a word in every statement, 2 for a word in only one.
  const groups = parsed.map(g => {
    const words = g.map(matcher);
    const found = texts.filter(t => words.some(r => r.test(t.title) || r.test(t.body) || r.test(t.topic))).length;
    const weight = texts.length > 1 && found > 0 ? 2 - Math.log(found) / Math.log(texts.length) : 1;
    return { words, found, weight, plant: sheets.some(([w]) => g.includes(w)) };
  });
  // A word nothing mentions cannot choose between statements. The page names it instead.
  const unknown = groups.filter(g => g.found === 0).length;
  const known = groups.filter(g => g.found > 0);
  const telling = values.filter(v => TELLING.has(v.unit));
  // A plant and a place, and no question: the whole sheet is the answer.
  const bare = sheets.length > 0 && !telling.length && parsed.every(g => g.some(w => PLACE.has(w)) || sheets.some(([w]) => g.includes(w)));
  const whole = known.reduce((a, g) => a + g.weight, 0) + 1.5 * telling.length;

  const hits: Hit[] = [];
  for (const { doc, title, body, topic, printed } of texts) {
    if (doc.kind === 'sheet' && !bare) continue;
    let score = 0;
    let covered = 0;
    let missing = unknown;
    const named = onNamedSheet(doc);
    for (const { words, weight, plant } of known) {
      // Every line of a sheet is about its plant, whether or not the line repeats the word.
      if (plant && named) { score += 1.5 * weight; covered += weight; }
      else if (words.some(r => r.test(title))) { score += 3 * weight; covered += weight; }
      else if (words.some(r => r.test(body))) { score += weight; covered += weight; }
      else if (words.some(r => r.test(topic))) { score += 0.5 * weight; covered += 0.5 * weight; }
      else missing++;
    }
    const byValue = values.map(v => ({ v, s: valueScore(printed, v) }));
    // On its own, sharing a unit is no answer: "61 Hz" must not list every frequency.
    if (score === 0 && !byValue.some(b => b.s >= 1)) continue;
    for (const { v, s } of byValue) {
      score += TELLING.has(v.unit) ? 2 * s : s;
      if (TELLING.has(v.unit) && s > 0) covered += 1.5 * Math.min(1, s);
    }
    // Statements that answer directly rank above headline text.
    if (doc.kind === 'matrix' || doc.kind === 'idea') score += 0.5;
    // A sheet repeats a topic's number for one plant, so the topic goes first, by less when the plant is named.
    if (doc.kind === 'plant') score *= named ? 0.92 : 0.85;
    if (doc.kind === 'sheet') score += 8;
    // "No answer here" is worth saying, after the statements that have one.
    if (doc.kind === 'gap') score -= 0.5;
    // Matching most of the question matters more than matching one word of it well.
    hits.push({ doc, score: score * (whole ? 0.25 + 0.75 * (covered / whole) : 1), missing });
  }
  hits.sort((a, b) => b.score - a.score || a.missing - b.missing || a.doc.text.length - b.doc.text.length);
  // Drop the tail, but never leave one weak match standing alone as if it were the answer.
  const best = hits[0]?.score ?? 0;
  // The same line on several plant sheets counts once: the best placed one.
  const lines = new Set<string>();
  const once = hits.filter(({ doc }) => {
    if (doc.kind !== 'plant') return true;
    if (lines.has(doc.anchor)) return false;
    lines.add(doc.anchor);
    return true;
  });
  return once.filter((h, i) => h.score >= (i < 4 ? 0.35 : 0.6) * best).slice(0, limit);
}

/** Words in the query, as typed, that no statement on the site contains, so the page can say so. */
export function unknownWords(docs: SearchDoc[], query: string): string[] {
  const typed = norm(splitValues(query).rest).split(' ');
  return parseQuery(splitValues(query).rest)
    .filter(g => !g.map(matcher).some(r => ready(docs).some(d => r.test(d.title) || r.test(d.body) || r.test(d.topic))))
    .map(g => typed.find(w => stem(w) === g[0] || g.includes(w)) ?? g[0]);
}
