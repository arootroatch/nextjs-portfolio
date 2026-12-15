import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

// Posts were authored for the old Next.js blog and Decap CMS, so frontmatter
// is loose: `category` is usually a list but sometimes a bare string or empty,
// and dates carry offsets like `-6:00` that YAML may hand over as a Date or a
// string. Normalise both here so pages get one shape.
const category = z
  .union([z.array(z.string()), z.string(), z.null()])
  .optional()
  .transform((value) => {
    if (value == null) return [];
    return (Array.isArray(value) ? value : [value]).map((c) => c.trim()).filter(Boolean);
  });

const blog = defineCollection({
  // Entry id = filename sans .md, so URLs stay /blog/<old-slug>.
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/blog',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    author: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    category,
    // Unused by the new design; kept so existing frontmatter validates.
    thumbnail: z.string().optional(),
  }),
});

export const collections = { blog };
