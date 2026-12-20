# HandCode — Proyectos en scrollytelling (Historias de proyecto)

Source: user request in `## Log` L1 (verbatim). Reference package: `docs/HandCode-Scrollytelling-v3/`.
Scope: `handcode/` repo; landing `/` (`landing-src/` → `dist/`) and new project story pages `dist/proyectos/{pajaro,midi,cronos}/`.

## Specs

S1 — Three projects with their own hero image in the landing stack:
> "Primero en el landing page vamos a poner una imagen que corresponda a cada proyecto. Vamos a trabajar con tres proyectos principales que va a ser Pajaromaca, va a ser Midi y la web de Postcronos. Las tres tienen primero en el landing page tenemos que cambiar la imagen principal que va a ser La imagen de cada landing, de cada hero section en la landing page de cada proyecto. Eso es lo que tenemos que mostrar primero aquí en el scroll stack."

S2 — One scrollytelling page per project with its assigned template style (Pájaro Maca = Pliego, MIDI = Sala, Post-Cronos = Croma):
> "Y luego tenemos que crear la página específica con el scroll y telling de cada proyecto para el proyecto, déjame revisarlos primero. Para Pájaro Maca vamos a usar el estilo pliego para el proyecto de Pájaro Maca. Vamos a usar el estilo pliego. Después para el proyecto Midi vamos a usar sala, el estilo sala. Y para el de Postcronos vamos a usar el estilo croma."

S3 — Bottom-left progress bar kept; manual navigation removed/hidden (arrows and chapter labels):
> "A los tres deja el progress bar abajo a la izquierda, está correcto, pero elimínales toda la navegación manual. Toda la navegación manual que existe abajo, donde está la flecha para ambos lados y lo que dice portada, desafío, búsqueda, solución, resultado, no lo quiero visible, al menos por ahora. Elimínalo"

S4 — Stack cards link to the new story pages, with a professional transition from the landing to each story's initial state:
> "La transición entre el scroll stack del landing page donde se muestran los proyectos, cuando se cliquea actualmente ese scroll stack está enviando cada carta, está enviando a la página real. Pero no, ahora no, ahora nos va a llevar a estos scroll y telling que ya te mencioné. ¿En qué estilo vamos a mostrar cada uno? Entonces, entre que se hace el click para mostrar el proyecto, para entrar a la página con el scroll y telling de cada proyecto, tiene que haber también una transición profesional entre la landing page y esta nueva página del scrolly telling en su forma inicial"

## Tasks

- [x] T1 — Landing: three stack cards (Pájaro Maca, MIDI, Post-Cronos) with each project's `inicio.png` hero and links to `proyectos/<slug>/`; cover image styling in stack. Specs: S1, S4.
- [x] T2 — Project pages from the reference package in `proyectos-src/` + `scripts/build-proyectos.mjs`: pajaro → Pliego, midi → Sala, cronos → Croma; fixed style (no template selector), hidden `#prev`/`#next`/`#timeline`, kept `#scrub` progress + pause, brand link back to landing `#proyectos`. Specs: S2, S3.
- [x] T3 — Transition landing → story: click expands the card cover fullscreen, story page opens on the same fullscreen image and dissolves into chapter 0; reduced-motion and bfcache safe. Specs: S4.
- [x] T4 — Build/test/docs: wire build + `scripts/check-proyectos.mjs` into `npm run build` / `npm test`, update README/SCROLL-STORY, verify build + checks + browser smoke. Specs: S1–S4.

## Log

