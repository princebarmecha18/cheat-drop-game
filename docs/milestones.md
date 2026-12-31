# Milestones

> **Status Legend:** `[x]` Done | `[ ]` Pending | Timebox reflects current milestone status.

---

## M1: Movement, Grey-Box Map & Vision Cones
**Timebox Status:** `Completed` (`2026-12-20`)
- [x] `28×16` tile grid (`1232×704` px) with Library, Threshold, and Exam Hall zones
- [x] 8-directional normalized keyboard movement (`WASD` / Arrows) & wall/desk/shelf collision
- [x] Perimeter-based `passRadius` check around Friend's desk
- [x] Teacher patrol route + 2D raycast shadow-occluded vision cone
- [x] Instant `Caught` loss state & `R` / button restart (`< 2s`)

## M2: Core Loop (Write & Direct Pass)
**Timebox Status:** `Completed` (`2026-12-20`)
- [x] 3 color-coded subject stations (`Maths`, `Chemistry`, `History`)
- [x] Hold-to-write (`E` / `Space`, `writeTime = 3.0s`) with radial progress ring
- [x] 3-slot chit inventory (`1–3` / scroll wheel)
- [x] Friend subject request bubble + HUD mirror (no immediate repeats)
- [x] Silent `Direct Pass`, Exam Progress Bar, Exam Timer (`180s`), Win & Timeout screens

## M3: Slingshot Throw & Friend Catch Exposure
**Timebox Status:** `Completed` (`2026-12-20`)
- [x] LMB hold/release aim mode with dotted arc + landing marker clamped to `throwMaxRange`
- [x] RMB / `Esc` aim cancel without launching
- [x] Fixed `throwFlightTime` (`0.6s`) arc & `1.0` tile `catchZoneRadius`
- [x] `receiveExposureTime` (`0.5s`) catch window & Friend-caught detection
- [x] Pulsing floor pickups for missed, decoy, or wrong-subject chits (`landingSpot()` obstacle snap)

## M4: Teacher AI States, Confiscation & Alertness Escalation
**Timebox Status:** `Completed` (`2026-12-20`)
- [x] 5-state Teacher AI (`Patrol`, `Alerted`, `Investigate`, `Cooldown`, `Return`) + alert queuing
- [x] Mid-flight cone crossing detection (nearest teacher alerted to throw origin)
- [x] Floor chit spotting & confiscation (+`alertOnConfiscation`)
- [x] Alertness meter with `decayDelay`, `alertDecayPerSecond`, and clean-delivery relief
- [x] Tag-in/tag-out door escalation at `50%` and `75%` + exit-abort handling

## M5: Tunable Panel, Readability & Playtest Telemetry
**Timebox Status:** `In Progress` (`M5.1` & `M5.2` Done; `M5.3` On Hold)
- [x] **M5.1:** Live `` ` `` Debug Variables panel (`CONFIG`), Reset Defaults, `Copy Config` JSON, `P` pause, seeded RNG
- [x] **M5.2:** Readability cues (state badges, cooldown glasses, Web Audio SFX, end-screen stats) & `v0.1.2` HUD/aim fixes
- [ ] **M5.3:** Run-End Telemetry Export (JSON / CSV / Clipboard) — *On Hold per user instruction*

## M6: Map Rework (Design 4) & Corridor/Hall Teacher Setup
**Timebox Status:** `Completed` (`2026-12-21`)
- [x] Dual doorways (`y: 3.5–6.0`, `10.0–12.5`) separated by solid central booth (`y: 6.0–10.0`)
- [x] Middle library shelf sightline gap (`x = 7.2`, `y: 7.5–8.5`) + safe spawn (`x: 3.6, y: 8.0`)
- [x] Staggered Exam Hall desk islands (cover-hopping lane vs. exposed lane)
- [x] Asymmetric Friend desk (`y = 5.8`, `6.5–7.5` tiles from nearest threshold cover)
- [x] 2 default active teachers: Corridor (`C1`, `corridorConeRange: 4.5`) + Exam Hall (`T1`, `coneRange: 7`)
- [x] Alertness tag-ins (`T2`, `T3`) spawn into Exam Hall only; HUD updated to `TEACHERS: 2/4`

## M7: Vision Cone Softening, `v0.1.3` Blueprint & Prototype Sign-Off
**Timebox Status:** `Completed` (`2026-12-26` — archived in `prototypes/index-v0.1.3.html`)
- [x] Implement vision cone softening via tunable `coneEdgeMargin` (`0.2` tiles default)
- [x] Apply `v0.1.3` blueprint map rework, updated `DEFAULT_CONFIG`, and `directPassLocked` exit-to-rearm fix
- [x] Resolve 4 minor `v0.1.2` review items during TypeScript port (live paused `playerRadius`, symmetric `findNearestWalkableCell`, paused cooldown glasses bob, removed unused `STATIONS.radius`)

## M8: Browser-First Migration, Endless v1 & In-Browser Map Editor
**Timebox Status:** `Completed` (`2026-12-26`)
- [x] Migrate prototype to modular **Vite + TypeScript** (`src/` + `index.html`) with `npm run build` (`tsc --noEmit && vite build`)
- [x] Implement **Endless v1** (`gameMode: "endless"`, weighted `150`/`100` scoring, `localStorage` high score, alternating Friend bench after every delivery, `scoreTeacherStep` permanent teacher escalation)
- [x] Build **In-Browser Map Editor (`Tab`)** with `6` built-in map presets, `localStorage` Saved Maps dropdown, Save/Save As/Delete, and JSON Copy/Import
- [x] Block chit throws and direct passes through walls (`wallSegments` + `raycastSegments`, red `"WALL"` aim indicator) while keeping shelves/desks throwable over
- [x] Add `showPatrolPaths` toggle in `` ` `` debug panel and tune `DEFAULT_CONFIG` (`writeTime: 2.0`, `throwMaxRange: 10`, `throwFlightTime: 0.6`, `coneRange: 5`)

## M9: Visual Themes & Map Presentation
**Timebox Status:** `Completed` (`2026-12-29`)
- [x] Theme system with a Settings screen, pause-screen toggle and saved choice
- [x] `Warm Library`: people and lamplight vision cones
- [x] `Old Academy` (default): uniforms, prefect and staff, autumn cones, wooden floors, brick walls, desks, bookshelves
- [x] Remove map zone labels; animated double door for teachers entering and leaving
- [x] Floors and furniture for `Warm Library`
- [x] Themed HUD, menus and map thumbnails
- [x] Playtest readability and door timing on a real screen

## M10: Menu Polish, Mobile & Console Controls, Soundtrack & SFX
**Timebox Status:** `In Progress` (Menu/UI Polish Done `2026-12-31`; Controls & Audio Upgrades Pending)
- [x] Make the main menu / title page more attractive (gradient wash & translucent UI, left-aligned Title screen, tabbed Options pane with Controls/Audio/Theme & SFX volume slider, 3-frame landscape Map Select carousel with minimap previews, streamlined HUD with centered inventory slots, Pause audio slider & hovering Controls card)
- [x] Second polish pass: logo-free art behind sub-screens, blue-and-gold menu palette, How to Play cards, grouped Pause card, theme previews, GitHub & LinkedIn links in Credits
- [x] `Caveat` handwriting font for all text, named teachers, end-screen `Return` button
- [x] Page description and social preview image
- [x] Performance: WebP menu backgrounds; no canvas redraw behind the title menu or while paused / on the end screen
- [ ] Add mobile touch controls (virtual joystick, touch-and-drag sling throw, context-sensitive write button)
- [ ] Add console / gamepad controls (Xbox & PlayStation via Gamepad API)
- [ ] Compose/integrate soundtrack and upgrade SFX (including door sounds & dynamic tension)
