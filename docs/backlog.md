# Backlog (Parked Ideas — Out of Prototype Build Chart)

Ideas here are **explicitly parked** so the prototype stays focused on testing the core *throw vs. direct pass* decision.

---

## 1. Implemented Post-Prototype Pivot: Endless Score Mode (Endless v1)
*(Planned `2026-12-21` & `2026-12-25` — Implemented in Vite + TypeScript build on `2026-12-26`)*
- [x] **Endless Loop:** Infinite survival/score loop (`gameMode: "endless"` default; `"prototype"` mode still available in `` ` `` debug panel).
- [x] **Score Weighting:** `Direct Pass` awards `150` pts vs. `100` pts for `Throw` (tunable in `CONFIG`) with `localStorage` high score.
- [x] **Alternating Friend Bench (After Every Delivery):** Moves the Friend's bench to a different valid Exam Hall desk after every completed delivery with a gold highlight pulse and `"FRIEND MOVED!"` cue.
- [x] **Score-Based Teacher Escalation:** Unlocks permanent Exam Hall teachers every `scoreTeacherStep` (`400` pts) alongside temporary alertness-based tag-ins.

---

## 2. Deferred / On-Hold Items
- **M5.3 Telemetry Export:** End-screen JSON/CSV/Clipboard export button *(on hold until user go-ahead)*.
- **Concept Art:** Sketches for the Notion `Concept Art` page *(still on hold; in-game visual work started `2026-12-29`, see `milestones.md` M9)*.

---

## 3. PRD Section 12 & Out-of-Scope Ideas

### Throw Depth
- Desks, dividers, or hanging lights as physical/visual obstacles to the throw arc
- Wind or drafts from open windows/vents nudging the arc
- Chit variants (heavy/short-range, fluttery/slow, weighted capsules)

### Direct Pass Cost
- Sprint mechanic with stamina bar or footstep noise
- Squeaky floorboards / loose tiles triggering brief teacher turn-arounds
- Creaking doors or swinging gates between Library and Exam Hall

### Library Threats
- Roaming librarian patrolling the stacks and catching the player while writing
- Noise events (dropped books, squeaky ladder) pulling teacher gaze toward the library

### Extra Characters & Obstacles
- **Snitches:** Seated students reporting nearby chits or close players
- **Sleepers:** Students resting on desks, blocking throw paths or creating choke points
- Roaming supply carts / cleaning staff dynamically blocking lanes and cones
- Consumable distraction stations, dead drops, and friend panic meter

### Teacher Variety
- **The Sweeper:** Slow movement, ultra-wide `90°` cone
- **The Pacer:** Fast movement on short, unpredictable back-and-forth routes
- **The Percher:** Stationary on a raised front platform, turning intermittently

### Content, Meta & Platforms
- [x] **Menu Page Polish:** Make the main menu / title page more attractive *(done `2026-12-31`)*
- Confirmation before `Exit to title` ends a run
- "Play on desktop" notice for phones, until touch controls exist
- Sharper canvas on high-resolution screens (`devicePixelRatio`)
- **Mobile Controls:** Virtual joystick, touch-and-drag sling throw, context-sensitive write button, responsive layout
- **Console / Gamepad Controls:** Xbox and PlayStation controller support (Gamepad API: movement stick, aim stick/trigger throw, write/slot/pause bindings)
- **Soundtrack & Upgraded SFX:** Background soundtrack, dynamic tension scaling with alertness, door creak/close sounds, and richer foley
- Further visual theme: *Futuristic Data Archive* (robotic overseers, holo-slates, laser grids). The theme system it needs exists (`src/themes/`)
- Paper chit throw, trail, landing and catch animation
- Narrative framing (varied exam types, flavor text, humorous report cards)
- Difficulty tiers (*Strict Proctor*, *Overcrowded Hall*, *Strict Timer*)
- Daily seed challenges & leaderboards
