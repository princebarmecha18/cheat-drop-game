# Handoff: Passing Notes Stealth Prototype

> **Instructions for the AI reading this:** You have no memory of this prior conversation; this document is your sole source of truth. Read it fully before replying. Treat "Locked Decisions & Constraints" as binding and do not suggest anything under "Do Not Suggest Again." Reuse inline artifacts verbatim. Anything marked *(unverified)* is an assumption, not a fact. If the user's new message conflicts with this briefing, follow the user and briefly flag the change. Do not echo this document back. If the user's message arrives with a task, execute it immediately; if it arrives alone, reply in at most 3 sentences stating the goal, current state, and proposed next step.

**Meta:** Date: `2026-12-21` | Version: `1` | Language: `English` | Coverage: `complete`

## 1. Goal & Current State
The user (Prince) is building and playtesting **Passing Notes**, a 2D top-down stealth action-puzzle browser prototype based on `Passing Notes: Prototype PRD (v0.1.1)`, designed to test one core question: *is choosing between throwing a chit and walking over for a direct pass a fun, readable decision?*

Current state:
- **Playable build (`v0.1.2` + fixes)** is at `C:\Users\spamp\Desktop\projects\Passing-Notes\index.html`.
- **Completed milestones (Milestones 1–4 and M5.1–M5.2):** 3-zone grey-box map (`Library`, `Threshold`, `Exam Hall`), 8-directional movement, 3 subject stations (`Maths`, `Chemistry`, `History`), hold-to-write (`3.0` s default), 3-slot inventory, perimeter `Direct Pass`, slingshot throw arc + `receiveExposureTime` (`0.5` s) catch window, pulsing floor chits + confiscation, 5-state Teacher AI (`Patrol`, `Alerted`, `Investigate`, `Cooldown`, `Return`) with alert queuing, Alertness meter with decay + clean-delivery relief + Teacher 2/3 door tag-ins at `50%`/`75%`, live `` ` `` debug panel, `P` pause, seeded RNG, `Copy Config` JSON, and end-screen stats.
- **Confirmed `v0.1.2` bug fixes & HUD overlap fixes:** Floor-chit retargeting guard, second matching throw dropping to floor, direct-pass guard during catch window, `landingSpot()` obstacle snapping, button `.blur()` on clicks, border-adjusted mouse aiming, clamped cone angle, and 3 HUD/label overlap fixes verified in a live browser on `http://localhost:8000`.
- **Teacher cone status:** Softened cone implementation (`coneEdgeMargin`, `spotGraceTime`) was rolled back at the user's request; `index.html` currently uses strict instant-catch center-point detection (`isPointInVisionCone`).
- **Notion tracking:** Project hub `Passing Notes - Prototype Phase` (under `Projects`) has `PRD Documentation`, `Features`, `Bug Fixes`, empty `Concept Art`, and an inline `Prototype Roadmap` Kanban board (`Next Up`, `In Progress`, `Done`).

## 2. Next Steps
1. **Immediate next step:** Decide how to soften the teacher's vision cone (edge forgiveness vs. grace timer vs. both) and which map rework changes to implement in `C:\Users\spamp\Desktop\projects\Passing-Notes\index.html`.
3. **Resumable on user go-ahead (currently on hold):** Implement `M5.3: Run-End Telemetry Export (JSON / CSV / Clipboard)` and populate `Concept Art`.
4. **Playtesting & cleanup:** Run 3+ back-to-back test matches against PRD Section 10 targets and resolve the 4 minor open `v0.1.2` items logged in Notion `Bug Fixes`.

## 3. Locked Decisions & Constraints
- **Decisions:**
  - Single self-contained HTML5 + JavaScript file (`C:\Users\spamp\Desktop\projects\Passing-Notes\index.html`) using plain 2D grey-box shapes and Web Audio API synthesized SFX (no engines, no external assets, no external libraries).
  - Notes prep time (`writeTime`) changed from `5.0` s to `3.0` s in both `DEFAULT_CONFIG` and Notion (`PRD Documentation`, `Milestone 2` card).
  - Teacher vision cone softening is wanted by the user (1-pixel touch feels too strict), though the `coneEdgeMargin` + `spotGraceTime` implementation was rolled back.
  - Floor-chit retargeting uses `busyWithChit` + `queuedAlert` guards (allows throw-origin → visible floor chit lures, prevents per-frame switching between chits).
  - Second matching throw during `receiveExposureTime` drops as a floor chit (`+alertPerMiss`); `updateDirectPass()` skips when `receiveTimer > 0`.
  - Floor chits landing inside walls, shelves, or desks snap to the nearest walkable cell (`landingSpot()`), while catch-zone checks use raw landing coordinates.
  - Hold `M5.3` (run-end telemetry export) and `Concept Art` for now per explicit user instruction.
  - Notion documentation is split across `Passing Notes - Prototype Phase` subpages (`PRD Documentation`, `Features`, `Bug Fixes`, `Concept Art`) plus an inline `Prototype Roadmap` Kanban board grouped by `Status` (`Next Up`, `In Progress`, `Done`).
