# HandCode — Software & AI Studio

Source snapshot of the HandCode studio website.

## Run locally

Requirements: Node.js 20 or newer.

```powershell
npm install
npm run build
node scripts/preview.mjs
```

Open the local URL printed by the preview server.

## Project structure

- `dist/`: current static site build.
- `story-src/`: editable React/Remotion source for the “Qué hacemos” scroll story.
- `scripts/build-story.mjs`: builds the story assets.
- `SCROLL-STORY.md`: implementation notes for the story page.

The main site is static HTML/CSS/JS. The narrative page is built from `story-src/`. Keep credentials and local environment files out of this repository.
