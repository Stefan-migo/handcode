# HandCode — Landing Jentel / Siete (7 escenas)

Source: user request in `## Log` L1 and approved brief `C:/Users/El Mismisimo/Documents/ChatGPT/HandCode/Prompt-Jentel-HandCode.md` (7 scenes, approved copy).
Scope: `handcode/` worktree `handcode-siete` on branch `feat/landing-jentel-siete` from `e115f4e`; sources in `landing-src/` → build to `dist/`.

## Specs

S1 — Implementar la nueva landing en producción y entregar vista previa local:
> "Implementa las siete escenas aprobadas en el código de la landing de HandCode que está en producción. Conserva el comportamiento de scroll que ya resolviste, especialmente en celulares. La propuesta Siete tiene errores de desplazamiento. Úsala para el contenido, la composición, los objetos 3D y la intención del movimiento. Si hay conflicto, prevalecen el scroll de producción y la legibilidad. Ejecuta la implementación y las pruebas y déjame una vista previa local para revisión. No publiques en Cloudflare ni hagas push."

S2 — Base, preservación y método:
> "Repositorio local en D:/proyect/HandCode/handcode. Revisa las instrucciones del repo, el estado de Git, el historial y odd/tasks/landing-scene-scroll.md. Identifica el commit desplegado en Cloudflare si tienes acceso. El último main observado fue e115f4e, que incorpora el arreglo táctil 4c7f699 sobre el trabajo de scroll de 1a39334. Verifica si hay cambios posteriores. Si no puedes confirmar el despliegue, usa como base provisional el main actualizado con esos arreglos y deja constancia."
> "Hay cambios locales sin confirmar en fuentes y dist, incluidos cambios de fichas de proyectos. Presérvalos íntegros. Trabaja en una rama y un worktree limpios desde la base identificada. Evita restaurar, limpiar, guardar temporalmente o sobrescribir el trabajo existente. No construyas sobre la carpeta modificada."
> "La referencia local está en C:/Users/El Mismisimo/Documents/ChatGPT/HandCode/Siete/. En el ZIP tienes referencia/index.html y capturas/. Sirve referencia/ como raíz HTTP independiente. El anexo de este prompt incluye el copy español. Consulta el HTML para los textos en inglés, enlaces y detalles de los servicios. No copies la carpeta dist, el controlador de escenas, los listeners ni las distancias de scroll del prototipo."

S3 — Recorrido y copy aprobados (ver `Prompt-Jentel-HandCode.md` › «Anexo editorial en español» y `Siete/index.html` para EN):
> "Respeta el orden y el copy del anexo. Mantén ES/EN, la tipografía, el grano, el fondo cromático y el símbolo metálico de HandCode. No uses emojis ni flechas en botones. Cada escena tiene entrada, tiempo de lectura con movimiento interno y salida reversible. Varía la composición y enlaza estados de un mismo objeto cuando corresponda. El usuario controla el ritmo con el scroll y puede detenerse a leer."

S4 — Escena 1 Presentación:
> "Conserva la apertura progresiva del símbolo actual. «Explorar proyectos» lleva a #proyectos y «Hablemos de tu idea» a #contacto."

S5 — Escena 2 Tecnología a tu medida:
> "Las piezas rígidas se reorganizan para adaptarse a la forma del símbolo. Cuenta el problema de tener que adaptar un negocio a sus herramientas. Sin ejemplos de clientes en esta escena. «Descubre qué podemos hacer» lleva a #servicios."

S6 — Escena 3 Servicios y subescenas:
> "Una introducción y tres subescenas legibles. Ensambla módulos para software a medida, muestra laptop, tablet y celular para desarrollo web y conecta una red de nodos para IA. Sincroniza cada título, párrafo y enlace con su objeto. Solo el enlace visible debe poder recibir foco. Cada CTA abre su propia página en servicios/software/, servicios/web/ o servicios/ia/. Integra las páginas de referencia si faltan, respetando el enrutamiento del repo. Mantén en web las opciones de landing, sitio profesional, web autoadministrable y desarrollo personalizado. Cotización según alcance, sin inventar precios ni plazos. Desde cada servicio vuelve a la landing con ?servicio=software#contacto, ?servicio=web#contacto o ?servicio=ia#contacto según corresponda."

