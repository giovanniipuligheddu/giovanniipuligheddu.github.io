import { getRelativeLocaleUrl, getAbsoluteLocaleUrl } from 'astro:i18n';
import en from './en.json';
import it from './it.json';

export const languages = {
  en: 'English',
  it: 'Italiano',
} as const;

export type Lang = keyof typeof languages;
export const defaultLang: Lang = 'en';
export const langs = Object.keys(languages) as Lang[];

// English is the source of truth: if it.json is missing a key
// (or has the wrong shape), `astro check` fails and so does the build.
type Dictionary = typeof en;
const dictionaries: Record<Lang, Dictionary> = { en, it };

export function isLang(value: string | undefined): value is Lang {
  return value !== undefined && value in languages;
}

/** Typed dictionary for a language: `t.hero.tagline`, `t.nav.projects`… */
export function useTranslations(lang: Lang): Dictionary {
  return dictionaries[lang];
}

/** "/" for English, "/it/" for Italian. */
export function homeUrl(lang: Lang): string {
  return getRelativeLocaleUrl(lang);
}

/** Absolute URL of a language's home, for canonical and hreflang tags. */
export function absoluteHomeUrl(lang: Lang): string {
  return getAbsoluteLocaleUrl(lang);
}
