# Precious Asemeit — Portfolio

Personal site for **Precious Asemeit**, Software Engineer (Web, Mobile & Applied AI) based in Nairobi.

**Live:** https://asemeit.github.io/Portfolio/

## Features

- Full visual redesign (no Bootstrap template)
- Real projects: FieldMate, Lecture-to-Lab, SIMS, cloud security, fraud detection, Android apps
- Honest skills (no fake % bars)
- Contact form (mailto, or Formspree)
- **Reviews section** — visitors can submit reviews; pending locally + optional Formspree email; approved reviews live in `public/reviews.json`

## Develop

```bash
npm install
npm run dev
```

## Build & deploy (GitHub Pages)

```bash
npm run build
```

Push the `dist/` contents to `gh-pages`, or enable GitHub Pages from the `dist` folder / Actions. Vite `base` is set to `/Portfolio/` for `asemeit.github.io/Portfolio/`.

### Quick deploy from main

If Pages serves from `/` on the `main` branch (project site), copy build output to the repo root or use the existing Pages setup. Current config expects the site at `/Portfolio/`.

## Wire up Formspree (recommended)

1. Create forms at https://formspree.io  
2. Put endpoints in `src/config.js`:

```js
export const FORMSPREE_REVIEW = "https://formspree.io/f/xxxxxx"
export const FORMSPREE_CONTACT = "https://formspree.io/f/yyyyyy"
```

## Approve a review

1. Receive the review by email (Formspree) or from the visitor  
2. Add it to `public/reviews.json` with `"approved": true`  
3. Rebuild / redeploy  

Pending reviews also appear for the visitor in their browser via `localStorage` until you publish them.

## Stack

Vite · vanilla HTML/CSS/JS · Google Fonts (Syne + Figtree)
