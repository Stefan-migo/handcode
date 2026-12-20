# HandCode — Nueva portada (paquete HandCode-Visual)

Requirements source: `D:/proyect/HandCode/docs/HandCode-Visual/PROMPT-HANDCODE.md` + `LEEME.md` (verbatim, see Specs).
Scope: repo `handcode/` (rama `main`), la portada `/` en `dist/index.html`; `/que-hacemos/` y páginas internas se conservan.

## Specs

S1 — Encargo y referencia aprobada:
> Sustituye la portada actual de HandCode en la ruta principal / por la experiencia completa del paquete adjunto. Implementa los cambios en el proyecto real y deja una versión funcional lista para revisión. Usa index.html del paquete como referencia visual y de comportamiento aprobada. Ábrelo en un navegador antes de editar. Conserva la composición, los textos en español, los enlaces, las ilustraciones, los colores, la tipografía y el ritmo del scroll.

S2 — Integración 1 (raíz, fuentes, proceso, trabajo ajeno):
> 1. Identifica la raíz del sitio, la ruta de inicio, los archivos fuente y el proceso que genera la versión publicada. Revisa los cambios locales y conserva el trabajo ajeno. Si encuentras site/scripts/build-story.mjs, verifica qué partes genera. En la copia de referencia ese script solo compila el módulo anterior de scroll.

S3 — Integración 2 (entrada real, compilación limpia, conservaciones):
> 2. Integra la nueva portada en la entrada real. Adapta los recursos y el proceso de compilación para que los cambios sobrevivan a una compilación limpia. Evita una segunda portada, un iframe o una redirección a la demo. Mantén las páginas internas, rutas como /que-hacemos si existe, enlaces externos, metadatos SEO, favicon, analítica y funciones de producción vigentes. Revisa los enlaces antiguos a secciones y conserva sus destinos.

S4 — Integración 3 (reutilizar código, orden de CSS/scripts, sin conflictos):
> 3. Reutiliza el código incluido. Respeta el orden de CSS y scripts de index.html. Retira de la portada los estilos, reproductores y controladores de scroll anteriores que entren en conflicto. Asegura un solo canvas WebGL y una sola instancia de cada controlador. En aplicaciones con navegación interna, limpia eventos, observadores, animaciones y recursos WebGL al desmontar. Si cambias la escena, edita logo-3d.js o studies.js y regenera el bundle. Mantén las licencias.

S5 — Cabecera y hero:
> - Cabecera fija con navegación por anclas, progreso de lectura y control de pausa. Hero con logo metálico sobre el fondo verde animado con grano. Conserva ambos mensajes y el giro que los conecta.

S6 — Revelado de las cuatro secciones:
> - En las cuatro secciones aparece primero el título centrado. El scroll lo lleva a su posición final y revela el contenido. Mantén la lectura estable, la animación reversible y el desplazamiento nativo sin rebotes ni bloqueo de rueda o gestos.

S7 — 01 Qué hacemos:
> - 01 Qué hacemos. Mantén el texto fijo durante 150 svh adicionales. El cubo de tres capas en marfil, menta y grafito se separa, gira, encaja y sale antes de Estudio. El scroll controla el movimiento.

S8 — 02 El Estudio:
> - 02 El Estudio. Conserva los 190 svh de recorrido adicional. La punta luminosa traza el SVG original, los contornos se separan en profundidad y forman el logo metálico antes de su salida.

S9 — 03 Proyectos:
> - 03 Proyectos. Mantén las tarjetas cerca del subtítulo, con unos 33 px de separación a 1868 × 856. Conserva la entrada escalonada en perspectiva, las pausas, las miniaturas, el contador y los enlaces a Pájaro Maca, Baronda y MIDI.

S10 — 04 Contacto:
> - 04 Contacto. Mantén los 85 svh adicionales, el giro completo del logo y la aparición posterior del footer. El formulario del paquete genera un resumen local que se puede copiar o descargar. Respeta la privacidad indicada. Si el sitio actual permite enviar consultas, conserva ese canal con una acción explícita y diferenciada del resumen local. No simules envíos.