S7 — Escena 4 Funcionalidades e integraciones:
> "En #capacidades muestra las 14 opciones del anexo. Al seleccionar una, destaca la conexión con el símbolo central y muestra su ejemplo correspondiente. Que funcione con clic, toque y teclado. Permite continuar sin recorrer las 14 opciones. «Tengo una idea diferente» lleva a #contacto."

S8 — Escena 5 Cómo trabajamos:
> "Conserva #estudio y los enlaces existentes. Del boceto al símbolo terminado, acompaña los cinco pasos con una evolución visible. Mantén la frase sobre recomendar herramientas existentes."

S9 — Escena 6 Proyectos:
> "Integra el encabezado aprobado y conserva el deck de producción, sus tarjetas, navegación, transiciones de apertura y regreso a la misma posición. No cambies las páginas individuales ni sus relatos. No importes las fichas del ZIP."

S10 — Escena 7 Contacto:
> "Recupera el símbolo y deja espacio para el formulario, las siete preguntas frecuentes y el pie. Los dos CTA seleccionan el motivo de contacto. Respeta la preselección del servicio al llegar por URL. Valida los campos y prepara un resumen con todos los datos. Permite copiarlo, descargarlo o abrir un borrador dirigido a info.handcode@gmail.com, correo provisional y configurable. El visitante confirma el envío en su correo. No simules envíos ni reuniones confirmadas. Conserva «Volver arriba»."

S11 — Scroll: una sola fuente de progreso:
> "Extiende el controlador existente en landing-src/scenes.js y su coordinación con chapters.js, logo-3d.js y stack.js. Mantén una sola fuente de progreso para cámara, texto, escena activa y navegación. Las siete escenas son narrativas. Pueden compartir un tramo o incluir subescenas. Evita forzar siete pantallas de altura fija o añadir otro motor de snap."

S12 — Sensación de scroll de producción:
> "Conserva el suavizado táctil, el ritmo y la gestión de inercia de producción. Un gesto normal avanza al estado previsto sin saltarse contenido. Al invertir la dirección, la animación responde sin acumular eventos. Ningún estado deja texto superpuesto, invisible o cortado, una pantalla vacía o el scroll atrapado."

S13 — Medidas reales y desplazamiento natural:
> "Calcula las posiciones desde el contenido real. Revisa medidas tras cargar fuentes, cambiar idioma, abrir preguntas, rotar el teléfono o redimensionar. Preserva el punto de lectura. Deja desplazamiento natural donde el contenido supere el alto disponible, en el deck y en contacto. Respeta el teclado virtual, campos, selectores, botones y gestos nativos."

S14 — Anclas, historial y accesibilidad:
> "Conserva anclas, historial, enlaces directos, recarga y vuelta desde servicios y proyectos. Con movimiento reducido o sin WebGL, todo el contenido y las acciones siguen accesibles."

S15 — Verificación y entrega:
> "Edita las fuentes y utiliza el proceso de compilación del repo para generar dist. Ejecuta npm run build y npm test según package.json. Actualiza las pruebas de navegación para la secuencia real, incluidas capacidades, las tres ofertas, el avance y retroceso, y las regresiones táctiles. Mantén las comprobaciones anteriores que siguen aplicando."
> "Prueba la compilación en navegador, además de las pruebas automatizadas. Recorre inicio a contacto y de vuelta en escritorio y móvil, incluyendo 390 × 844 y una pantalla angosta de 320 px. Comprueba rueda, trackpad, gesto táctil, cambio rápido de sentido, Tab, Espacio, PageUp y PageDown. Revisa especialmente los límites servicios/capacidades, método/deck y deck/contacto. Distingue dispositivo real de emulación."
> "Verifica ambos idiomas, enlaces de servicios y preselección, las 14 opciones, regreso de cada proyecto, formulario, resumen, FAQ y volver arriba. Prueba sin enviar correos. Revisa errores de consola, desbordes, foco y contenido inaccesible."
> "Entrega URL local y comando para reproducirla, rama y commit base, archivos modificados, diferencias con Siete, evidencia del recorrido en ambos sentidos y una lista breve de pruebas realizadas, fallos y comprobaciones pendientes. Si el scroll falla, corrígelo y repite la prueba antes de dar la landing por terminada."

