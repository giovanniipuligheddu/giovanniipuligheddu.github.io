import type { Lang } from './i18n/utils';

/**
 * Personal data and links used across the site.
 * Language-independent: translated text lives in src/i18n/*.json.
 */
export const site = {
  name: 'Giovanni Maria Puligheddu',
  shortName: 'G. M. Puligheddu',
  email: 'giovannimaria.puligheddu@gmail.com',
  links: {
    github: 'https://github.com/giovanniipuligheddu',
    linkedin: 'https://www.linkedin.com/in/giovanni-maria-puligheddu',
    source: 'https://github.com/giovanniipuligheddu/giovanniipuligheddu.github.io',
  },

  // CV per language, as files in public/. If a language's file is missing the
  // English one is used; if neither exists the button is hidden (with a
  // warning at build time) instead of publishing a broken link.
  cv: {
    en: '/cv-en.pdf',
    it: '/cv-it.pdf',
  } satisfies Record<Lang, string>,

  // GoatCounter code (the "xxx" in xxx.goatcounter.com). Empty = analytics off.
  goatcounter: '',
} as const;
