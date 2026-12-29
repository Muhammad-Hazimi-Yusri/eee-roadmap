// src/lib/field-guide/types.ts
// Shape of src/data/field-guide/guide.json, emitted by scripts/build-field-guide.mjs.

export type ColumnId = 'GB' | 'G99' | 'IE' | 'NI' | 'RfG';

export interface Column {
  id: ColumnId;
  label: string;
  short: string;
  rulebook: string;
}

export interface DocSummary {
  id: string;
  title: string;
  publisher: string;
  version: string;
  jurisdiction: string;
}

export interface ViewerTarget {
  doc: string;
  clause: string | null;
  page: number | null;
}

export interface ClauseRef {
  kind: 'clause' | 'doc';
  ref: string;
  label: string;
  title: string;
  summary: string;
  pin: string | null;
  page: number;
  doc: DocSummary;
  href: string;
  viewer: ViewerTarget;
}

export type SourceStatus = 'checked' | 'inferred' | 'memory';

export interface SourceRef {
  kind: 'source';
  ref: string;
  label: string;
  title: string;
  sectionTitle: string | null;
  page: number | null;
  status: SourceStatus;
  access: 'open' | 'paywalled';
  href: string;
  why?: string;
}

export type ResolvedRef = ClauseRef | SourceRef;

export interface Block {
  anchor: string;
  title: string;
  body: string;
  refs: ResolvedRef[];
}

export interface MatrixCell {
  text: string;
  refs: ResolvedRef[];
}

export interface MatrixRow {
  param: string;
  cells: Partial<Record<ColumnId, MatrixCell>>;
}

export interface ConceptLink {
  id: string;
  name: string;
  locations: { track: string; trackTitle: string; topicId: string; topicTitle: string }[];
}

export interface Example {
  id: string;
  title: string;
  question: string;
  given: { say: string; tex: string }[];
  /** `drawn` is `tex` with stacked fractions made one, when that differs. */
  steps: { say: string; tex: string; drawn?: string }[];
  answer: string;
  takeaway: string;
  refs: ResolvedRef[];
}

/** `reasoned`: the reviewer agreed from theory or arithmetic, without a page to point to. */
export type CheckStatus = 'checked' | 'reasoned' | 'stale' | 'unchecked';

export interface Evidence {
  doc: string;
  version: string;
  clause: string;
  page: number;
  note: string;
  href: string;
}

/** One checkable statement and the outcome of its independent check. */
export interface Claim {
  id: string;
  kind: 'summary' | 'big-picture' | 'idea' | 'pitfall' | 'study' | 'matrix' | 'example' | 'plant';
  /** Element id on the topic page or plant sheet. */
  anchor: string;
  text: string;
  status: CheckStatus;
  refs: ResolvedRef[];
  date: string;
  /** Why this one is on the ten-minute shortlist; empty when it is not. */
  spot: string;
  evidence: Evidence[];
}

export interface Topic {
  id: string;
  title: string;
  kicker: string;
  order: number;
  checked: string;
  asks: string[];
  summary: string;
  bigPicture: string;
  visuals: string[];
  keyIdeas: Block[];
  matrix: { caption: string; rows: MatrixRow[] } | null;
  pitfalls: Block[];
  inStudies: Block[];
  reading: SourceRef[];
  concepts: ConceptLink[];
  examples: Example[];
  related: string[];
}

export interface PlantRow {
  anchor: string;
  label: string;
  text: string;
  /** The point where the number is measured. */
  where: string;
  when: string;
  refs: ResolvedRef[];
  see: { topic: string; title: string; anchor: string } | null;
}

/** Everything about one common plant on one page. */
export interface PlantSheet {
  id: string;
  title: string;
  column: ColumnId;
  applies: string;
  notFor: string;
  countsAs: PlantRow[];
  numbers: PlantRow[];
  owe: PlantRow[];
  ask: PlantRow[];
}

export interface Source {
  id: string;
  kind: string;
  authors: string;
  title: string;
  edition: string;
  publisher: string;
  year: number;
  isbn: string;
  doi: string;
  href: string;
  access: 'open' | 'paywalled';
  basis: string;
  sections: { id: string; title: string; page?: number; status: SourceStatus }[];
}

export interface Guide {
  _meta: { generatedAt: string; topicCount: number; citedCount: number };
  jurisdictions: Column[];
  rulebooks: { id: string; version: string; date: string }[];
  claims: Claim[];
  topics: Topic[];
  plants: PlantSheet[];
  /** Every document that a statement refers to, for the credits page */
  documents: { id: string; title: string; publisher: string; href: string }[];
  cited: (ClauseRef & { topics: string[] })[];
  sources: Source[];
}