- **Constraints:**
  - Desktop controls only: `WASD`/Arrows move, hold `E`/`Space` write, `1–3`/scroll wheel select slot, LMB hold/release aim & throw, RMB/`Esc` cancel throw, `P` pause, `M` mute, `` ` `` toggle debug panel, `R` restart on end screen.
  - Every tunable variable must stay in `CONFIG` and the live `` ` `` debug panel (instant apply without reload).
  - Do not implement PRD Section 12 ("Future Improvements") or Section 3 ("Out of Scope") features during the prototype phase.
  - Browser automation disallows `file://` URLs (`ERR_DISALLOWED_URL`); local testing via browser agent requires `http://localhost:<port>`.
  - Any workspace still pointed at `c:\Users\spamp\Downloads\Passing-Notes` cannot run terminal commands (`no such directory`); the live project lives in `C:\Users\spamp\Desktop\projects\Passing-Notes`.
- **Collaboration style:**
  - User actively edits and tests the HTML build directly (wrote `v0.1.2` fixes and changelog), prefers simple plain-English explanations without heavy jargon, prefers Kanban boards over dense text blocks in Notion, and reviews ideas before committing map/feature changes.

## 4. Do Not Suggest Again
- Do not work on `M5.3` (end-screen telemetry export) or `Concept Art` until the user lifts the hold.
- Do not suggest or build PRD Section 12 / Out-of-Scope features for the prototype (Futuristic Archive theme, Snitches, Sleepers, friend panic meter, dead drops, supply carts, consumable distraction stations, sprint/footstep noise, roaming librarian, Sweeper/Pacer/Percher teacher variants, difficulty tiers, multiple levels, or mobile controls).
- Do not attempt to load `file:///...` in the built-in browser (`ERR_DISALLOWED_URL`) or run shell commands expecting `c:\Users\spamp\Downloads\Passing-Notes` to exist.
- Do not treat `Direct Passes: 0` after a thrown `CLEAN CATCH!` as a bug (`Direct Passes` counts perimeter handoffs only; caught throws count under `Throws`).

## 5. Artifacts, Files & Domain Details

### Technical & Code Context
- **Primary source file:** `C:\Users\spamp\Desktop\projects\Passing-Notes\index.html` (~2,831 lines, active prototype build).
  - Single-file HTML5 2D game (`#gameCanvas`, `1232×704` logical pixels = `28×16` tiles at `44` px/tile) organized into 10 commented sections: `1. CONFIG`, `2. AUDIO & STATS`, `3. INPUT`, `4. MAP & GEOMETRY`, `5. ALERTNESS`, `6. TEACHER AI`, `7. DELIVERY & STATIONS`, `8. RENDERING`, `9. UI & DEBUG PANEL`, `10. GAME LOOP & INIT`.
- **Current environment errors / state:**
  - Last browser check at `http://localhost:8000/index.html` returned `net::ERR_CONNECTION_REFUSED` (no server listening on port 8000).
  - Prior browser checks (matching the current rolled-back code in `index.html`) passed with 0 JS console errors and verified `writeTime = 3`, `P` pause, `` ` `` debug panel, writing, aiming/cancelling, throws, floor confiscation, `Caught by Teacher!`, `TIME'S UP!`, and fixed HUD/label overlaps.

