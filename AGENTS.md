# AGENTS.md

## Project map
- This is a Vite + Vue 3 app for Dead by Daylight skill-check training. There is no UI framework: styles are plain CSS with tokens in `src/styles/main.css`.
- `src/app.js` creates the app, `src/main.js` mounts it in the browser, `src/entry-server.js` renders it for the prerender step.
- `src/App.vue` is the global shell: header with all links on one row (a menu below 1140 px), film grain, footer, toasts. It loads the save and starts the input listeners.

## Routing and pages
- Routes are generated from `src/pages/*.vue` via `unplugin-vue-router` in `src/router/index.js`. The app uses web history with a trailing slash; old `/#/` links are redirected in `src/main.js`.
- Training pages (`index`, `healing`, `ds`, `gliph` (intentional spelling), `wiggle`, `endless`) only pass a mode id to `ModePage.vue`.
- Titles, descriptions, copy and FAQ of every page live in `src/content/site.js`. A new page needs an entry there, or it is not prerendered.
- `npm run build` runs `scripts/build.mjs` and `scripts/prerender.mjs`: one HTML file per page, sitemap and robots.

## State and persistence
- `src/plugins/store/gameState.js` exports a singleton around a Vue `reactive` object.
- Read state with `GameState.getState()` and persist after mutations with `GameState.saveState()`.
- State is stored in `localStorage` under `gameState`; `updateObjProps()` merges older saves into the defaults. It is read after mount, never at import time, so the first render matches the prerendered HTML.
- `src/plugins/store/static.js` contains the perk/effect/modifier catalog.
- `sessionManager.js` stores one session per Start/Stop under `gameHistory` (compressed), with the timing of each press. `statsCompute.js` holds the pure calculations.

## Input flow
- Keyboard, mouse, touch, wheel (`src/plugins/input.js`) and controller (`src/plugins/controller.js`) all funnel into the custom `skillchedkClick` event, which carries the original event time. Start, stop and pause use `trainerCommand`.
- Keep the `skillchedkClick` typo and `gliph` naming unless doing a coordinated migration across routes, stats, and UI.

## Game logic
- `src/plugins/game/engine.js` holds every rule: zones, perks, judging, rounds, score. No DOM and no timers, so change it together with `tests/engine.test.js`.
- `src/plugins/drawer/skillcheck.js` only draws the dial and its effects. `GAME_SIZE` matches the size in the game, and `PREVIEWS` holds the resting dial of each mode.
- `src/composables/useTrainer.js` connects engine, drawing, sound, inputs and history.
- Sounds go through `src/plugins/drawer/assets.js`, which loads `public/assets/game/*` (Ogg with an MP3 fallback).

## Conventions to preserve
- Use `<script setup>` and 2-space indentation, matching the existing Vue files.
- The look is a worn horror tape: soot, dirty bone, dried blood, grain and fog. Bright red (`--miss`) is only for the needle and misses; `--blood` is for the main button and the current page. Yellow is for greats, blue for goods. Chart fills use `--c-great`, `--c-good`, `--c-fail`.
- Every animation needs to respect `settings.calmEffects` and `prefers-reduced-motion`.
- Generated files such as `auto-imports.d.ts`, `typed-router.d.ts`, and `components.d.ts` should be treated as read-only.

## Developer workflow
- Scripts in `package.json`: `npm install`, `npm run dev`, `npm test`, `npm run build`, `npm run lint`. Vite serves on port `3000`.
