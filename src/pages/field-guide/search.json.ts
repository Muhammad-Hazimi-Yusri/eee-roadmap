// Search data for the field guide hub, fetched when the search box is first used.
import type { APIRoute } from 'astro';
import guideJson from '../../data/field-guide/guide.json';
import type { Claim, Guide } from '../../lib/field-guide/types';
import type { SearchDoc } from '../../lib/field-guide/search';
import { shortDocLabel } from '../../lib/field-guide/links';
import { plainText } from '../../lib/field-guide/text';
import { slug } from '../../../scripts/field-guide-claims.mjs';

const guide = guideJson as unknown as Guide;
const title = new Map(guide.topics.map(t => [t.id, t.title]));

const toDoc = (c: Claim): SearchDoc => {
  const topic = c.id.split('/')[0];
  const matrix = c.kind === 'matrix' ? c.text.match(/^(.*?) \[(\w+)\]: ([\s\S]*)$/) : null;
  const split = c.text.indexOf('. ');
  const headed = ['idea', 'pitfall', 'study', 'example'].includes(c.kind) && split > 0;
  return {
    id: c.id, topic, topicTitle: title.get(topic) ?? topic, kind: c.kind,
    column: matrix?.[2] ?? '',
    title: plainText(matrix ? matrix[1] : headed ? c.text.slice(0, split) : title.get(topic) ?? ''),
    text: plainText(matrix ? matrix[3] : headed ? c.text.slice(split + 2) : c.text),
    anchor: c.anchor,
    checked: c.status === 'checked',
    // G99 is a GB rulebook: a question about "England" or "the DNO" should reach it.
    ...(matrix?.[2] === 'G99' && { also: 'gb dno distribution' }),
    cites: c.refs.map(r => (r.kind === 'source' ? r.label : `${shortDocLabel(r.doc.id, r.doc.publisher)} ${r.label}`)),
  };
};

// A blank cell must not vanish from the results: say that the guide has no answer there.
const COLUMN = new Map(guide.jurisdictions.map(c => [c.id as string, c.label]));
const gaps: SearchDoc[] = guide.topics.flatMap(t => (t.matrix?.rows ?? []).flatMap(row => ['GB', 'G99', 'IE', 'NI']
  .filter(c => !row.cells[c as keyof typeof row.cells])
  .map(c => ({
    id: `${t.id}/gap/${row.param}/${c}`, topic: t.id, topicTitle: t.title, kind: 'gap', column: c, title: row.param,
    text: `This guide has not pinned a clause for ${COLUMN.get(c)}. That does not mean there is no requirement.`,
    anchor: `row-${slug(row.param)}`, checked: false, cites: [],
  }))));

export const GET: APIRoute = () => new Response(JSON.stringify([...guide.claims.map(toDoc), ...gaps]), {
  headers: { 'Content-Type': 'application/json' },
});
