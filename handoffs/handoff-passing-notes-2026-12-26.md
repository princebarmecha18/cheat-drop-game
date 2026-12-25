# Handoff: Passing Notes (Browser-First Endless v1)

> **Instructions for the AI reading this:** You have no memory of this prior conversation; this document is your sole source of truth. Read it fully before replying. Treat "Locked Decisions & Constraints" as binding. Reuse file paths and symbol names verbatim. If the user's new message conflicts with this briefing, follow the user and briefly flag the change.

**Meta:** Date: `2026-12-26` | Version: `2` | Language: `TypeScript (Vite)` | Coverage: `complete`

## 1. Goal & Current State
The user (Prince) graduated **Passing Notes** from the single-file prototype (`prototypes/index-v0.1.2.html`, `prototypes/index-v0.1.3.html`) into a modular **Vite + TypeScript** browser-first build at `c:\Users\spamp\Desktop\projects\Passing-Notes` featuring **Endless v1**, an **In-Browser Map Editor**, and a **6-preset Map Library**.

Current state:
- **Build & Dev Server:** `npm run build` (`tsc --noEmit && vite build`) passes with `0` errors (`dist/` built cleanly). Dev server runs via `npm run dev` on `http://localhost:5173/`.
- **Core & Endless v1 Gameplay:**
  - `gameMode: "endless"` is the default (switchable to `"prototype"` in the `` ` `` debug panel).
  - Scoring: `directPassPoints: 150`, `throwPoints: 100`, with `localStorage` best score (`passing_notes_high_score_v1`).
  - **Alternating Friend Bench:** Moves the Friend's desk to a different valid Exam Hall desk after **every** completed delivery with a gold highlight pulse and `"FRIEND MOVED!"` cue.
  - **Score-Based Teacher Escalation:** `scoreTeacherStep: 400` unlocks permanent Exam Hall teachers as score rises, layered underneath temporary alertness tag-ins (`50%`, `75%`).
  - **Vision Cone Softening:** `coneEdgeMargin: 0.2` tiles applies range + side-edge forgiveness to player detection (`0` margin for floor chits & friend desk).
  - **Direct Pass Guard:** `directPassLocked` requires stepping outside `passRadius` and re-entering between direct passes.
  - **Wall Blocking:** `wallSegments` + `raycastSegments()` block thrown chits at walls (with a red `"WALL"` aim indicator), while shelves and desks can still be thrown over. `updateDirectPass()` also checks `hasLineOfSight(..., wallSegments)`.
- **In-Browser Map Editor (`Tab`):**
  - Place/drag/erase `Desk`, `Wall`, `Shelf`, `Station`, `Player Spawn`, `Tag-In Door`, and `Patrol Waypoint` (`C1`, `T1`, `T2`, `T3`).
  - **Map Switcher & Saved Maps Library:** Dropdown (`#editorMapSelect`) lists **6 Built-in Maps** (`Classroom 5x5`, `Dual Doors (Staggered)`, `Study Hall 4x4`, `Split Hall 4x5`, `Grand Exam Hall 6x5`, `Library Maze 3x5`) plus user-saved custom maps in `localStorage` (`passing_notes_saved_maps_v1`, `passing_notes_active_map_id_v1`), with `Save`, `Save As`, `Delete`, `Copy JSON`, `Import JSON`, `Reset Default`, and `Playtest (Tab)`.
- **Debug Panel (`` ` ``):** Includes `showPatrolPaths` toggle to visualize teacher patrol loops and live A* paths on the canvas.

## 2. Next Steps
1. **Playtest Endless v1 & new map presets:** Tune `DEFAULT_CONFIG` or patrol routes across the 6 built-in maps using `showPatrolPaths` and the `Tab` Map Editor.
2. **Initialize Git:** User plans to run `git init` once satisfied with the current browser-first build.
3. **Optional / On Hold:** `M5.3` (run-end telemetry export) and `Concept Art` remain on hold until user go-ahead.

## 3. Locked Decisions & Constraints
- **Stack:** Vite + TypeScript + HTML5 Canvas + Web Audio API (no external game engines).
- **Prototype Snapshots Preserved:** `prototypes/index-v0.1.2.html` and `prototypes/index-v0.1.3.html` are kept as historical snapshots.
- **Endless v1 Rules:** Friend's bench alternates after **every** delivery; Direct Pass scores higher than Throw; walls block throws/passes while shelves & desks do not; `directPassLocked` prevents multi-chit chain passes in one visit.
- **Parked Items:** Do not work on `M5.3` telemetry export or `Concept Art` until the user asks.

## 4. Active `DEFAULT_CONFIG` (`src/config.ts`)
```ts
gameMode: "endless",
playerSpeed: 4.0, writeTime: 2.0, maxChits: 3, throwMaxRange: 10, throwFlightTime: 0.6,
baseTeacherSpeed: 1.6, alertSpeedBoost: 25, teacherSpeedStep: 15,
coneAngle: 60, coneRange: 5, corridorConeRange: 4.5, coneEdgeMargin: 0.2,
investigateTime: 5.0, cooldownTime: 1.2, cooldownConeActive: true,
alertPerCrossing: 12, alertPerMiss: 8, alertOnConfiscation: 10,
alertDecayPerSecond: 0.5, decayDelay: 6.0, alertDropOnCleanDelivery: 10,
tagInThresholds: [50, 75], examTimer: 180, answersNeeded: 6,
directPassPoints: 150, throwPoints: 100, scoreTeacherStep: 400,
catchZoneRadius: 1.0, passRadius: 1.0, receiveExposureTime: 0.5,
thresholdToDeskDist: 7.0, playerRadius: 0.3, stationRadius: 1.0,
pickupRadius: 0.3, confiscateDistance: 0.65, teacherTurnRate: 8.5,
investigateSweepRad: 0.75, investigateSweepSpeed: 2.1, seed: 0, showPatrolPaths: false
```

## 5. Project File Map
- **Entry & UI:** `index.html`, `src/styles.css`, `src/main.ts`
- **Core & Config:** `src/types.ts`, `src/config.ts`, `src/audio.ts`, `src/geometry.ts`
- **Maps & Editor:** `src/mapData.ts` (6 built-in presets), `src/map.ts`, `src/mapEditor.ts`
- **Gameplay & Render:** `src/alertness.ts`, `src/ai.ts`, `src/delivery.ts`, `src/render.ts`, `src/debugPanel.ts`
- **Docs & Snapshots:** `PRD.md`, `decisions.md`, `milestones.md`, `backlog.md`, `prototypes/index-v0.1.2.html`, `prototypes/index-v0.1.3.html`
