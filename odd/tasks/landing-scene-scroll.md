# HandCode — Scroll por escenas en la portada

Source: user request in `## Log` L1 (verbatim) + attached reference captures Escena1–Escena6.
Scope: repo `handcode/` (rama `feat/landing-scene-scroll`); portada `/` en `landing-src/` → `dist/`. Se conservan `/que-hacemos/` y las páginas internas.

## Specs

S1 — Escenas y orden (Escena1–Escena6):
> "Parte la primera escena con el texto ideas que toman formas, software para tu forma de trabajar. Bueno, la primera imagen. Esto vendría siendo primera escena."
> "llega hasta la segunda escena, que en este caso vendría siendo de la idea a lo que se sigue. ¿Qué necesitas resolver? Esa sería, vendría siendo la segunda escena."
> "Luego vendría la tercera escena donde toda la animación vendría siendo donde dice hecho para encajar contigo, el texto moviéndose."
> "[Image #4] = Escena4" (sección 02 / EL ESTUDIO: «Escuchar. Dar forma. Acompañar.»)
> "[Image #5] = Escena5" (sección 03 / PROYECTOS: «Cada proyecto, su propio mundo.» y stack de tarjetas)
> "[Image #6] = Escena6" (sección 04 / EMPECEMOS: «¿Qué quieres poner en marcha?» y formulario)

S2 — Un scroll activa la animación completa y traslada a la escena siguiente:
> "Entonces la idea aquí es que cambiar de escena a escena con un puro scroll. O sea que el scroll, porque al depender del scroll, de cuánto yo voy scrolleando, la animación a veces se ve o muy rápida o muy lenta, entrecortada. Entonces quiero generar un efecto que es el que tiene la página de Midi, donde al hacer simplemente un scroll se activa la animación y llega hasta la segunda escena"
> "La idea es recrear este storytelling solamente que funcione a través del scroll, pero que el scroll solamente active las animaciones y que te traslade de una página o de una escena a otra y no que tengas que ir scrolleando durante todo el rato para que ver toda esta animación, porque el ritmo del scroll de la mano humana pierde realmente un poco todos los efectos que generan estas animaciones que hacemos"

S3 — Velocidad cómoda y fluida, independiente del gesto:
> "Entonces la idea es ir moviéndonos de escena en escena y permitiendo que la animación del scroll y telling sea un poco más fluida y a una velocidad cómoda para la visión del observador, del espectador en este caso."

S4 — Se conserva el funcionamiento de cada escena:
> "Ok Chat, la página está bastante bien. Necesito que mejoremos solamente el scroll y telling en el sentido de que está ok, está súper bien cómo funciona cada escena, cada sección, vamos a llamar que cada sección es una escena."

S5 — Escena 5 (Proyectos): scroll liberado para el scroll stack y, al terminar el stack, un scroll activa la transición completa a la Escena 6:
> "[Image #5] = Escena5 aqui si hay que liberar el scroll para que funcione el efecto del sroll stack pero una vez que termina el scroll stack. continua con el efecto de un scroll activa la transicion/animacion completa hacia la siguiente escena"

S6 — Mejora acotada al scroll y telling de la portada: se conservan textos ES/EN, anclas y navegación, pausa, movimiento reducido, alternativa sin WebGL, compilación y pruebas:
> "Necesito que mejoremos solamente el scroll y telling"

## Tasks

T1 — Implementar el controlador de escenas por scroll (nuevo `landing-src/scenes.js`, inclusión en `index.html`, copia en `scripts/build-landing.mjs`, coordinación de foco en `chapters.js`, pruebas en `scripts/check-landing.mjs`) y construir `dist/`. Specs: S1–S6. Route: worker. Estado: hecha. Commit: `e3b8f4f`.
T2 — Verificar en navegador las 6 escenas (ida y vuelta, stack libre, anclas, teclado, pausa, movimiento reducido, sin WebGL, capturas Escena1–Escena6) y ajustar anclajes/duraciones. Specs: S1–S6. Route: parent inline. Estado: hecha (538×918, browser de la app; corregidos dos defectos: `--steps` perdido al pausar/reanudar y escena obsoleta al reanudar). Commit: `e3b8f4f`.
T3 — Actualizar documentación (`README.md`, `## Log`) y cerrar evidencia. Specs: S1–S6. Route: inline. Estado: hecha. Commit: commit de documentación de esta rama.

## Log