```js
// Active DEFAULT_CONFIG in index.html (lines 282-330)
const DEFAULT_CONFIG = {
  playerSpeed: 4.0, writeTime: 3.0, maxChits: 3, throwMaxRange: 8, throwFlightTime: 0.6,
  baseTeacherSpeed: 2.0, alertSpeedBoost: 25, teacherSpeedStep: 15,
  coneAngle: 60, coneRange: 7, investigateTime: 5.0, cooldownTime: 2.0, cooldownConeActive: false,
  alertPerCrossing: 12, alertPerMiss: 8, alertOnConfiscation: 10,
  alertDecayPerSecond: 0.5, decayDelay: 6.0, alertDropOnCleanDelivery: 10,
  tagInThresholds: [50, 75], examTimer: 180, answersNeeded: 6,
  catchZoneRadius: 1.0, passRadius: 1.0, receiveExposureTime: 0.5,
  thresholdToDeskDist: 7.0, playerRadius: 0.34, stationRadius: 1.25,
  pickupRadius: 0.72, confiscateDistance: 0.65, teacherTurnRate: 8.5,
  investigateSweepRad: 0.75, investigateSweepSpeed: 2.1, seed: 0
};
```

### Strategy & Notion Workspace Details
- **Notion structure (`Projects / Passing Notes - Prototype Phase`):**
  - Root page: `https://app.notion.com/p/4353d8741b5f8137bc13c6e04348d68d`
  - `PRD Documentation`: `https://app.notion.com/p/4353d8741b5f80eda3b7e3508c26eae0`
  - `Features`: `https://app.notion.com/p/4353d8741b5f8060b96ffc2d8940b6a0`
  - `Bug Fixes`: `https://app.notion.com/p/4353d8741b5f805f9c7bc9d3daa04428`
  - `Concept Art` (empty placeholder): `https://app.notion.com/p/4353d8741b5f80b1b7a2e0d7d23c5a47`
  - Inline Kanban database `Prototype Roadmap`: `https://app.notion.com/p/4353d8741b5f81bfb9abe2648a9809cc` (data source `collection://4353d874-1b5f-815a-a1ad-000bc57f0f9d`, view `view://4353d874-1b5f-8110-9c84-000c4511b760`).
  - Notion `Memories` entry (`Work`): `https://app.notion.com/p/4353d8741b5f81d08a3acd57e0a8981e` (data source `collection://41b3d874-1b5f-81fd-9cee-000b879334ee`).
- **PRD Section 10 playtest evaluation targets:** `>= 70%` of players use both throw and direct pass in a single run; `40%–70%` runs lost to caught (vs. timeout); `>= 50%` reach 50% alertness tag-in; `>= 25%` recover below 50% after tag-in; `>= 80%` explain alertness unprompted; median run length `2–4` minutes.
- **External file not included here:** `Passing Notes_ Prototype PRD (v0.1.1).docx` (originally in the deleted/moved `Downloads\Passing-Notes` folder; full spec text is preserved in Notion `PRD Documentation` and `Features`).

## 6. Open Questions & Gaps
- **Map rework (awaiting user decision):** Four unaccepted AI suggestions on how to rework the `28×16` map:
  1. Split threshold into two smaller doorways (`y: 3.5–6.0` and `y: 10.0–12.5`) with a solid middle booth (`y: 6.0–10.0`).
  2. Staggered Exam Hall desk islands creating a tighter cover-hopping stealth lane vs. a faster exposed lane for direct passes.
  3. Asymmetric Friend desk placement (`y = 5.8` or `10.2`, keeping `6.5–7.5` tiles from nearest threshold cover).
  4. Small sightline gap in the middle library shelf (`x = 7.2`) so passing teachers briefly sweep the central library hallway while leaving stations safe behind outer shelves.
- **Open minor `v0.1.2` review items (not yet approved for patching):**
  - `playerRadius` edits don't update `game.player.radius` visually while paused (`P`).
  - `findNearestWalkableCell` in `landingSpot()` biases toward top-left `(-r, -r)` when chits land dead-center on a desk/shelf.
  - Cooldown glasses bob uses `performance.now()` so it still animates while paused.
  - Unused `radius: 1.25` property remains on `STATIONS` objects.
- **Unverified / out-of-sync items:**
  - Softened teacher cone approach (`coneEdgeMargin` + `spotGraceTime`) was rolled back and remains open for a new design.
  - Notion `Memories` entry (`4353d874-1b5f-81d0-8a3a-cd57e0a8981e`) predates the `Bug Fixes` subpage, `Prototype Roadmap` Kanban board, and the move to `Projects / Passing Notes - Prototype Phase`.
