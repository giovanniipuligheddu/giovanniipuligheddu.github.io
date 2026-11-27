import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { site } from '../site';
import { defaultLang, type Lang } from '../i18n/utils';

const exists = (path: string) => existsSync(join(process.cwd(), 'public', path));

/**
 * Path of the CV to link for a language: its own file, else the English one,
 * else null (the button is hidden rather than pointing to a missing file).
 */
export function cvFor(lang: Lang): string | null {
  const own = site.cv[lang];
  if (exists(own)) return own;
  const fallback = site.cv[defaultLang];
  if (exists(fallback)) return fallback;
  const tried = own === fallback ? own : `${own} or ${fallback}`;
  console.warn(`[cv] ${tried} not found in public/: the CV button is hidden for "${lang}".`);
  return null;
}
