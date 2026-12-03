# HandCode — Qué hacemos

Same Site project, new `/que-hacemos/` page. Home remains the existing static
page with a navigation link added and its existing hero explore link pointing
to the new page (also visible on mobile). Existing audience retained.

Audit: home has bilingual services, studio, demos, process and brief sections;
there is no narrative scroll page. Its app.js depends on home-only form nodes,
so the new page has an independent bundle. Reuse the Remotion story source
and original logo, adding language context and a local asset path.

Native document scroll maps to Remotion Player frames in a sticky viewport.
There is no wheel interception or scroll lock. Previous/next step buttons
allow keyboard navigation. Reduced motion defaults to a readable static story.
No external runtime scripts, fonts or services. Contact links use the existing
home contact section. ES/EN selection shares the existing localStorage key.

Build: npm install, then npm run build. Preview: node scripts/preview.mjs.
Only dist/ is published; story-src/ and build scripts remain in Site source.
Source derives from the approved HandCodeStory composition in the motion project.

Validation plan: forward/reverse scroll, all chapters, language switch,
keyboard range, mobile layout, reduced-motion/static reading, home regression,
asset loading and console errors. Rollback: remove new page/assets/source and
the single home navigation link, or redeploy the previous saved Site version.

Checks completed: production esbuild build; TypeScript noEmit on scroll entry;
existing home JS syntax; browser scroll forward (frame24→344) and reverse
(344→184); all seven chapter frame targets; keyboard Home then one-frame
advance24→25; ES/EN canvas translation; static reading toggle; home navigation
and existing services/demos/contact presence. No browser console errors.
Mobile tested at390×844 and667×375, no horizontal overflow or player/control
overlap after compact-layout correction. Automatic reduced-motion selection
is implemented via matchMedia; manual static branch tested in browser.

## Immersive revision

User requested a clearer challenge metaphor, viewport-wide composition with
synchronized header/background, and removal of the timeline. Replaced crossed
barriers with three isolated tools and incomplete connections. Mobile labels
use larger stacked text. Player occupies the viewport with a transparent
composition; a shared frame-based background colors the entire page and header.
The web version uses these full-page color transitions instead of local circle
wipes to avoid rectangular color boundaries. Full composition remains fitted
without cropping its text; compact landscape reserves header/control clearance.
Removed range and chapter list. Only current step, two arrows and percentage
remain. Foreground, muted labels and accents each maintain at least4.5:1
contrast, checked across all1080 frames. Static mode resets theme overrides.

Validation: production build and TypeScript pass; revised challenge and light
scene inspected in desktop browser; header and body colors identical at335,
750 and1035; range count0; desktop stage fills1265×720 content viewport;
390×844 and667×375 layouts inspected; no horizontal overflow; static reading
switch clears CSS theme overrides; no browser console errors.