S11 — Verificación:
> Ejecuta la compilación y las pruebas del sitio. Compara la portada integrada con el archivo de referencia a 1440 × 900, 1868 × 856 y 390 × 844. Recorre la página en ambas direcciones y prueba también una pantalla baja. Comprueba anclas, teclado, pausa, movimiento reducido, alternativa sin WebGL, miniaturas, enlaces, validación, copia y descarga del resumen, footer y vuelta al inicio. Corrige recortes, solapamientos, recursos faltantes y errores de consola. Verifica que las rutas internas sigan funcionando tras recargar.

S12 — Entrega:
> Entrega la vista previa, capturas de escritorio y móvil, archivos modificados, pruebas ejecutadas y cualquier diferencia pendiente. Deja la publicación en producción para cuando se autorice.

S13 — LEEME (portabilidad y desarrollo opcional):
> Extrae todo el ZIP y abre index.html en Chrome o Edge. Mantén la carpeta assets junto al HTML. La portada funciona sin servidor ni instalación. Los enlaces a sitios externos requieren conexión. El portapapeles puede depender de los permisos del navegador.
> Con Node.js y npm, desde esta carpeta, ejecuta los siguientes comandos para instalar la herramienta de compilación, regenerar el bundle tras editar las escenas o el SVG y comprobar las anclas, la barra de progreso y el resumen con un DOM simulado.
> npm install
> npm run build
> npm test
> La prueba automática se complementa con la revisión visual descrita en PROMPT-HANDCODE.md.

## Tasks

T1 — Traer el paquete a `landing-src/` y crear el build de la portada (`scripts/build-landing.mjs`, `npm run build`, `npm test`); retirar de `dist/` los archivos de la home anterior (`style.css`, `app.js`, `motion.js`). Specs: S2–S4. Estado: hecha.
T2 — Portada adaptada en `landing-src/index.html` + `landing-i18n.js`/`.css`: head SEO + favicon + theme-color, anclas legadas, i18n ES/EN (clave `handcode-language`, copia EN redactada), pausa/resumen/copia/descarga en ambos idiomas, enlace a `/que-hacemos/` en el footer, un solo canvas `#logo`. Specs: S1, S3–S10, S13. Estado: hecha.
T3 — Prueba automatizada portada `scripts/check-landing.mjs` (ids únicos, anclas + anclas legadas, orden CSS/JS, assets locales, i18n ES/EN con almacenamiento, progreso 0/50/100 %, brief ES/EN, copia y descarga). Specs: S11, S13. Estado: hecha (`npm test` PASS).
T4 — Verificación en browser headless (3 viewports + pantalla baja, referencia vs integrada, scroll ida/vuelta, anclas, teclado, pausa, reduced motion, sin WebGL, miniaturas, enlaces, validación, copia/descarga, footer, `/que-hacemos/` tras recargar, consola). Specs: S11. Estado: hecha — 12/15 PASS + 1 corregido (foco de teclado), 2 diferencias heredadas del paquete documentadas.
T5 — Actualizar README y entregar reporte (capturas, archivos modificados, pruebas, diferencias pendientes; publicación sin hacer). Specs: S12. Estado: hecha.

## Log

L1 (usuario, verbatim):
> ok chat viene un cambio grande. necesito que primero que todo nos aseguremos que estamos en el repositorio actualizado de handcode
>
> Luego necesito que revises este directorio:
> D:\proyect\HandCode\docs\HandCode-Visual
>
> y sigas el prompt:
>
> Attached files:
> - docs/HandCode-Visual/PROMPT-HANDCODE.md
> - docs/HandCode-Visual/LEEME.md

