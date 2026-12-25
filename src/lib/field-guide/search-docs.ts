// Every statement of the guide in the shape the search box uses.
import type { Claim, Guide } from './types';
import type { SearchDoc } from './search';
import { shortDocLabel } from './links';
import { plainText } from './text';
import { slug } from '../../../scripts/field-guide-claims.mjs';

export function searchDocs(guide: Guide): SearchDoc[] {
  const title = new Map(guide.topics.map(t => [t.id, t.title]));

  const rows = new Map(guide.plants.flatMap(p => [...p.countsAs, ...p.numbers, ...p.owe, ...p.ask].map(r => [`${p.id}/${r.anchor}`, { p, r }] as const)));
  const cite = (r: Claim['refs'][number]) => (r.kind === 'source' ? r.label : `${shortDocLabel(r.doc.id, r.doc.publisher)} ${r.label}`);
  const toDoc = (c: Claim): SearchDoc => {
    const hit = c.kind === 'plant' ? rows.get(`${c.id.split('/')[1]}/${c.anchor}`) : undefined;
    if (hit) {
      const { p, r } = hit;
      return {
        id: c.id, topic: `plants/${p.id}`, topicTitle: p.title, kind: 'plant', column: p.column, title: r.label,
        text: plainText([r.when, r.text, r.where && `Measured at: ${r.where}`].filter(Boolean).join('. ')),
        anchor: r.anchor, checked: c.status === 'checked', cites: c.refs.map(cite),
        ...(p.column === 'G99' && { also: 'gb dno distribution' }),
      };
    }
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
      cites: c.refs.map(cite),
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

  // The sheet itself, for a question that names only a plant and a place.
  const sheets: SearchDoc[] = guide.plants.map(p => ({
    id: `plants/${p.id}`, topic: `plants/${p.id}`, topicTitle: 'Plant sheets', kind: 'sheet', column: p.column,
    title: p.title, text: plainText(p.applies), anchor: 'counts', checked: false, cites: [],
    ...(p.column === 'G99' && { also: 'gb dno distribution' }),
  }));

  return [...guide.claims.map(toDoc), ...sheets, ...gaps];
}
