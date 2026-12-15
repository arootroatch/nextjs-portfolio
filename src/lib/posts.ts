import { getCollection, type CollectionEntry } from 'astro:content';
import { slugifyTag } from './tech';
import type { Filterable } from './filter';

export type Post = CollectionEntry<'blog'>;

/**
 * Who a post is written for: the blog's primary navigation. A post can have
 * several (e.g. technology through a faith lens = faith + business).
 * Single source of truth for the schema enum, labels, and /blog/for/<slug> URLs.
 */
export const AUDIENCES = {
  developers: { label: 'For developers', slug: 'developers' },
  business: { label: 'For business owners', slug: 'business-owners' },
  faith: { label: 'Faith & culture', slug: 'faith-and-culture' },
} as const;
export type Audience = keyof typeof AUDIENCES;
export const AUDIENCE_KEYS = Object.keys(AUDIENCES) as [Audience, ...Audience[]];

/** One shape for anything Alex has written, here or on another site. */
export interface Writing {
  title: string;
  description: string;
  date: Date;
  tags: string[];
  audience: Audience[];
  href: string;
  external: boolean;
}

const newestFirst = (a: { date: Date }, b: { date: Date }) => b.date.valueOf() - a.date.valueOf();

export async function getPostsNewestFirst(): Promise<Post[]> {
  const posts = await getCollection('blog');
  return posts.sort((a, b) => newestFirst(a.data, b.data));
}

type Listed = Writing & { featured: boolean };

async function loadWriting(): Promise<Listed[]> {
  const [local, external] = await Promise.all([getCollection('blog'), getCollection('external')]);
  const pick = ({ title, description, date, tags, audience, featured }: Omit<Listed, 'href' | 'external'>) =>
    ({ title, description, date, tags, audience, featured });
  return [
    ...local.map(({ id, data }) => ({ ...pick(data), href: `/blog/${id}`, external: false })),
    ...external.map(({ data }) => ({ ...pick(data), href: data.url, external: true })),
  ].sort(newestFirst);
}

const toWriting = ({ featured: _, ...w }: Listed): Writing => w;

/** Everything, local and external, newest first: the /blog archive. */
export async function getAllWriting(): Promise<Writing[]> {
  return (await loadWriting()).map(toWriting);
}

/**
 * Featured local posts (`featured: true`) and featured external posts, newest
 * first; used by /blog and the home page. The home page sells the business, so
 * only posts for developers or business owners qualify: a faith-only post is
 * never returned here, even if it is marked featured.
 */
export async function getFeaturedWriting(): Promise<Writing[]> {
  return (await loadWriting())
    .filter((w) => w.featured && w.audience.some((a) => a === 'developers' || a === 'business'))
    .map(toWriting);
}

/** The fields the archive filter matches on (see lib/filter.ts). */
export function filterable(w: Writing): Filterable {
  return {
    audience: w.audience,
    tags: w.tags.map(slugifyTag),
    text: `${w.title} ${w.description} ${w.tags.join(' ')}`.toLowerCase(),
  };
}

// Tags are either a technology (most have a logo in tech.ts) or one of these
// topics. Filters list technologies first, then topics.
const TOPICS = new Set(['TDD', 'Clean Code', 'SOLID', 'Design Patterns', 'Algorithms', 'Tooling', 'Web', 'DevOps', 'Craft']);
export const isTopic = (tag: string) => TOPICS.has(tag);

export interface TagCount {
  name: string;
  slug: string;
  count: number;
}

/** Every tag in use, most-used first. */
export function countTags(items: Writing[]): TagCount[] {
  const counts = new Map<string, number>();
  for (const item of items) for (const t of item.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts]
    .map(([name, count]) => ({ name, slug: slugifyTag(name), count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

// Dates are written in Central time; format them there so a late-evening post
// doesn't slide to the next day on a UTC build machine.
const TZ = 'America/Chicago';

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: TZ });
}

export function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: TZ });
}

export function yearOf(date: Date): number {
  return Number(date.toLocaleDateString('en-US', { year: 'numeric', timeZone: TZ }));
}

/** Rough reading time; code blocks count for less than prose. */
export function readingMinutes(markdown = ''): number {
  const prose = markdown.replace(/```[\s\S]*?```/g, (code) => code.split(/\s+/).slice(0, 40).join(' '));
  return Math.max(1, Math.round(prose.split(/\s+/).length / 225));
}
