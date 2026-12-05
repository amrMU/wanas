# Wanas — UI only

Static, Arabic RTL desktop-first HTML template. No application logic, network requests, audio sources, calculations, routing framework, or persistence.

## Open

Extract the ZIP and open `index.html` in your browser. Every HTML file is a complete page with UTF-8 metadata and relative links. No npm, server or build step is required for this design. All page examples are static; page navigation reloads the document.

## Files

- `index.html`: dashboard
- `prayers.html`: prayer timetable, adhan and iqama
- `radio.html`: sample radio directory
- `quran.html`: text-based Al-Fatiha sample, word and ayah highlight examples
- `wird.html`: daily reading goal and progress
- `settings.html`: settings form design
- `assets/css/app.css`: imports the readable CSS files in order
- `assets/css/tokens.css`: design variables and themes
- `assets/css/layout.css`: application shell, sidebar, topbar and player
- `assets/css/components.css`: reusable elements and form styling
- `assets/css/screens.css`: screen-specific designs
- `assets/css/responsive.css`: window size adaptations
- `assets/js/ui.js`: optional jQuery theme toggle and visual filter selection only
- `assets/plugins/`: local vendor files

Bootstrap 5.3.6 standard CSS is bundled; `dir="rtl"` and custom logical properties/RTL adjustments implement the Arabic direction. The official separately compiled Bootstrap RTL CSS was not available in the execution environment. Bootstrap Icons and jQuery are bundled locally. No custom font files are distributed. Vendor assets may be minified; application files are readable and separated. No Bootstrap JavaScript is required for these screens.

## Integration

`data-action` marks future action handlers, `data-bind` marks fields for data, and `data-prayer` / `data-station-id` mark sample entities. Quran spans use `data-ayah-id` and `data-word-id` (surah:ayah:word). Toggle `is-current` on the ayah and `is-active` on a word for future highlighting. The sample uses only Al-Fatiha from the previous project's local sample; validate a complete authoritative corpus separately before production.

The player is visual markup, not an audio engine. A shared React/Inertia persistent layout can later preserve the player during navigation. All times, countdowns, dates, progress, radio names and states are mock data. Buttons marked `data-action` intentionally have no handlers. Radio filter selection is visual only. Theme selection is not persisted.

## Verification

All six pages were rendered with their bundled CSS and JS in Chromium at 1120×740, 800×600, 1600×900 and 390×844. Browser policy prevented direct file:// navigation in the test environment, so the render test used the same HTML and assets loaded into the document for testing. Relative file references were checked on disk. Safari itself was not tested.
