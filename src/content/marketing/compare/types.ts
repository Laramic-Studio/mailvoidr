export interface CompareRow {
  label: string;
  /** `true` shows a tick. */
  ours: string | true;
  theirs: string;
}

export interface Strength {
  title: string;
  body: string;
}

export interface Comparison {
  /** The page address: /compare/<slug>. */
  slug: string;
  /** The other company's name, as they write it. */
  name: string;
  /** One line for the list of comparisons. */
  summary: string;
  hero: string;
  seo: { title: string; description: string };
  /** What we do better, with real numbers for both. Not a full feature list, and the page says so. */
  rows: CompareRow[];
  /** Why people pick us over this company. */
  strengths: Strength[];
  faq: ReadonlyArray<readonly [question: string, answer: string]>;
  /** The company's own pages the facts came from. */
  sources: { label: string; href: string }[];
}
