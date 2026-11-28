// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// Repo named <username>.github.io → site served at the domain root, no `base` needed.
// When moving to a custom domain: change `site` and add public/CNAME.
export default defineConfig({
  site: 'https://giovanniipuligheddu.github.io',
  trailingSlash: 'ignore',
  i18n: {
    locales: ['en', 'it'],
    defaultLocale: 'en',
    routing: {
      // English at "/", Italian at "/it/"
      prefixDefaultLocale: false,
    },
  },
  // Archivo, self-hosted (src/assets/fonts, SIL Open Font License). One variable file carries
  // both axes: weight 100–900 and width 62–125%, so condensed headings and normal-width text
  // come from the same download. Astro writes the @font-face, the preload and a fallback with
  // matched metrics, so the swap doesn't shift the layout.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Archivo',
      cssVariable: '--font-archivo',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/archivo-latin-wdth-normal.woff2'],
            weight: '100 900',
            style: 'normal',
            stretch: '62% 125%',
            // Latin: every character the English and Italian pages use.
            unicodeRange: [
              'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD',
            ],
          },
        ],
      },
    },
  ],
});
