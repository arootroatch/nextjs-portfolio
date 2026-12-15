/*
 * The archive filter, shared by the server (which pre-hides rows so /blog/for/…
 * and /blog/tag/… pages are right without JavaScript) and the /blog script
 * (which re-runs it in place). Kept free of astro:content so it can ship to
 * the browser.
 */
export interface Filterable {
  audience: string[];
  tags: string[]; // slugs
  text: string; // lowercased title, description, tags
}

export interface FilterState {
  audience: string; // '' = all
  tag: string; // slug, '' = any
  query: string;
}

export function matches(item: Filterable, { audience, tag, query }: FilterState): boolean {
  if (audience && !item.audience.includes(audience)) return false;
  if (tag && !item.tags.includes(tag)) return false;
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((w) => item.text.includes(w));
}