S16 — Copy aprobado (ES exacto en «Anexo editorial en español» de `Prompt-Jentel-HandCode.md`; EN en `Siete/dist/index.html`). Cadenas clave:
> "HandCode. Estudio independiente de software a medida. Diseñamos, construimos y acompañamos productos digitales."
> "HandCode — Ideas que toman forma"
> "Ir al contenido / Servicios / Método / Proyectos / Hablemos"
> "Ideas que toman forma." / "¿Y si el software se adaptara a ti?" / "¿Qué podemos construir juntos?" / "Todo lo que podemos conectar." / "Construir empieza por escuchar." / "El trabajo detrás de la web." / "¿Qué tienes en mente?"
> "Explorar proyectos" / "Hablemos de tu idea" / "Descubre qué podemos hacer" / "Tengo una idea diferente" / "Agendar una conversación" / "Solicitar una propuesta" / "Preparar mi resumen" / "Abrir en mi correo" / "Copiar" / "Descargar" / "Volver arriba" / "Conoce cómo trabajamos"
> "Si una herramienta existente resuelve tu necesidad, te la recomendamos."
> "Revisa el mensaje y envíalo desde tu correo. Coordinamos las reuniones por email."
> Las 14 opciones y sus ejemplos, los 5 pasos, las 7 preguntas frecuentes y los campos del formulario están fijados literalmente en el anexo; no se resumen ni se agregan requisitos.

## Tasks

T1 — Base limpia y preservación: rama `feat/landing-jentel-siete` y worktree `handcode-siete` desde `e115f4e`; importar estado local preservado (fuentes parciales de la landing y cambios de fichas de proyectos) sin tocar la carpeta modificada; build/test base. Specs: S1, S2. Route: parent. Estado: hecha. Commit: baseline `feat(landing): import seven-scene landing draft and preserved project copy`.
T2 — Núcleo de scroll y una sola fuente de progreso: `scenes.js` publica snapshot/evento de progreso (héroe, capítulos, ofertas, método, stack, escena activa, selección de capacidad); `chapters.js`, `logo-3d.js`, `stack.js` consumen esa fuente con fallback; revisión de medidas tras fuentes/idioma/FAQ/resize/orientación conservando punto de lectura; conflicto de alturas `::after` en `chapters.css` resuelto; deck natural sin `inert` cuando no hay `sequence` (reducido/sin WebGL/angosto). Specs: S1, S4, S5, S8, S11, S12, S13, S14. Route: worker + parent. Estado: hecha. Commit: `07bb1f8` (correcciones parent en `stack.js` y `scenes.js` incluidas).
T3 — Escenas 3/4/5/7: conexión resaltada del pin seleccionado al símbolo central en `objects.js`; estado de ofertas/método sincronizado con el snapshot de escenas y solo enlace visible enfocable; preselección `?servicio=` en carga/popstate; resumen de contacto completo, correo configurable, validación y `aria-live`; revisión de las tres páginas de servicio y su copy ES/EN. Specs: S6, S7, S8, S9, S10, S13, S16. Route: worker + parent. Estado: hecha. Commit: `07bb1f8`.
T4 — Pruebas automatizadas: actualizar `scripts/check-landing.mjs` con fixture de 13 anclas (incluye `#capacidades` y holds reales) y probar secuencia real, ofertas/subescenas, método, capacidades (14 opciones, ejemplo, `feature`), preselección, formulario/resumen/mailto configurable, FAQ, anclas/historial, avance/retroceso, límites servicios/capacidades, método/deck, deck/contacto, táctil, pausa/movimiento reducido/sin WebGL, stack no-inert fuera de secuencia y páginas de servicio. `npm run build && npm test`. Specs: S11–S15. Route: worker. Estado: hecha. Commit: `07bb1f8` (`npm test`: 16 grupos landing + PASS proyectos).
T5 — Verificación en navegador: preview local; recorrido inicio→contacto y vuelta en escritorio (1440×900) y móvil 390×844 y 320 px (emulación/escritorio, sin dispositivo físico); rueda/trackpad/gesto táctil/cambio rápido de sentido/Tab/Espacio/PageUp/PageDown; límites servicios/capacidades, método/deck, deck/contacto; ambos idiomas; enlaces y preselección de servicios; 14 opciones; regreso de cada proyecto; formulario/resumen/FAQ/volver arriba; consola/desbordes/foco/contenido inaccesible; corregir cualquier fallo y repetir. Specs: S12–S15. Route: parent/verify. Estado: hecha (ver Log L6–L7; correcciones de stack y punto de lectura aplicadas y re-probadas). Commit: `07bb1f8`.
T6 — Cierre y entrega: README/Log, evidencia, URL local y comando, rama/commit base, archivos modificados, diferencias con Siete, pruebas/fallos/pendientes; sin publish/push; evaluación RDD si corresponde. Specs: S1, S2, S15. Route: parent. Estado: hecha. Commit: docs.
T7 — Integrar la animación 3D de servicios del prototipo Siete actualizado (22/12 00:00): `services-3d.js` (tres placas que mutan a tablet/laptop/celular con capturas de los proyectos y luego se dispersan en red de nodos), assets `cronos.jpg`/`midi.jpg`/`pajaro.jpg`, `objects.js` limpio conservando resaltado por pin, `logo-3d.js` con progreso continuo `f*2`, `scenes.js` con timing `morph` de 1100 ms entre `services ↔ web ↔ ia`, `build-landing.mjs` con loader `.jpg: dataurl`. Actualizar pruebas y llevar a `main` local como base. Specs: S6, S7, S11–S13. Route: parent + worker tests. Estado: hecha. Commit: `4d0ca87`.

