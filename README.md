# lucianotto.github.io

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

Requires Node.js 22.22 or newer (`winget install OpenJS.NodeJS.LTS`).

## Where things live

```
src/
├── site.ts                  name, email, links, CV paths, analytics switch
├── i18n/
│   ├── en.json              all interface text; English is the reference
│   ├── it.json              same keys — a missing one fails the build
│   └── utils.ts             languages, typed dictionaries, URL helpers
├── content/projects/
│   ├── en/aifactory.md      one file per project per language
│   └── it/aifactory.md      (same file name = same project)
├── content.config.ts        schema of a project (fields, types, URLs)
├── lib/projects.ts          picks the top 3, checks every language exists
├── components/              one component per block of the page
├── layouts/Base.astro       <head>: SEO, hreflang, Open Graph, JSON-LD
├── pages/                   index (en), it/index, 404
├── styles/tokens.css        colours, type, spacing — change the look here
└── assets/                  photo.(jpg|png|webp) goes here
public/                      served as-is: CV PDFs, favicon, og-image.png
```

## Everyday tasks

- **Add or edit a project**: create the same file name in `en/` and `it/` under
  `src/content/projects/`. `order` sets the position; only the first three are shown.
  `draft: true` shows it with `npm run dev` but never publishes it.
- **Change text**: edit the two files in `src/i18n/`.
- **Add the photo**: save it as `src/assets/photo.jpg` (square, at least 480 px). It is
  resized and converted automatically; until then a monogram is shown.
- **Add the CV**: put `cv-en.pdf` (and optionally `cv-it.pdf`) in `public/`. Paths are
  set in `src/site.ts`. Without the file the download button is hidden.
- **Turn on analytics**: create a free GoatCounter account and put its code in
  `src/site.ts` → `goatcounter`.

## First deployment

1. Create an **empty, public** repository named exactly `lucianotto.github.io`.
2. Push this folder to it:
   ```
   git remote add origin https://github.com/lucianotto/lucianotto.github.io.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Source: GitHub Actions**.
4. Watch the **Actions** tab; after a couple of minutes the site is at
   https://lucianotto.github.io.

## Adding a language later

Add its code to `locales` in `astro.config.mjs`, create `src/i18n/<code>.json` with the
same keys as `en.json`, register it in `src/i18n/utils.ts`, add `src/pages/<code>/index.astro`
and a `src/content/projects/<code>/` folder. The build tells you what is missing.

## Moving to a custom domain later

Add `public/CNAME` containing the domain, set `site` in `astro.config.mjs` to the new
URL, configure DNS as described in GitHub's docs. The old `github.io` address redirects.
