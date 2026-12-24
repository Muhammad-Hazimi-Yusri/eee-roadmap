// Search data for the field guide hub, fetched when the search box is first used.
import type { APIRoute } from 'astro';
import guideJson from '../../data/field-guide/guide.json';
import type { Claim, Guide } from '../../lib/field-guide/types';
import type { SearchDoc } from '../../lib/field-guide/search';
import { shortDocLabel } from '../../lib/field-guide/links';
import { plainText } from '../../lib/field-guide/text';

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
    cites: c.refs.map(r => (r.kind === 'source' ? r.label : `${shortDocLabel(r.doc.id, r.doc.publisher)} ${r.label}`)),
  };
};

export const GET: APIRoute = () => new Response(JSON.stringify(guide.claims.map(toDoc)), {
  headers: { 'Content-Type': 'application/json' },
});
