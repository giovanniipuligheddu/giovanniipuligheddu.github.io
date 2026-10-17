// @ts-check
import { defineConfig } from 'astro/config';

// Repo named <username>.github.io → site served at the domain root, no `base` needed.
// When moving to a custom domain: change `site` and add public/CNAME.
export default defineConfig({
  site: 'https://lucianotto.github.io',
  trailingSlash: 'ignore',
  i18n: {
    locales: ['en', 'it', 'de'],
    defaultLocale: 'en',
    routing: {
      // English at "/", Italian at "/it/", German at "/de/"
      prefixDefaultLocale: false,
    },
  },
});
