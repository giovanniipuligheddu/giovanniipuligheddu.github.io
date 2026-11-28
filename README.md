# giovanniipuligheddu.github.io

Personal site of Giovanni Maria Puligheddu, in English (`/`) and Italian (`/it/`).
Built with [Astro](https://astro.build), deployed to GitHub Pages by GitHub Actions on every push to `main`.

## Commands

| Command           | What it does                                                    |
| ----------------- | --------------------------------------------------------------- |
| `npm install`     | Install dependencies (first time only)                          |
| `npm run dev`     | Local preview at http://localhost:4321, live reload, drafts shown |
| `npm run check`   | Type-check (catches missing translation keys)                   |
| `npm run build`   | Check and build the site into `dist/`                           |
| `npm run preview` | Serve the built `dist/` exactly as it will be published         |

Requires Node.js 22.22 or newer; the project pins Node 24 in `.nvmrc`, the same major the
deploy workflow uses. With [nvm](https://github.com/nvm-sh/nvm): `nvm install` once, then
`nvm use` in the project folder.

## Where things live

```
src/
├── site.ts                  name, email, links, CV paths, analytics switch
├── i18n/
│   ├── en.json              all interface text; English is the reference
│   ├── it.json              same keys — a missing one fails the build
│   └── utils.ts             languages, typed dictionaries, URL helpers
├── content/projects/
│   ├── en/it4lia.md         one case study per project per language
│   └── it/it4lia.md         (same file name = same project)
├── content.config.ts        schema of a case study (fields, types, URLs)
├── data/cluster.ts          text and facts of the interactive cluster diagram (en + it)
├── lib/projects.ts          sorts case studies, checks every language exists
├── lib/cv.ts                CV for a language, falling back to English
├── components/              one component per block of the page
│   └── ClusterDiagram.astro the interactive diagram: tour, details, fault replay
├── layouts/Base.astro       <head>: SEO, hreflang, Open Graph, JSON-LD
├── pages/                   index (en), it/index, 404
├── styles/tokens.css        colours, type, spacing, motion — change the look here
├── styles/fonts.css         IBM Plex, self-hosted from public/fonts/
└── assets/                  photo.(jpg|png|webp) goes here, 4:5 portrait
public/                      served as-is: CV PDFs, fonts, favicon, og-image.png
cv/                          sources of the CV PDFs (HTML + CSS, printed from Chrome)
```

## Everyday tasks

- **Add or edit a project**: create the same file name in `en/` and `it/` under
  `src/content/projects/`. The frontmatter holds the facts, the Markdown list is
  "What I built". `order` sets the position; `draft: true` shows it with `npm run dev`
  but never publishes it.
- **Update the cluster diagram**: edit `src/data/cluster.ts` (both languages, same
  shape; `npm run check` fails if they differ). Every fact there comes from the
  AiFactory repository; keep IP addresses and host names out.
- **Change text**: edit the two files in `src/i18n/`.
- **Change the photo**: replace `src/assets/photo.jpg` (a 4:5 portrait, at least 480 px
  wide). It is resized and converted automatically; without a photo the hero leaves it out.
- **Update the CV**: edit `cv/cv.en.html` and `cv/cv.it.html` (styles in `cv/cv.css`,
  fonts in `cv/fonts/`), open them in Chrome, Print → Save as PDF (A4, default margins,
  background graphics on), and save over `public/cv-en.pdf` / `public/cv-it.pdf`. One page
  each. Without the Italian file the Italian page links the English one; without either
  the download button is hidden.
- **Turn on analytics**: create a free GoatCounter account and put its code in
  `src/site.ts` → `goatcounter`.

## First deployment

1. Create an **empty, public** repository named exactly `giovanniipuligheddu.github.io`.
2. Push this folder to it:
   ```
   git remote add origin https://github.com/giovanniipuligheddu/giovanniipuligheddu.github.io.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Source: GitHub Actions**.
4. Watch the **Actions** tab; after a couple of minutes the site is at
   https://giovanniipuligheddu.github.io.

## Adding a language later

Add its code to `locales` in `astro.config.mjs`, create `src/i18n/<code>.json` with the
same keys as `en.json`, register it in `src/i18n/utils.ts`, add `src/pages/<code>/index.astro`
and a `src/content/projects/<code>/` folder. The build tells you what is missing.

## Moving to a custom domain later

Add `public/CNAME` containing the domain, set `site` in `astro.config.mjs` to the new
URL, configure DNS as described in GitHub's docs. The old `github.io` address redirects.
