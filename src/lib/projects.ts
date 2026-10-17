import { getCollection, type CollectionEntry } from 'astro:content';
import { langs, type Lang } from '../i18n/utils';

export type Project = CollectionEntry<'projects'>;

const MAX_FEATURED = 3;

/** "en/aifactory" → "aifactory" */
const slugOf = (entry: Project) => entry.id.split('/').slice(1).join('/');

const isVisible = (entry: Project) => import.meta.env.DEV || !entry.data.draft;

/**
 * Published projects must exist in every language, so a card can never
 * appear in English and silently go missing in Italian. Fails the build otherwise.
 */
function assertTranslated(all: Project[]) {
  const published = all.filter((e) => !e.data.draft);
  const slugs = new Set(published.map(slugOf));
  for (const slug of slugs) {
    for (const lang of langs) {
      if (!published.some((e) => e.id === `${lang}/${slug}`)) {
        throw new Error(
          `Project "${slug}" has no published "${lang}" version: add src/content/projects/${lang}/${slug}.md or mark the others as draft.`,
        );
      }
    }
  }
}

export async function getFeaturedProjects(lang: Lang): Promise<Project[]> {
  const all = await getCollection('projects');
  assertTranslated(all);
  return all
    .filter((e) => e.id.startsWith(`${lang}/`) && isVisible(e))
    .sort((a, b) => a.data.order - b.data.order)
    .slice(0, MAX_FEATURED);
}