## Log

L1 (usuario, verbatim):
> Necesito que implementes la nueva landing page de HandCode siguiendo las instrucciones del siguiente documento:
>
> C:\Users\El Mismisimo\Documents\ChatGPT\HandCode\Prompt-Jentel-HandCode.md
>
> La propuesta visual y funcional de referencia está en:
>
> C:\Users\El Mismisimo\Documents\ChatGPT\HandCode\Siete\dist
>
> El proyecto original está en:
>
> D:\proyect\HandCode\handcode
>
> Lee el documento completo antes de comenzar.
>
> La arquitectura de contenido, las siete escenas y el copy ya están aprobados.
>
> Utiliza como base la versión de producción, conservando especialmente el sistema de scroll y las transiciones que desarrollaste y corregiste anteriormente.
>
> El prototipo sirve como referencia visual y narrativa. Tiene problemas de scrolling que debemos evitar trasladar.
>
> Tienes libertad para adaptar la implementación técnica y mejorar las transiciones manteniendo la identidad visual de HandCode y el contenido aprobado.
>
> Verifica exhaustivamente el funcionamiento en escritorio y dispositivos móviles.
>
> Déjame una versión local funcional para revisar antes de publicar en Cloudflare.

L2 (estado base verificado, 2026-12-21): `git ls-remote origin` confirma `HEAD`/`main` = `e115f4ebde542d06c49085859a2e3c3c6fbf0bed` (sin commits posteriores). Sin acceso a Cloudflare; base provisional `e115f4e` (incluye arreglo táctil `4c7f699` y scroll `1a39334`). La carpeta `D:/proyect/HandCode/handcode` tiene cambios sin confirmar (landing parcial de siete escenas, `servicios/`, scripts, dist y fichas de proyectos en `proyectos-src/`); se preservó copiando las fuentes a un worktree limpio en `D:/proyect/HandCode/handcode-siete` (rama `feat/landing-jentel-siete` desde `e115f4e`), sin limpiar ni sobrescribir la carpeta original.

L3 (auditoría, 2026-12-21): la implementación parcial ya contiene las 7 escenas, las 14 opciones, los 5 pasos, las 7 FAQ, formulario y tres páginas de servicio; brechas detectadas: progreso repartido entre 4 lectores de scroll, conflicto de alturas `::after` (`chapters.css` con mayor especificidad que `siete.css`), resaltado del hub sin línea de conexión, `siete.js` sin reaccionar a `hc-scene-change`/popstate, `chapters.js` sin `.faq` ni re-medición por fuentes/idioma, `stack.js` con `inert` y transforms aun sin `sequence`, pruebas del controlador con fixture viejo de 6 anclas (`#capacidades` nulo), `#brief-result` sin `aria-live`, `?servicio` solo en carga inicial. Build y test base PASS en el worktree.