L1 (usuario, verbatim):
> D:\proyect\HandCode\docs\HandCode-Scrollytelling-v3
>
> Ok Chat, necesito que implementes estos scroll y tellings que le hemos llamado, que muestran los proyectos. Esto tiene que estar, son páginas específicas para la sección proyectos. En este caso tenemos el scroll stack donde muestra tres proyectos. Bueno, esto lo vamos a cambiar. Primero en el landing page vamos a poner una imagen que corresponda a cada proyecto. Vamos a trabajar con tres proyectos principales que va a ser Pajaromaca, va a ser Midi y la web de Postcronos. Las tres tienen primero en el landing page tenemos que cambiar la imagen principal que va a ser La imagen de cada landing, de cada hero section en la landing page de cada proyecto. Eso es lo que tenemos que mostrar primero aquí en el scroll stack. Y luego tenemos que crear la página específica con el scroll y telling de cada proyecto para el proyecto, déjame revisarlos primero. Para Pájaro Maca vamos a usar el estilo pliego para el proyecto de Pájaro Maca. Vamos a usar el estilo pliego. Después para el proyecto Midi vamos a usar sala, el estilo sala. Y para el de Postcronos vamos a usar el estilo croma. A los tres deja el progress bar abajo a la izquierda, está correcto, pero elimínales toda la navegación manual. Toda la navegación manual que existe abajo, donde está la flecha para ambos lados y lo que dice portada, desafío, búsqueda, solución, resultado, no lo quiero visible, al menos por ahora. Elimínalo
>
> La transición entre el scroll stack del landing page donde se muestran los proyectos, cuando se cliquea actualmente ese scroll stack está enviando cada carta, está enviando a la página real. Pero no, ahora no, ahora nos va a llevar a estos scroll y telling que ya te mencioné. ¿En qué estilo vamos a mostrar cada uno? Entonces, entre que se hace el click para mostrar el proyecto, para entrar a la página con el scroll y telling de cada proyecto, tiene que haber también una transición profesional entre la landing page y esta nueva página del scrolly telling en su forma inicial

L2 (evidencia, 2026-12-20): package `docs/HandCode-Scrollytelling-v3`: shared `motor.js` + `estudio.css` + `mark.svg`, cases `midi/`, `cronos/` (shared engine) and `pajaro/` (own `motor.js` built from `escena.js`, assets `marca.webp`); `texturas.js` embeds PNGs as data URLs; `motor.js` picks mode from `location.hash` (`#croma`=0, `#pliego`=1, `#sala`=2), binds `#prev`/`#next`/`#timeline`/`#scrub`/`#pause` and template `nav button`s; `#scrub` is the bottom-left scale, `#timeline` holds chapter labels, `#prev`/`#next` are the arrows. Existing landing: `stack.js` cards are external links and stack-control thumbnails clone `.project-art`; `check-landing.mjs` validates anchors/i18n/progress; pre-existing working-tree changes (`wrangler.jsonc`, `package.json` deploy scripts, `package-lock.json`, `.gitignore`) stay untouched.

L3 (verificación, 2026-12-20): `npm run build` (story + landing + projects) y `npm test` PASS (`PASS: project story cards, fixed templates (pliego/sala/croma), hidden manual navigation, assets, transition wiring`). Smoke en browser (preview 3020): landing stack 01/03 con las capturas `inicio.png` de Pájaro Maca, MIDI y Post-Cronos, miniaturas y contador; click en Pájaro Maca crea `.hc-takeover` a pantalla completa, guarda `hc-proyecto-transition`, navega a `/proyectos/pajaro/#pliego` y consume la clave al entrar; `/proyectos/pajaro/#pliego` (data-mode 1, se ve el pliego con la gallina), `/proyectos/midi/#sala` (data-mode 2) y `/proyectos/cronos/#croma` (data-mode 0) renderizan su canvas; `#prev`, `#next`, `#timeline` existen pero `display:none`, `#scrub` visible abajo a la izquierda y actualiza valor/aria al scrollear (Cronos: capítulo 2, scrub 617, aria "Búsqueda"), `#pause` se conserva; sin `<nav>` de plantillas. `history.replaceState` fija el hash del estilo en cada página. Páginas externas de los proyectos siguen solo como CTA del capítulo Resultado. Nada commiteado ni publicado.
