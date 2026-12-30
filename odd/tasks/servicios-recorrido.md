# Servicios: recorrido unificado

Página única de servicios replicando la referencia `HandCode-Motion.html` («HandCode · Tres recorridos»): un recorrido con tres servicios seleccionables (Web, Software, IA), escenas a pantalla completa con scroll-snap, copy que entra y sale, y una capa WebGL con un diseño 3D por servicio. Reemplaza las tres páginas de servicio anteriores y es bilingüe ES/EN.

## Specs

- **S1** (pedido): «necesito que implementes exactamente este dise;o, con los dise;os 3d y sus animaciones y transiciones de la referencia entregada» (`C:\Users\El Mismisimo\Documents\ChatGPT\HandCode\HandCode-Motion.html`).
- **S2** (decisiones del usuario): la página unificada reemplaza las tres páginas de servicio: la landing apunta a `/servicios/?servicio=web|software|ia` y las rutas viejas (`/servicios/software/`, `/servicios/web/`, `/servicios/ia/`) redirigen a la nueva experiencia.
- **S3**: bilingüe ES/EN como el resto del sitio (botones ES/EN en el header, copy de las escenas y textos dibujados en las texturas 3D traducidos).
- **S4** (regla vigente): sin guiones medios largos (—) en la copy de HandCode.
- **S5** (fidelidad a la referencia): mismos tokens visuales y layout (fondo `#0a100e`, radial verde, Segoe UI/Consolas, header con marca + tabs Web/Software/IA, figure con canvas + figcaption, article con small/h1/p/CTA, footer con número, riel, prev/next y pausa); misma lógica de escenas (`#steps` con N secciones 100dvh + scroll-snap y `scrollY/innerHeight` como progreso, fase suavizada, fade por hijos del article, canvas opacity), mismos objetos 3D por servicio (platos apilados con texturas dibujadas en canvas para web, notebook con editor y panel flotante para software, chip con pines y señales para IA, polvo de partículas), mismas animaciones por escena y controles (tabs de servicio, riel, prev/next, flechas de teclado, CTA por escena, pausa, reduced motion).
- **S6** (ajuste): en el bloque de título de cada servicio no va el guion medio largo que dibujaba el `small:before` (la línea antes del eyebrow); el logo del header enlaza a la landing (`../index.html`).

## Tasks

- T1 (S1, S5) `landing-src/servicios-recorrido.js` (app + 3D, bundle esbuild a `dist/servicios/servicios-recorrido.bundle.js`), `landing-src/servicios/recorrido.css`, `landing-src/servicios/index.html`; build en `scripts/build-landing.mjs`; borrar `servicios-3d.js`, `servicios-escenas.js` y `servicios.css` viejos. Commit `8d31d74`.
- T2 (S2, S3) landing apunta a `servicios/?servicio=<key>`; stubs de redirección en `landing-src/servicios/{web,software,ia}/index.html`; tablas EN del copy y texturas; `?servicio=` selecciona el tab inicial. Commit `8d31d74`.
- T3 (S2–S5) `scripts/check-landing.mjs` (links, redirects, página unificada, bundle, CSS, limpieza de archivos viejos), README, `odd/tasks/servicios-recorrido.md`. Commit `8d31d74`.
- T4 verificación en navegador (desktop/móvil, tres servicios, EN, pausa, deep link), build/tests, PR, merge y deploy. Commit `02f9776` (verificación; el bundle generado va en ese mismo commit).

## Log

- L4 (ajuste): «en cada servicio sacar el Guion medio largo que tiene cada servicio en el titulo. agregar el link hacia el landing page al clickear el logo en el header».
- L1 (pedido): «ok vamos a implementar esta version para la seccion servicios, vamos a crear una pagina unificada con los 3 servicios explicados estilo storytelling (scroll telling). necesito que implementes exactamente este dise;o, con los dise;os 3d y sus animaciones y transiciones de la referencia entregada» — adjunto: `HandCode-Motion.html` (título «HandCode · Tres recorridos», Three.js r170 + app inline).
- L2 (decisiones): Rutas → «Reemplaza las 3 páginas de servicio»; Idioma → «ES/EN bilingüe como el resto».
- L3 (entrega): slice de fuentes `8d31d74` (app, CSS, HTML, redirects, build, checks, README, doc) y bundle generado en commit aparte (1.3 MB con three.js, no apto para el budget de revisión nativa). Verificado en navegador real: tabs Web/Software/IA con sus tres objetos 3D y copy, escenas con scroll-snap, riel, prev/next, flechas de teclado, CTA, pausa, ES/EN (incluidas texturas, por ejemplo AI en el chip), deep link ?servicio= y redirects; capturas desktop 1280x800 y 1900x900 y móvil 538x918.
- T5 (S6) sacar `small:before` de `recorrido.css`, logo del header como `<a class="brand" href="../index.html">` y asserts en `check-landing`; commit `pendiente`.
