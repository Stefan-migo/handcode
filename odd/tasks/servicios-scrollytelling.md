# Servicios scrollytelling

Aplicar el scroll-telling de las historias de proyecto a las tres páginas de servicio: `/servicios/software/`, `/servicios/web/`, `/servicios/ia/`. Cada página conserva su identidad (fondo oscuro, tipografía, ES/EN, CTAs) y pasa a avanzar por capítulos a pantalla completa con gesto + transición.

## Specs

- **S1** (pedido): «ahora necesito que apliquemos el estilo de scrolling telling a estas paginas: /servicios/software/ /servicios/web/ /servicios/ia/».
- **S2** (comportamiento): un capítulo por pantalla (hero, cada artículo, aside cuando existe, cierre) con la misma lógica de las historias de proyecto: rueda, táctil y teclado inician una transición con easing a la siguiente parada; cola final nativa que revela el footer de enlaces; barra de progreso `#scrub` y botón `#pause` (Pausar/Animar); `prefers-reduced-motion` y pausa desactivan el control y dejan el scroll nativo.
- **S3** (no romper): se mantienen las exigencias de `check-landing.mjs` para páginas de servicio: bilingüe `data-es`/`data-en` y `data-es-aria`/`data-en-aria` pareados, `href="../servicios.css"`, `src="../../landing-i18n.js"`, CTAs `../../index.html?servicio=<key>#contacto`, `<article>` exactos con los `<h2>` en el orden de ofertas, sin glifos de flecha ni emoji, sin precios ni plazos en el texto, y toda referencia local existente en `dist`.
- **S4** (regla vigente): sin guiones medios largos (—) ni cortos (–) en el copy de HandCode.

## Tasks

- T1 (S1–S3) `scripts/check-landing.mjs`: asserts estáticos y de runtime del controlador de servicios (capítulos, HUD, transición de rueda/teclado, pausa, movimiento reducido, cola) — commit `1fb7927`.
- T2 (S1–S4) `landing-src/servicios/servicios-escenas.js`, `servicios.css`, y las tres `index.html` — commit `1fb7927`.
- T3 (S2–S4) README + verificación visual y build/tests — commit `1fb7927`.

## Log

- L1 (pedido original): «ahora necesito que apliquemos el estilo de scrolling telling a estas paginas: /servicios/software/ /servicios/web/ /servicios/ia/».
- L2 (entrega): un solo slice `1fb7927` (controlador + CSS + páginas + checks + README + `dist/`); se entrega entero porque el controlador y las páginas que lo cargan no funcionan por separado.