L4 (implementación T2/T3, 2026-12-21): `scenes.js` pasó a publicar `window.hcScenes.snapshot` + `hc-progress` (héroe, capítulos, servicios, método, stack, capacidades) y conservó el ritmo/curvas de producción (`2.6 ms/px` héroes/2400 ms mín, `3.8 ms/px` resto/3000–9600 ms, foco `1.6 ms/px` 1600–4200 ms, asentamiento `1.5 ms/px` 480–1000 ms; smoothstep/easeOutCubic, quiet 110 ms/gate 180 ms, táctil 24 px, zonas libres stack/cola con `pan-y`). `chapters.js`, `logo-3d.js` (con `objects.js`: líneas por pin + pulso de núcleo) y `stack.js` consumen el snapshot con fallback; `chapters.css` alinea holds 210/270svh y elimina el conflicto de contacto; `stack.js` sólo apila/aplica `inert` con `body.sequence` sin movimiento reducido. `siete.js` sincroniza ofertas/método con snapshot, libera `inert` fuera de secuencia, mantiene 14 opciones con ejemplo/`feature`, preselección `?servicio` en carga/popstate/pageshow/hashchange, CTA de motivo y `hc-layout-change` en FAQ; `landing-content.js`/`index.html` usan correo configurable `#brief[data-email]`, resumen bilingüe con todos los campos, `mailto` codificado, copia/descarga y `aria-live=polite`; páginas de servicio revisadas (4/3/3 ofertas, CTA de regreso por `?servicio`, sin precios/plazos). Build y test base PASS.

L5 (T4 pruebas, 2026-12-21): `scripts/check-landing.mjs` reescrito a 16 grupos node:vm: estructura/copy/assets/páginas de servicio, i18n ES/EN, brief/resumen/mailto/copia/descarga/validación, snapshot y 13 anclas, rueda ida/vuelta completa y límites, inversión a mitad de tween, asentamiento, teclado, táctil (tap/swipe/secuencia completa), anclas/hash/deep link/popstate/foco, `feature`/`hc-layout-change`/pausa/reducido/sin secuencia, compatibilidad 6 anclas, `siete.js` y `stack.js` (secuencia y modos naturales). `npm test`: PASS landing + PASS proyectos.

L6 (T5 verificación en navegador, 2026-12-21): app browser (`http://127.0.0.1:3020/`) 538×918 y harness mismo origen con iframes de 1440×900, 390×844 y 320×700 (emulación; sin dispositivo físico). Escritorio 1440: recorrido completo con rueda/sintéticos inicio→contacto y vuelta (13 anclas, aterrizajes exactos, duraciones medidas ≈2.6–4.0 s, `preventDefault` correcto, snapshot sincronizado), límites servicios→web→ia→capabilities→studio→proposal→build→launch→support→projects→stackEnd→contact, deck nativo en zona libre y `pan-y`, selección de las 14 opciones con `aria-pressed` exclusivo/ejemplo/`feature`, solo enlace activo enfocable (`hiddenFocus=false`), método activo con párrafo visible, formulario ES/EN con todos los campos/resumen/mailto/copia/validación, 7 FAQ que preservan `scrollY` al abrir, deep link `?servicio=web#contacto` y back-link de servicios, regreso de los 3 proyectos a la misma tarjeta/posición. Móvil 390: recorrido completo ida y vuelta con swipe táctil (13 anclas exactas), tap con deriva sin `preventDefault`, touch-action `none` en escenas y `pan-y` en stack/cola, sin desbordes horizontales y texto visible dentro de 390×844 en cada ancla. 320: flujo natural (`sequence=false`, `enabled=false`), sin desbordes, todas las ofertas/tarjetas no-inert, formulario/FAQ/volver arriba funcionales. Movimiento reducido y sin WebGL emulados con overrides en harness: `sequence=false`, contenido y enlaces accesibles, hero2 alcanzable por scroll natural, fallback sin canvas. Errores de runtime capturados: 0.