L2 (evidencia, 2026-12-19): repo `handcode/` en `main` = `origin/main` = `a08cd13`; `git fetch origin` exit 0; 0 adelante / 0 atrás. Único archivo sucio: `dist/assets/story-scroll.js`, solo por fin de línea (LF→CRLF); `git diff --ignore-cr-at-eol` y `-w` vacíos. `npm run build` (`scripts/build-story.mjs`) compila únicamente `story-src/scroll.tsx` → `dist/assets/story-scroll.js`; la home estática (`dist/index.html`, `dist/app.js`, `dist/style.css`, `dist/motion.js`) se edita a mano dentro de `dist/`.

L3 (decisión humana, 2026-12-19, `ask_user_choice` → opción `bilingual`): la portada mantiene ES/EN con el selector y la clave `handcode-language`; la copia en español del paquete queda verbatim y la copia inglesa nueva es redactada en la integración.

L4 (evidencia, 2026-12-19): mapa del paquete y del sitio (explorador `gentle-ai-explore`, tarea `mxv3ji17-1-5db4`): paquete en `docs/HandCode-Visual/` (index.html, logo-3d.js/studies.js/chapters.js/stack.js/landing-content.js, 4 CSS, three.module.js + SVGLoader.js, logo-3d.bundle.js, check-landing.mjs, assets con `mark.svg` y `handcode-symbol-color-dark.svg` idénticos a los del sitio); sitio con home estática bilingüe (`dist/index.html` + `app.js` + `motion.js` + `style.css`) y `/que-hacemos/` que enlaza `/#contact` y `/`; sin analítica en el repo; `dist/app.js` y `dist/motion.js` no pueden convivir con la portada nueva. Implementación: `landing-src/` copiado del paquete (sin `logo-3d.bundle.js` ni `package.json`/`check-landing.mjs` del paquete), `scripts/build-landing.mjs` nuevo, `scripts/check-landing.mjs` portado, `npm run build` (historia + portada) y `npm test` pasan; `dist/style.css`, `dist/app.js`, `dist/motion.js` retirados.

L5 (verificación, 2026-12-19, `gentle-ai-verify` tarea `mxv45agy-2-g3v7` + re-prueba propia): PASS en build/test, capturas vs referencia (16 PNG en `D:/proyect/HandCode/.checks/shots/`), scroll ida/vuelta, anclas nuevas y legadas, pausa, reduced motion, miniaturas (02 / 03), enlaces externos, validación/formulario/copia/descarga (ES y EN), idioma y persistencia, footer y vuelta arriba, `/que-hacemos/` tras recargar, consola limpia. Corregido en `landing-src/chapters.js`: el foco de teclado sobre un campo de una sección sin revelar dejaba el campo invisible (`focusin` heredado del paquete); ahora un panel con foco forzado se revela (opacidad 1, reveal 1) y el control enfocado queda en viewport (re-probado en `.checks/focus-detail.mjs` y `smoke-after-fix.mjs`). Diferencias heredadas del paquete, no tocadas: (a) `.no-webgl .visual .fallback` queda `display:none` por `landing-full.css:26` pero la alternativa sin WebGL sí se ve (fondo SVG en `.stage`, esculturas, `#pause` oculto); (b) separación tarjetas/subtítulo = 25,67 px a 1868×856 en vez de ≈33 px (S9) porque `chapters.css:22` usa `clamp(18px,3svh,36px)`; idéntico en la referencia. Nada commiteado ni publicado.

L6 (entrega, 2026-12-20): slices en rama `feat/handcode-landing`: `1dfd56b` fuentes del landing + build, `d3dcb00` home construida + prueba, `5cf960a` docs. El conteo de líneas (83.630) está dominado por código vendorizado y construido (`landing-src/three.module.js` 54.571 líneas, `dist/logo-3d.bundle.js` y `dist/assets/story-scroll.js`); el cambio escrito a mano es ~450 líneas (index.html bilingüe, `landing-i18n.js/.css`, `chapters.js`, `stack.js`, `landing-content.js`, `logo-3d.js`, scripts y docs).
