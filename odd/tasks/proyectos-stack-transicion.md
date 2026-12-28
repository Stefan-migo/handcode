# Proyectos stack transition fix

Restore the second card transition in the landing projects scroll stack (MIDI → Post-Cronos).

## Specs

S1 — Fix the broken second stack transition:
> "Hey chat necesito que revises la seccion proyectos de la landing page de handcode. la animacion del scroll stack esta rota, solo funciona la primera, al pasar de pajaro maca proyect al midi project el efecto funciona correctamente, pero al pasar de midi project a Post cronos project no ocurre el efecto. puedes revisarlo? encontrar el bug y arreglarlo?"

S2 — Delivery request:
> "ok puedes hacer el push pr merge y limpieza. para el deploy en produccion y ver el fix finalmente en produccin"

## Tasks

- T1 — Fix `raw` clamping in `landing-src/stack.js` (S1, S2) — route: parent inline — commit: fix(landing): animate the second projects stack transition.

## Log

L1: "Hey chat necesito que revises la seccion proyectos de la landing page de handcode. la animacion del scroll stack esta rota, solo funciona la primera, al pasar de pajaro maca proyect al midi project el efecto funciona correctamente, pero al pasar de midi project a Post cronos project no ocurre el efecto. puedes revisarlo? encontrar el bug y arreglarlo?"

L2 (diagnosis, 2026-12-22): base `21aa7ad` on `main`. In `landing-src/stack.js` `paint()`, `raw` came from `window.hcScenes.snapshot.stack.raw` (0..`last`, i.e. 0..2 for three projects) but was passed through `clamp`, defined as `Math.max(0, Math.min(1, x))`. Raw above 1 saturated at 1, so `pos` froze at 1 during the second transition and jumped when `index` reached 2. Verified live in the app browser over `dist/` at stack fractions 0.6–1.0.

L3 (fix + test, 2026-12-22): `raw` now clamped to the card range with `Math.max(0, Math.min(last, snap.raw))`. Added a `check-landing.mjs` assertion with snapshot `raw: 1.6, index: 1` (second card mid-leaves, third leaves depth); RED before the fix (opacity stayed 1), GREEN after. Rebuilt `dist/stack.js`. Live re-check: at raw 1.44 MIDI tilts to −24.6° with z +34.5px while Post-Cronos advances from −138px to −96.5px.

L4 (delivery request, 2026-12-22): "ok puedes hacer el push pr merge y limpieza. para el deploy en produccion y ver el fix finalmente en produccion". Delivery on branch `fix/proyectos-stack-transicion`: commit, push, PR to `main` (Workers Builds deploys production from `main`), then branch cleanup.
