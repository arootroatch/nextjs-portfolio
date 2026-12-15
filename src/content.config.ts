import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { file, glob } from 'astro/loaders';
import { AUDIENCE_KEYS } from './lib/posts';

// Tags are the only taxonomy: 1–2 technologies (logos come from src/lib/tech.ts)
// plus at most 1–2 topics. Keep the vocabulary small and consistently cased.
const tags = z.array(z.string()).default([]);
// Who it's for; see AUDIENCES in src/lib/posts.ts.
const audience = z.array(z.enum(AUDIENCE_KEYS)).min(1).default(['developers']);

// Posts written here. Entry id = filename sans .md, so URLs stay /blog/<old-slug>.
const blog = defineCollection({
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/blog',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    // Only set when a post was revised after publishing; shown on the post.
    updated: z.coerce.date().optional(),
    tags,
    audience,
    featured: z.boolean().default(false),
  }),
});

// Posts written for other sites (Clean Coders), listed alongside local ones.
const external = defineCollection({
  loader: file('./src/content/external/clean-coders.yaml'),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    url: z.url(),
    tags,
    audience,
    featured: z.boolean().default(true),
  }),
});

export const collections = { blog, external };