L1 (usuario, verbatim):
> Ok Chat, la página está bastante bien. Necesito que mejoremos solamente el scroll y telling en el sentido de que está ok, está súper bien cómo funciona cada escena, cada sección, vamos a llamar que cada sección es una escena. Y algunas incluso tienen dos escenas. Por ejemplo, el hero section de la landing page tiene dos escenas. Parte la primera escena con el texto ideas que toman formas, software para tu forma de trabajar. Bueno, la primera imagen. Esto vendría siendo primera escena. Te lo voy a marcar todos cada uno. Entonces la idea aquí es que cambiar de escena a escena con un puro scroll. O sea que el scroll, porque al depender del scroll, de cuánto yo voy scrolleando, la animación a veces se ve o muy rápida o muy lenta, entrecortada. Entonces quiero generar un efecto que es el que tiene la página de Midi, donde al hacer simplemente un scroll se activa la animación y llega hasta la segunda escena, que en este caso vendría siendo de la idea a lo que se sigue. ¿Qué necesitas resolver? Esa sería, vendría siendo la segunda escena. Entonces la idea es ir moviéndonos de escena en escena y permitiendo que la animación del scroll y telling sea un poco más fluida y a una velocidad cómoda para la visión del observador, del espectador en este caso. Luego vendría la tercera escena donde toda la animación vendría siendo donde dice hecho para encajar contigo, el texto moviéndose. Y llegamos finalmente a la sección ¿Qué hacemos? Escena ¿Qué hacemos? Esta vendría siendo la siguiente escena entonces. Te digo, determinando una por una. La idea es recrear este storytelling solamente que funcione a través del scroll, pero que el scroll solamente active las animaciones y que te traslade de una página o de una escena a otra y no que tengas que ir scrolleando durante todo el rato para que ver toda esta animación, porque el ritmo del scroll de la mano humana pierde realmente un poco todos los efectos que generan estas animaciones que hacemos
> [Image #1] = Escena1
> [Image #2] = Escena2
> [Image #3] = Escena3
> [Image #4] = Escena4
> [Image #5] = Escena5 aqui si hay que liberar el scroll para que funcione el efecto del sroll stack pero una vez que termina el scroll stack. continua con el efecto de un scroll activa la transicion/animacion completa hacia la siguiente escena
> [Image #6] = Escena6

L2 (decisión de diseño, 2026-12-20): se conserva intacta la coreografía ligada a `scrollY` (`chapters.js`, `logo-3d.js`, `stack.js`, `animation-timeline:view()`) y se añade un controlador (`landing-src/scenes.js`) que convierte rueda/táctil/teclado en tweens de `scrollY` con `easeInOutCubic` entre anclas de escena. Anclas derivadas de la geometría real: `hero1=0`; `hero2=max(heroSpan*.78, serviciosTop-H)`; `services=serviciosTop-.25H+(.25H+hold0)*.76` (cubo antes de la salida); `studio=estudioTop-.25H+(.25H+hold1)*.85` (logo metálico sólido antes de la salida); `projects=docTop(#proyectos)`; `stackEnd=projects+track.offsetTop-dock+range` (fin del stack); `contact=docTop(#contacto)`. Zonas libres: stack `[projects, stackEnd]` (scroll nativo para el scroll stack) y cola `[contact, maxScroll]` (giro final del logo + footer). Al salir del stack (rueda/gesto hacia abajo) o del ancla de contacto hacia arriba se dispara el tween completo a la escena contigua; el resto de huecos se intercepta con tween. Con `Pausar` o movimiento reducido el controlador queda desactivado y el scroll/anclas nativos funcionan como antes.

L3 (evidencia T1, 2026-12-20): implementación delegada a `gentle-ai-worker` (tarea `mxwkxi8n-2-fkur`): nuevo `landing-src/scenes.js`, `<script src="scenes.js">` al final en `landing-src/index.html`, copia en `scripts/build-landing.mjs`, hook `window.hcScenes.focus(event.target)` en `chapters.js`, pruebas runtime en `scripts/check-landing.mjs` y `dist/` reconstruido. RED inicial: `check-landing.mjs` falló por archivo faltante en el orden JS antes de construir `dist`; GREEN: `npm run build` exit 0 (scroll story, landing, project stories) y `npm test` exit 0 (landing + project stories). Anclas del fixture de prueba (H=800): hero1 0, hero2 960, services 2624, studio 5022, projects 6080, stackEnd 7592, contact 8480, maxScroll 9560.

L4 (verificación T2, 2026-12-20, browser de la app 538×918 + rueda/táctil/teclado): anclas reales medidas `{hero1:0, hero2:1101.6, services:3011, studio:5763, projects:6977, contact:9611}` con `stackEnd 8640` y `maxScroll 10781` (se recalcularon al cambiar la ventana a `{1122, 3067, 5870, 7106, 9850}`). Verificado: cada rueda en zona de escena llama `preventDefault` y lanza un tween que aterriza exacto en el ancla siguiente (`0→1101.6→3011→5763→6977`); una rueda a mitad de tween se ignora y no altera el destino; en `projects` y dentro del stack la rueda no se previene y el stack nativo avanza (`01/03→02/03→03/03`); en `stackEnd` la rueda hacia abajo inicia el tween completo a `contact 9611`; en `contact` la rueda hacia arriba vuelve a `stackEnd 8640`; la cola (`contact+420`) queda nativa; `Pausar` desactiva la intercepción (rueda no prevenida) y `Reanudar` conserva anclas y escena; recarga con `#estudio` aterriza en `studio`; cambio ES/EN recalcula anclas (contact 9611↔9590) conservando la escena; `ArrowDown` avanza de escena; swipe táctil sintético en zona snap completa el tween; foco en el enlace de estudio ejecuta la transición de foco (650 ms); consola sin errores. Defectos corregidos: (a) `chapters.js` borraba el `--steps` inline del `.stack-track` al pausar (bug preexistente que colapsaba el rango del stack tras reanudar), ahora conserva la propiedad personalizada; (b) `scenes.js` `snapInstant` actualiza la escena al reanudar si ya estaba en un ancla. Capturas de las seis escenas tomadas con el browser de la app y comparadas con Escena1–Escena6.

L5 (entrega, 2026-12-20): rama `feat/landing-scene-scroll`; commit `e3b8f4f` con controlador, cableado, build (`dist/scenes.js`, `dist/index.html`, `dist/chapters.js`), hook de foco y pruebas; el commit de documentación añade `README.md` y este registro. `npm run build` y `npm test` PASS. No se tocaron `/que-hacemos/`, `proyectos-src/`, CSS, `logo-3d.js` ni `stack.js`; los archivos locales previos (`package.json`, `package-lock.json`, `.gitignore`) quedaron sin commitear. Sin push ni PR.
