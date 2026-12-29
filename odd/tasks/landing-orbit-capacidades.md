# Landing orbit capabilities section

Replace the landing "Todo lo que podemos conectar." capabilities section with the supplied HandCode Orbita 3D design (3D logo, orbiting capability icons, wires, caption and 2-column capability nav).

## Specs

S1 — Implement the supplied design in the landing capabilities section:
> "ok perfecto ahora necesito que implementes este nuevo dise;o para la seccion "Todo lo que podemos conectar""

Attached design reference (outside the repo, read-only): `C:\Users\El Mismisimo\Downloads\HandCode-Orbita-3D.html`
- Line 3-7: design CSS (page grid 48%/48%, orbit figure with `#orbit`, canvas + `#wires` SVG, orbiting icon buttons, figcaption, mobile fallback at max-width 800px).
- Line 9: design markup: left article with label, `h1` "Todo lo que<br>podemos conectar.", two paragraphs, `<nav aria-label="Funcionalidades">`; right `<figure>` with `<div id="orbit"><svg id="wires" viewBox="-300 -300 600 600"></svg></div>` and `<figcaption>`.
- Line 41 is the embedded minified three.js r160 (ignore; the landing already bundles `landing-src/three.module.js`).
- Lines 44-142: design app logic. Lines 46-59 hold the 14 capability rows `[name, description, svgIconPath]` in exact order. Lines 60-78 selection/caption wiring. Lines 80-120 3D logo + 14 tube icons. Lines 121-142 animation loop, wire SVG rendering, pulse dot and logo rotation.

