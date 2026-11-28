import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Research and projects, shown as case studies. One Markdown file per
 * project per language:
 *   src/content/projects/en/it4lia.md
 *   src/content/projects/it/it4lia.md
 * The same file name in every language identifies the same project.
 * Frontmatter holds the facts; the Markdown body is the "What I built" list.
 * A missing field or a malformed URL makes the build fail.
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    org: z.string(),
    role: z.string(),
    period: z.string(),
    supervisor: z.string().optional(),
    summary: z.string(),
    // One sentence on where the project stands, e.g. a planned release.
    status: z.string().optional(),
    // Show the interactive cluster diagram (components/ClusterDiagram.astro).
    diagram: z.boolean().default(false),
    // Measured figures, shown as a datasheet table. Groups share their test conditions;
    // only figures that were really measured or counted belong here.
    specs: z
      .array(
        z.object({
          group: z.string(),
          rows: z.array(
            z.object({
              parameter: z.string(),
              value: z.string(),
              conditions: z.string().optional(),
            }),
          ),
        }),
      )
      .default([]),
    tags: z.array(z.string()).default([]),
    links: z
      .object({
        code: z.url().optional(),
        demo: z.url().optional(),
        paper: z.url().optional(),
      })
      .optional(),
    // Lower numbers come first.
    order: z.number().int().default(100),
    // Drafts are visible with `npm run dev` and never published.
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects };
