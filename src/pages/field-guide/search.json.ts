// Search data for the field guide hub, fetched when the search box is first used.
import type { APIRoute } from 'astro';
import guideJson from '../../data/field-guide/guide.json';
import type { Guide } from '../../lib/field-guide/types';
import { searchDocs } from '../../lib/field-guide/search-docs';

export const GET: APIRoute = () => new Response(JSON.stringify(searchDocs(guideJson as unknown as Guide)), {
  headers: { 'Content-Type': 'application/json' },
});
