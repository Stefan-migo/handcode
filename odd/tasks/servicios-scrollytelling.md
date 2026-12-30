# Servicios scrollytelling

Aplicar el scroll-telling de las historias de proyecto a las tres páginas de servicio: `/servicios/software/`, `/servicios/web/`, `/servicios/ia/`. Cada página conserva su identidad (fondo oscuro, tipografía, ES/EN, CTAs) y pasa a avanzar por capítulos a pantalla completa con gesto + transición.

## Specs

- **S1** (pedido): «ahora necesito que apliquemos el estilo de scrolling telling a estas paginas: /servicios/software/ /servicios/web/ /servicios/ia/».
- **S2** (comportamiento): un capítulo por pantalla (hero, cada artículo, aside cuando existe, cierre) con la misma lógica de las historias de proyecto: rueda, táctil y teclado inician una transición con easing a la siguiente parada; cola final nativa que revela el footer de enlaces; barra de progreso `#scrub` y botón `#pause` (Pausar/Animar); `prefers-reduced-motion` y pausa desactivan el control y dejan el scroll nativo.
- **S3** (no romper): se mantienen las exigencias de `check-landing.mjs` para páginas de servicio: bilingüe `data-es`/`data-en` y `data-es-aria`/`data-en-aria` pareados, `href="../servicios.css"`, `src="../../landing-i18n.js"`, CTAs `../../index.html?servicio=<key>#contacto`, `<article>` exactos con los `<h2>` en el orden de ofertas, sin glifos de flecha ni emoji, sin precios ni plazos en el texto, y toda referencia local existente en `dist`.
- **S4** (regla vigente): sin guiones medios largos (—) ni cortos (–) en el copy de HandCode.
- **S5** (ampliación): las escenas de servicio tienen que animarse: transición entre escenas más rica, fade in/out escalonado de textos y elementos gráficos, y elementos 3D por escena (capa WebGL con objeto propio de cada capítulo que entra y sale con fundido durante la transición, con movimiento ambiental, pausa y reduced-motion).

## Tasks

- T1 (S1–S3) `scripts/check-landing.mjs`: asserts estáticos y de runtime del controlador de servicios (capítulos, HUD, transición de rueda/teclado, pausa, movimiento reducido, cola) — commit `1fb7927`.
- T2 (S1–S4) `landing-src/servicios/servicios-escenas.js`, `servicios.css`, y las tres `index.html` — commit `1fb7927`.
- T3 (S2–S4) README + verificación visual y build/tests — commit `1fb7927`.
- T4 (S5) capa 3D de servicios: `landing-src/servicios/servicios-3d.js` (bundled a `dist/servicios/servicios-3d.bundle.js`), canvas `#escena-3d` + `data-servicio` en las tres páginas, build en `scripts/build-landing.mjs`, objeto 3D por capítulo con fundido continuo ligado al progreso de scroll, fallback sin WebGL y reduced-motion — commit `c202aa4`.
- T5 (S5) transiciones de texto y gráficos en `servicios.css`: entrada/salida escalonada de hijos por escena, blur/scale, y reemplazo del mark estático del hero por el objeto 3D — commit `c202aa4`.
- T6 (S5) asserts en `check-landing.mjs`, README, verificación en navegador (desktop y móvil) — commit `c202aa4`.

## Log

- L1 (pedido original): «ahora necesito que apliquemos el estilo de scrolling telling a estas paginas: /servicios/software/ /servicios/web/ /servicios/ia/».
- L2 (entrega): un solo slice `1fb7927` (controlador + CSS + páginas + checks + README + `dist/`); se entrega entero porque el controlador y las páginas que lo cargan no funcionan por separado.
- L3 (ampliación S5): «ok bien hay escenas, pero no hay animaciones de transicion, no hay elementos 3D necesito que mejore tanto la transicion como los efectos de fade in y fade out de textos y elementos graficos. Esta bien que sea por escenas tal como esta ahora, pero necesitamos transiciones y animaciones de fade in y fade out de los elementos 3d y textos de cada escena».
- L4 (entrega S5): slice `c202aa4` (incluye el bundle con three.module.js, ~25k líneas; el bundle de logo-3d del repo ya es así). El bundle generado se entrega aparte en `eaeee96` (binario generado, fuera del candidato de revisión). Verificado en navegador: 3D ready/webgl true en las tres páginas, crossfade con pesos intermedios durante el tween ([0,0,.82,.18,0]), pausa congela, reduced-motion renderiza estático, y mobile 538x918 con el objeto arriba del texto.
