import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * One Markdown file per project per language:
 *   src/content/projects/en/aifactory.md
 *   src/content/projects/it/aifactory.md
 *   src/content/projects/de/aifactory.md
 * The same file name in every language identifies the same project.
 * A missing field or a malformed URL makes the build fail.
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      role: z.string().optional(),
      period: z.string().optional(),
      problem: z.string(),
      contribution: z.string(),
      result: z.string(),
      tags: z.array(z.string()).default([]),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      links: z
        .object({
          code: z.url().optional(),
          demo: z.url().optional(),
          paper: z.url().optional(),
        })
        .optional(),
      // Lower numbers come first; only the first three are shown.
      order: z.number().int().default(100),
      // Drafts are visible with `npm run dev` and never published.
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects };
