/**
 * Wraps glossary terms in text/HTML content at build time.
 * Returns HTML string with glossary terms wrapped in spans.
 */

import glossaryData from '../data/_glossary.json';
import { createMatcher } from '../../scripts/glossary-match.mjs';

interface Match { text: string; id: string; anyCase: boolean; only_in?: string[] }

const { terms, matches } = glossaryData as {
  terms: Array<{ id: string; term: string; acronyms: string[] }>;
  matches: Match[];
};

const matcher = createMatcher(matches);

// Elements to skip (don't wrap terms inside these)
const SKIP_TAGS = /^(code|pre|a|script|style|kbd|samp)$/i;

// The outer span of a formula. Its source text sits inside, where \pi, V_{LED} or V_{dc} look like terms,
// and a mark there breaks the formula: the rest of it shows as code.
const FORMULA = /^span\b[^>]*\bclass="katex[\s"-]/i;

/**
 * Escapes HTML entities
 */
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Marks the first mention of each term. `seen` carries what is already marked. */
function markTerms(text: string, place: string, seen: Set<string>): string {
  const { pattern, idOf } = matcher(place);
  if (!pattern) return text;
  return text.replace(pattern, (match: string) => {
    const termId = idOf(match);
    if (!termId || seen.has(termId)) return match;
    seen.add(termId);
    return `<span class="glossary-link" data-term-id="${termId}" role="button" tabindex="0">${match}</span>`;
  });
}

/**
 * Wraps glossary terms in plain text (escapes HTML first)
 * @param place where the text stands, "track/topic/concept": decides what "Q" or "FSM" means
 */
export function wrapTermsInText(text: string, place = ''): string {
  return markTerms(escapeHtml(text), place, new Set());
}

/**
 * Wraps glossary terms in HTML content (only in text nodes, skips code/pre/a and formulas)
 * Uses simple regex-based approach suitable for build time.
 * @param place see wrapTermsInText
 */
export function wrapTermsInHtml(html: string, place = ''): string {
  if (!html) return html;
  
  const wrappedIds = new Set<string>();
  
  // Track tag depth to skip content inside code/pre/a
  let skipDepth = 0;
  // Spans open since a formula began; 0 = not in one
  let formulaDepth = 0;
  let result = '';
  let i = 0;
  
  while (i < html.length) {
    // Check for HTML tag
    if (html[i] === '<') {
      const tagEnd = html.indexOf('>', i);
      if (tagEnd === -1) {
        result += html.slice(i);
        break;
      }
      
      const tagContent = html.slice(i + 1, tagEnd);
      const isClosing = tagContent.startsWith('/');
      const tagName = (isClosing ? tagContent.slice(1) : tagContent).split(/[\s/]/)[0];
      
      if (formulaDepth > 0) {
        if (/^span$/i.test(tagName)) formulaDepth += isClosing ? -1 : 1;
      } else if (FORMULA.test(tagContent)) {
        formulaDepth = 1;
      } else if (SKIP_TAGS.test(tagName)) {
        if (isClosing) {
          skipDepth = Math.max(0, skipDepth - 1);
        } else if (!tagContent.endsWith('/')) {
          // Not self-closing
          skipDepth++;
        }
      }
      
      result += html.slice(i, tagEnd + 1);
      i = tagEnd + 1;
      continue;
    }
    
    // Find next tag or end
    const nextTag = html.indexOf('<', i);
    const textEnd = nextTag === -1 ? html.length : nextTag;
    const text = html.slice(i, textEnd);
    
    if (skipDepth > 0 || formulaDepth > 0 || !text.trim()) {
      // Inside skip tag, inside a formula, or whitespace only
      result += text;
    } else {
      // Wrap terms in this text segment
      result += markTerms(text, place, wrappedIds);
    }
    
    i = textEnd;
  }
  
  return result;
}

/**
 * Get term data by ID (for tooltips)
 */
export function getTermById(id: string) {
  return terms.find(t => t.id === id);
}

/**
 * Get all terms (for client-side tooltip init)
 */
export function getAllTerms() {
  return terms;
}