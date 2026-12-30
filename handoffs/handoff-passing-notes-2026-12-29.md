# Handoff: Passing Notes (Visual Themes)

> Read with `handoff-passing-notes-2026-12-26.md`, which still holds the gameplay rules and `DEFAULT_CONFIG`.

**Date:** `2026-12-29` | **Branch:** `feat/warm-library-theme` (from `main`)

## State
- Nothing on this branch is committed yet. `README.md`, `assets/`, `src/map-preview.png` and earlier edits to `docs/PRD.md` and `docs/decisions.md` were already uncommitted before the visual work.
- `npm run build` passed after the last code change.
- Themes: `Old Academy` (default), `Warm Library`, `Classic`. Chosen in Settings or on the pause screen.
- Zone labels removed; "EXAM HALL" removed from tag-in and exit pop-ups.
- `src/door.ts`: double door swings for tag-ins and exits, driven by `game.doorOpenTimer`.

## Theme code
- `src/themes/types.ts`: `Theme` (people and cones) with optional `Scenery` (floor, walls, shelves, desks).
- `src/themes/figureTheme.ts`: shared figure and cone drawing; `warmLibrary.ts` and `academy.ts` supply colours and outfits.
- `src/themes/academyScenery.ts`: Old Academy room.
- `src/themes/index.ts`: add a theme to `THEMES` and it appears in Settings.

## Not verified
- Walk cycle and door smoothness have not been judged on a real screen (the test browser pane ran only a few frames per second).

## Next ideas
- Theme the HUD, menus and map thumbnails; floors and furniture for Warm Library; door sounds; chit throw animation.

## Bug review
- Fixed: remote confiscation (`canReachFloorChit` in `src/ai.ts`), unsafe map import (`findMapDataProblem` in `src/mapData.ts`), `Esc` not resuming, hidden countdown in prototype mode.
- Fixed `2026-12-30`: the editor door now always sits in the top wall with teachers entering below it; a recalled exiting teacher path-finds back; the best score is current after **Change Map**.