S2 — Visual composition matches the design:
- Two columns: left article (label "FUNCIONALIDADES E INTEGRACIONES", heading "Todo lo que podemos conectar.", the two paragraphs "Una página web puede recibir reservas. Un sistema puede generar cotizaciones automáticamente. Un asistente puede responder consultas utilizando la información de tu negocio." and "Construimos e integramos las funcionalidades que necesitas.", then the 14 capability choices in two columns and the existing "Tengo una idea diferente" link to #contacto); right figure with the circular orbit.
- Orbit: central extruded 3D HandCode mark (design path, green metallic physical material + dark green side material, studio environment panels, hemisphere + 3 directional lights, slow rotation), 14 orbiting 3D icon models built from each capability's SVG path data (sampled tube segments + sphere caps, ivory metal with mint highlight/emissive on active), SVG wires from the centre to each node plus a moving pulse dot on the active wire, 14 orbiting icon buttons positioned with the design's orbit math, and the caption showing the active capability description.
- Orbit math, node depth/scale/opacity, pointer tilt (`pointermove` sets px/py and freezes rotation, `pointerleave` resets), slow idle rotation, and pause of rotation while `#orbit` has `:focus-within` follow the design.

S3 — Interaction and accessible selection:
- The existing `.choices` 14 buttons remain the accessible, keyboard-operable controls (same labels, order, `aria-pressed`, `type="button"`), and `.examples` keeps its 14 `<p data-es data-en>` descriptions with only the active one visible (siete.js toggles `hidden`) and `aria-live="polite"`, now rendered as the figure caption below the orbit.
- Clicking, keyboard-activating or mouse-hovering a choice, clicking/hovering an orbiting icon node, or focusing a choice selects that capability: updates `aria-pressed`, visible example/caption (fade), orbit node highlight/scale/emissive, active wire and pulse. Use siete.js as the single selection source (trigger the matching `.choices button` click or consume the `feature` event; do not fork selection state).
- Orbit icon nodes are pointer affordances anchored to their capability; they must not duplicate keyboard tab stops/accessible names that conflict with the `.choices` buttons (e.g. `aria-hidden="true"` / non-focusable) while remaining clickable.

S4 — Copy and i18n:
- Keep the 14 capability labels identical to current `landing-src/index.html` (and current `APPROVED_CHOICES`).
- Use the design's 14 descriptions (design rows 46-59, ES verbatim) for the 14 `.examples p`, with natural EN translations in `data-en`. Keep every user-facing and aria string bilingual (`data-es`/`data-en`, `hcI18n.t`).

S5 — Preserve the production landing behavior:
- Keep the `#capacidades` chapter/`cap-track` structure and scene anchors working (scenes.js `capabilities` anchor, `hcScenes.snapshot.capabilities.selected`, `feature` event, seven-scene scroll transitions, pause `#pause`, reduced motion).
- Keep the other `.sculpture` slots (services, studio, contact, stack-track) rendering exactly as before; the old capabilities `.sculpture` sprite-hub must no longer render there. `logo-3d.js` slot mapping must stay aligned with the new capabilities figure.
- Reduced motion: no animation loop; static frame (still updates on selection). Pause: orbit stops animation while paused.
- WebGL fallback: if the orbit renderer fails, show a static 2D fallback (centre mark path + orbiting icon buttons + wires/caption) instead of an empty box; `body.no-webgl` natural layout stays readable.
- Responsive: desktop (1440x900), short sequence viewport (538x918) and mobile (<=800px) must fit inside the existing seven-scene sticky layout without overflowing or hiding the nav/caption. Follow existing breakpoints in `siete.css` (`@media(max-width:800px)`, max-height rules, `.sequence .abilities` compact rules).
- Orbit rendering must not run when the capabilities figure is offscreen.

S6 — Verification and docs:
- `scripts/check-landing.mjs`: update the approved copy assertions (`APPROVED_EXAMPLES`) and add static/runtime coverage for the new orbit (markup with orbit container, wires SVG, 14 orbit icon nodes with the design icon paths, caption semantics, choice buttons and labels intact, CSS rules present, bundle builds the orbit module, selection wiring test if feasible with the existing mock harness). Keep all existing checks passing.
- `README.md`: document `landing-src/orbita-3d.js` and the new capabilities orbit in the landing structure notes.
- Run `npm run build` and `npm test` (both PASS) before returning. Do not commit.

## Tasks

- T1 — Implement the orbit capabilities section (markup, styles, `orbita-3d.js`, logo-3d integration, i18n copy, tests, docs) (S1-S6) — route: worker — commit: feat(landing): replace capabilities section with orbit 3D design.
- T2 — Parent review and live browser verification (preview at desktop, 538x918 and mobile; selection, hover tilt, pause, reduced motion, no-webgl fallback, scroll scenes) (S2-S6) — route: parent — commit: feat(landing): replace capabilities section with orbit 3D design.

## Log

L1: "ok perfecto ahora necesito que implementes este nuevo dise;o para la seccion "Todo lo que podemos conectar""

L2 (2026-12-29): base `87ff0de` on `main`; design reference `C:\Users\El Mismisimo\Downloads\HandCode-Orbita-3D.html` (682 KB, three.js r160 embedded at line 41; CSS lines 3-7, markup line 9, app lines 44-142, 14 rows 46-59). Current section: `#capacidades` `.cap-track` > `.page-section.feature.abilities` with `.intro`, `.network` (`.sculpture` sprite hub drawn by `logo-3d.js` + `.examples` 14 hidden `<p>`), `.options` (`.choices` 14 buttons + link). Decision: new module `landing-src/orbita-3d.js` imported by `logo-3d.js` (single THREE copy in `logo-3d.bundle.js`), own WebGL canvas inside the figure, selection routed through existing `.choices` buttons and `feature` event, `.examples` kept as caption.

L3 (implementation, 2026-12-29): delegated to `gentle-ai-worker` (task `my8vghzq-1-138v`), files: `landing-src/orbita-3d.js` (new, 404 lines), `landing-src/logo-3d.js`, `landing-src/index.html`, `landing-src/siete.css`, `landing-src/siete.js`, `scripts/check-landing.mjs`, `README.md`, rebuilt `dist/{index.html,siete.css,siete.js,logo-3d.bundle.js}`. `npm run build` PASS; `npm test` PASS (landing 20 groups + project stories).

L4 (live verification, 2026-12-29, preview `node scripts/preview.mjs` on 127.0.0.1:3020): 538x918 — capabilities section renders orbit canvas, 14 nodes, wires, active pulse and caption; clicking choice 6 selected node 5 and caption; focusing choice 9 selected 8; EN switch translates caption/labels, ES restores; animation runs (wires changing), `#pause` freezes wires and resumes; simulated no-WebGL fallback shows mark + 14 icons + caption; 390x844 and 1440x900 (same-origin iframe harness) fit without overflow (desktop orbit 587px, page 900px, mobile link bottom 790/844); studio 3D mark and services 3D scenes still render after slot remap. Not verified live: pointer tilt feel, physical touch device, reduced-motion media emulation (covered by vm tests + code review).