L7 (defectos corregidos durante T5): (a) `stack.js` no escuchaba `hc-progress`, por lo que un scroll instantáneo podía dejar la tarjeta activa desfasada del snapshot; se agregó `document.addEventListener('hc-progress', paint)` y se verificó con scroll instantáneo + 3 proyectos. (b) Al redimensionar/rotar de 390×844 a 560/390 de alto (modo natural) y volver, se perdía el punto de lectura (services→hero2); `scenes.js` ahora guarda la ubicación leída (`savedLoc`), actualiza la lectura natural sólo fuera de la ventana de reflujo (`naturalLockUntil` 1200 ms) y restaura en `syncEnabled`; verificado `services 1857 → landscape → portrait services 1857`, `560 → 844 services 1857` y pausa/reanudar en services 1857. `npm run build && npm test` PASS tras ambos arreglos.

L8 (entrega, 2026-12-21): base `e115f4e` (= origin/main); rama `feat/landing-jentel-siete`; worktree limpio `D:/proyect/HandCode/handcode-siete` (la carpeta original modificada en `D:/proyect/HandCode/handcode` queda intacta). Commits: `a8669d9` (importación preservada del estado local), `07bb1f8` (implementación completa + pruebas + dist); commit de documentación con README y este Log. Preview local: `cd D:/proyect/HandCode/handcode-siete && node scripts/preview.mjs` → `http://127.0.0.1:3020/` (servidor dejado activo). Sin push, PR ni publicación en Cloudflare. Diferencias con Siete: controlador único de producción (snapshot/eventos, ritmo y curvas de producción, touch-action/fallbacks), deck de producción preservado, servicios como páginas reales en `servicios/*` con retorno `?servicio=`, formulario con correo configurable y resumen completo 100% local, sin copiar dist/controlador/listeners/distancias del prototipo. Pendientes declarados: sin dispositivo físico (táctil verificado con TouchEvent en Chromium/emulación); trackpad físico no disponible (rueda/gestos sintéticos y scroll nativo verificados por código); atajos de teclado verificados con `KeyboardEvent` más Tab nativo; sin acceso al panel de Cloudflare (base provisional `e115f4e`).

L9 (nueva modificación 22/12, pedido usuario): el usuario reportó que no veía una modificación de animación hecha "ayer" (sección 3/servicios). Diagnóstico: no estaba en Git (main y origin/main = `e115f4e`, rama feat sin cambios nuevos); existía solo en `C:/Users/El Mismisimo/Documents/ChatGPT/HandCode/Siete/landing-src` con mtime 22/12 00:00–00:13 (nueva `services-3d.js`, `logo-3d.js`, `objects.js`, `studies.js`, `scenes.js`, loader `.jpg`, assets `cronos/midi/pajaro.jpg`, capturas `svc0..2`). El preview 3020 servía el build del 21/12 17:15, previo a esa actualización. Pedido del usuario: aplicar solo la transición/mejora 3D de servicios (mockups celular, laptop, tablet) y llevarla a `main` local como base. Implementación: copiados `services-3d.js` y los 3 JPG; `objects.js` reescrito con `{frame,ivory,hub,fit,highlight}` conservando el resaltado por pin propio; `logo-3d.js` integra `createServices` y anima con progreso continuo `f*2` desde snapshot; `scenes.js` agrega duración `1100 ms` (morph) cuando origen y destino están ambos en `[services, web, ia]` (sin cambiar el resto de timings de producción); `build-landing.mjs` agrega `.jpg: 'dataurl'`. Pruebas `scripts/check-landing.mjs` actualizadas a 17 grupos (morph 1100 ms, no-morph preserva clamp 3.8 ms/px, regresiones de bundle `createServices` + data URLs y rechazo de `devicesAt` viejo). `npm run build && npm test`: PASS. Verificado en navegador (538×918, `http://127.0.0.1:3020/`): `services → web` midió 1123 ms y aterrizó exacto; `web → ia` 1134 ms; capturas muestran tablet con MIDI, laptop con Post-Cronos y celular con Pájaro en la subescena web, y red de nodos en IA; sin `no-webgl` ni errores. Commit `4d0ca87` en rama `feat/landing-jentel-siete`; a continuación se lleva a `main` local (fast-forward) dejando `D:/proyect/HandCode/handcode` como base limpia y el preview servido desde allí.
