# HandCode — Software & AI Studio

Source snapshot for the HandCode studio website hosted in GPT Sites.

## Run locally

Requirements: Node.js 20 or newer.

```powershell
npm install
npm run build
node scripts/preview.mjs
```

Then open the local URL printed by the preview server.

## Project structure

- `dist/`: generated static site published by GPT Sites.
- `story-src/`: editable React/Remotion source for the “Qué hacemos” scroll story.
- `scripts/build-story.mjs`: builds the story into the static site.
- `.openai/hosting.json`: GPT Sites project and static output configuration.
- `SCROLL-STORY.md`: implementation notes for the story page.

The main site is a static HTML/CSS/JS experience. The narrative page is built from `story-src/`; run the build before previewing changes. Do not commit credentials or local environment files.
