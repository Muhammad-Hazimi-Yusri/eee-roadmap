/**
 * glossary-match.mjs
 *
 * Which words are glossary terms, and what they mean where they stand.
 * Used by the glossary build (the "appears in" lists) and by the pages (the
 * marks with a tooltip), so the two can't disagree.
 *
 * - Names ("Power Factor") and word-like short forms ("op-amp") match in any
 *   capitals. Other short forms match exactly: "ask" is not ASK, pF is not PF.
 * - A place is "track/topic/concept". `only_in` lists the places where a term
 *   or a short form counts; "core" covers everything in that track.
 */

const escapeRegex = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Three small letters in a row make a word, not an abbreviation */
const isWord = s => /[a-z]{3}/.test(s);

const covers = (place, wanted) => place === wanted || place.startsWith(`${wanted}/`);
const overlap = (a, b) => !a || !b || a.some(x => b.some(y => covers(x, y) || covers(y, x)));

/** Flatten glossary entries into [{ text, id, anyCase, only_in? }]. Throws if one word has two meanings in one place. */
export function buildMatches(entries) {
  const matches = [];
  const add = (text, id, anyCase, only_in) => {
    const same = m => (m.anyCase || anyCase ? m.text.toLowerCase() === text.toLowerCase() : m.text === text);
    const clash = matches.find(m => same(m) && m.id !== id && overlap(m.only_in, only_in));
    if (clash) throw new Error(`Glossary: "${text}" means both ${clash.id} and ${id} in the same place. Set only_in on one of them.`);
    matches.push({ text, id, anyCase, ...(only_in && { only_in }) });
  };
  for (const { id, term, acronyms = [], only_in } of entries) {
    add(term, id, true, only_in);
    for (const a of acronyms) {
      const text = typeof a === 'string' ? a : a.text;
      add(text, id, isWord(text), a.only_in ?? only_in);
    }
  }
  return matches;
}

/** matcher(place) gives { pattern, idOf(word), find(text) } for that place */
export function createMatcher(matches) {
  const known = new Map();
  const make = place => {
    const here = matches.filter(m => !m.only_in || m.only_in.some(p => covers(place, p)));
    const exact = new Map(here.filter(m => !m.anyCase).map(m => [m.text, m.id]));
    const any = new Map(here.filter(m => m.anyCase).map(m => [m.text.toLowerCase(), m.id]));
    // Longest first, so "High-Q" wins over "Q"
    const source = [...here]
      .sort((a, b) => b.text.length - a.text.length)
      .map(m => (m.anyCase
        ? [...m.text].map(c => (/[a-z]/i.test(c) ? `[${c.toLowerCase()}${c.toUpperCase()}]` : escapeRegex(c))).join('')
        : escapeRegex(m.text)))
      .join('|');
    const pattern = source ? new RegExp(`\\b(?:${source})\\b`, 'g') : null;
    const idOf = word => exact.get(word) ?? any.get(word.toLowerCase());
    const find = text => (pattern ? [...text.matchAll(pattern)].map(m => ({ text: m[0], id: idOf(m[0]) })) : []);
    return { pattern, idOf, find };
  };
  return (place = '') => {
    if (!known.has(place)) known.set(place, make(place));
    return known.get(place);
  };
}

/** Markdown without formulas, code, pictures and addresses: what a reader sees as words */
export const plainText = markdown =>
  String(markdown ?? '')
    .replace(/```[\s\S]*?```|`[^`\n]*`/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$|\$[^$\n]+\$/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/[[\]]/g, '')
    .replace(/https?:\/\/\S+/g, ' ');
