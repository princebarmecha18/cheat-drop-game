# Cheat Drop: Prototype PRD

**Version:** 1.0.0-endless-v1 (Browser-First Vite + TypeScript) — *archived prototypes in `prototypes/`*  
**Genre:** 2D top-down stealth action-puzzle  
**Platform Target:** Desktop (keyboard and mouse)  
**Status:** Active Browser-First Build ([index.html](file:///C:/Users/spamp/Desktop/projects/Passing-Notes/index.html) + `src/`; prototypes preserved in `prototypes/index-v0.1.2.html` & `prototypes/index-v0.1.3.html`)

> **Active Build Deltas (Browser-First Endless v1):**
> - **Futuristic Setting (AI / Robot Proctors):** Set in a futuristic academy where human students pass notes to outsmart **optical-only robot / AI teachers**. Proctors have **no acoustic/hearing sensors**—they cannot hear footsteps behind them and detect threats solely via their visual scanner cones.
> - **Visual Themes (`2026-12-29`):** Three switchable themes (`src/themes/`): **Old Academy** (default), **Warm Library**, and **Classic**, chosen under **Options** on the title screen or with the **Theme** button on the pause screen, and remembered in `localStorage` (`passing_notes_theme_v1`). Themes only draw; hitboxes, cones and rules are identical. Old Academy and Warm Library currently show **human** students and staff, while the robot-proctor setting above remains the written lore (its visual theme is not built).
> - **Map Presentation (`2026-12-29`):** Zone labels removed from the map. The tag-in door is a pair of wooden doors that swing open and shut as teachers enter or leave (all themes).
> - **Menus, Names & Font (`2026-12-31`):** Title menus use a fixed blue-and-gold look; all text uses the `Caveat` handwriting font; teachers are shown as **Ms. Dsouza** (`C1`), **Mr. Rao** (`T1`), **Mrs. Iyer** (`T2`) and **Mr. Khan** (`T3`).
> - **Modular Vite + TypeScript Port:** Split into `src/` modules (`config`, `mapData`, `map`, `geometry`, `alertness`, `ai`, `delivery`, `render`, `door`, `themes/`, `debugPanel`, `mapEditor`, `audio`, `main`).
> - **Endless v1 Default (`gameMode: "endless"`):** Infinite score loop (`directPassPoints: 150`, `throwPoints: 100`), `localStorage` high score, **alternating Friend bench after every delivery**, and **score-based permanent teacher escalation** (`scoreTeacherStep: 400`). Classic `"prototype"` mode remains selectable in the `` ` `` debug panel.
> - **Tuned Defaults (`src/config.ts`):** `writeTime: 2.0 s`, `throwMaxRange: 10`, `throwFlightTime: 0.6 s`, `baseTeacherSpeed: 1.6 tiles/s`, `coneRange: 5`, `corridorConeRange: 4.5`, `coneEdgeMargin: 0.2`, `cooldownTime: 1.2 s`, `cooldownConeActive: true`, `playerRadius: 0.3`, `stationRadius: 1.0`, `pickupRadius: 0.3`.
> - **Wall Blocking:** Walls (`BASE_WALLS`) block thrown chits (clamped `0.18` tiles before impact with a red `"WALL"` aim indicator) and block direct passes; shelves and desks remain throwable over.
> - **In-Browser Map Editor (`Tab`):** Built-in grid editor with `6` built-in map presets (`Classroom 5x5` default, `Dual Doors (Staggered)`, `Study Hall 4x4`, `Split Hall 4x5`, `Grand Exam Hall 6x5`, `Library Maze 3x5`), `localStorage` Saved Maps dropdown, and JSON Copy/Import.
> - **Direct Pass (`D-7`):** Edge-triggered `directPassLocked` requires stepping outside `passRadius` and re-entering between deliveries.

---

## 1. Overview

### 1.1 Concept
Set in a futuristic academy, you play the **"Wingman"** helping a friend cheat in an exam proctored by **AI / robot teachers**. Your friend shows an icon for the subject they need help with (Maths, Chemistry, or History). You sneak to the matching section of the library/archive, hold to prepare the note, return to the exam hall, and deliver the chit to your friend—either by **throwing** it or by **walking up and passing it directly**. You can carry up to 3 chits at once, allowing you to use spare chits as distractions to lure robot proctors away. Because the robot proctors are **optical-only** (no hearing/acoustic sensors), they cannot hear footsteps behind them—they only detect what enters their active **scanner vision cones**. If a proctor sees you—or sees your friend catching a thrown chit—you are caught instantly. If a thrown chit crosses a proctor's cone or lands in sight on the floor, the proctor investigates and confiscates it.

### 1.2 Purpose of This Prototype
The prototype exists to answer one question: **is the choice between throwing the chit and walking it over a fun, readable decision?** Everything in scope supports testing that choice. Everything else is deferred to `backlog.md` (Section 12).

### 1.3 Win and Lose Conditions
- **Win:** Fill the friend's Exam Progress Bar from `0%` to `100%` before the exam timer reaches `00:00`.
- **Lose (Caught):**
  - The player stands inside any teacher's active vision cone with unoccluded line of sight.
  - The friend's desk sits inside any teacher's active, unoccluded vision cone when a thrown chit lands or during the friend's brief receive window.
- **Lose (Timeout):** The exam timer reaches `00:00` before the progress bar is full.

---

## 2. Goals and Non-Goals

### 2.1 Goals
- Deliver a playable, one-map build with the full core loop: request, write, deliver, repeat.
- Make throw vs. direct pass a real risk trade-off: direct pass risks the player crossing the hall, throw risks the chit and exposes the friend on catch.
- Make the alertness system the single escalation and consequence mechanic.
- Expose every number that affects feel as a tunable variable, so playtesting needs no code edits.

### 2.2 Non-Goals (for this prototype)
- Final art, animation, audio, or a second visual theme
- Additional enemy types, hazards, or dedicated distraction stations
- Multiple maps, progression, or meta systems
- Monetization, analytics, or online features

---

## 3. Prototype Scope Summary

| In Scope | Out of Scope (see `backlog.md`) |
| --- | --- |
| One map, grey-box art | Second theme (Futuristic Archive) |
| Corridor + Exam Hall teachers, tag-ins via alertness | Snitches, Sleepers |
| Player movement, hold-to-write, 3-chit inventory | Friend panic meter |
| Friend icon requests and catch exposure window | Dead drops, supply carts |
| Throw (including decoy chits), floor pickup, direct pass | Consumable distraction stations |
| Alertness meter with tag-ins at `50%` and `75%` | Archive threats (roaming librarian, noise) |
| Win bar, timer, caught state | Difficulty tiers, multiple levels |
| Tunable variables panel | Mobile controls |

---

## 4. Core Gameplay Loop

1. **Signal:** The friend displays a subject icon above their desk.
2. **Travel:** The player moves to the matching station in the library section, avoiding any teacher's cone.
3. **Write:** The player stands at the station and holds the write key (`E` or `Space`) for `writeTime` (`2.0 s` active / `5.0 s` original PRD). Releasing or moving cancels progress.
4. **Return:** The player carries the chit (up to `3` chits total) back toward the exam hall.
5. **Deliver:** The player chooses one of two methods:
   - **Throw:** From the threshold or cover, select a chit slot, aim, and release. The friend catches it automatically if it lands in their catch zone, but is briefly exposed to teacher vision cones while catching. Spare chits can also be thrown intentionally to distract teachers.
   - **Direct pass:** Walk to the friend's desk and hand over the matching chit automatically. The player is exposed to teacher cones on the way.
6. **Reward:** The progress bar increases, the friend shows a new icon, and the loop repeats.

---

## 5. Functional Requirements

### 5.1 Player
| ID | Requirement |
| --- | --- |
| P-1 | The player moves with keyboard input (8 directions, diagonals normalized) at a constant, tunable speed. |
| P-2 | The player can carry up to `maxChits` (default: `3`) at a time, including duplicates or mixed subjects. Writing is blocked only when all slots are full. |
| P-3 | The player collides with walls, shelves, desks, and the friend. The entire Exam Hall floor is walkable outside of solid colliders. |
| P-4 | If any teacher's active vision cone overlaps the player with unoccluded line of sight, the run ends immediately (caught state). |
| P-5 | The player can freely walk across the exam hall floor to pass directly, or throw from the middle threshold area (see Section 8). |

### 5.2 Friend and Requests
| ID | Requirement |
| --- | --- |
| F-1 | The friend sits at a fixed desk and displays one subject icon at a time. |
| F-2 | Subject icons map one-to-one to color-coded stations (prototype set: 3 subjects — Maths, Chemistry, History). |
| F-3 | The next subject is chosen randomly, with no immediate repeats. |
| F-4 | Delivering the matching chit increases the progress bar by `100 / answersNeeded` percent. |
| F-5 | A chit that does not match the current request is not accepted. On a direct pass attempt, it remains in inventory; on a throw, it lands on the floor and is treated as a dropped chit (see D-5). |
| F-6 | The friend always catches a thrown matching chit that lands inside their catch zone (100% catch rate), entering a brief receive window (see D-4b). |

### 5.3 Stations and Writing
| ID | Requirement |
| --- | --- |
| S-1 | Each subject has one station in the library section, colored and iconed to match the friend's request. |
| S-2 | The player holds the write key (`E` or `Space`) within a station's interaction radius to fill a radial progress meter over `writeTime`. |
| S-3 | Releasing the button or moving away resets the meter to zero. |
| S-4 | On completion, a chit for that subject is added to the player's inventory (up to `maxChits`). |
| S-5 | Writing makes no noise in the prototype. The write is made dangerous by distance and teacher cones only. |

### 5.4 Delivery

#### Throw
| ID | Requirement |
| --- | --- |
| D-1 | When carrying at least one chit, the player selects the active slot (`1`, `2`, `3`, or scroll wheel) and holds the left mouse button to enter aim mode, showing a dotted trajectory line from the player toward the cursor. |
| D-2 | Releasing launches the active chit along the displayed vector. Pressing the right mouse button or `Esc` while aiming cancels the throw with no launch. |
| D-3 | The chit travels along a fixed arc to a landing point. Maximum range (`throwMaxRange`) and flight time (`throwFlightTime`) are tunable. Walls (`BASE_WALLS`) block throws and clamp the landing point on the thrower's side; shelves and desks can be thrown over. |
| D-4 | If a matching chit lands inside the friend's catch zone, the delivery succeeds after `receiveExposureTime`. |
| D-4b | When a thrown chit lands inside the catch zone, the friend enters a `receiveExposureTime` (default `0.5 s`) catch-and-hide window. If any teacher's active, unoccluded vision cone covers the friend's desk during this window, the teacher spots the handoff and triggers an immediate Caught loss. |
| D-5 | If the landing point is outside the catch zone (a miss or decoy throw), or if a non-matching chit is thrown, the chit lands on the floor as a visible pickup and adds `alertPerMiss` to Alertness. The player can walk over the dropped chit to pick it back up (if `inventory < maxChits`). If a dropped chit enters any teacher's active, unoccluded vision cone, that teacher transitions to Alerted, walks directly to the chit's floor position, confiscates/destroys it, and adds `alertOnConfiscation` to Alertness. |
| D-6 | If the chit's path passes through any teacher's vision cone while in flight, that teacher is alerted (see Section 5.5). Occlusion by desks is not considered in the prototype. |

#### Direct Pass
| ID | Requirement |
| --- | --- |
| D-7 | When the player carries a matching chit anywhere in their 3-slot inventory and enters the friend's `passRadius`—measured outward from the outer perimeter of the friend's desk collider so desk collision never blocks handoff—with clear line of sight past walls (`wallSegments`), the matching chit is delivered automatically, instantly, and silently. After a direct pass succeeds, `directPassLocked` prevents another direct pass until the player exits and re-enters `passRadius`. |
| D-8 | Direct pass produces no alertness. The cost is that the player must cross the exam floor, where teacher cones can catch them. |

### 5.5 Teacher AI

#### State Machine
| State | Behavior | Exit Condition |
| --- | --- | --- |
| **Patrol** | Walks a looping route at base speed. Cone is active. | A chit crosses the cone, a dropped chit is spotted on the floor, or the player/friend catch is seen. |
| **Alerted (move)** | Moves directly to the investigation point (or spotted floor chit) at `baseTeacherSpeed + alertSpeedBoost`. Cone stays active. | Reaches the investigation point or confiscates the chit. |
| **Investigate** | Stands at the point and scans surroundings for `investigateTime` (`5.0 s`). Cone stays active. | Timer ends. |
| **Cooldown** | Pauses for `cooldownTime` (`2.0 s`). Cone is dimmed and non-lethal when `cooldownConeActive` is `false`. | Timer ends. |
| **Return** | Walks back to the nearest point on the patrol route at base speed, then resumes Patrol. | Reaches the route. |
| **Caught** | Entered when the player is seen or the friend is spotted catching a thrown chit. Triggers the lose state. | Terminal. |

#### Additional Rules
| ID | Requirement |
| --- | --- |
| T-1 | The vision cone is defined by a tunable angle and range. Walls, shelves, and the friend's desk block it with a 2D occlusion shape (shadow polygon). *(Update: Corridor teacher `C1` uses `corridorConeRange`.)* |
| T-2 | For mid-flight cone crossings, the investigation point is the player's position at the time of the throw. For dropped chits spotted on the floor, the investigation point is the chit's floor position, where the teacher confiscates it upon arrival. |
| T-3 | If a teacher is in Investigate or Cooldown and is alerted again, the new alert is queued and replaces the current one only after Cooldown ends. |
| T-4 | If a single chit crosses multiple teachers' cones, only the nearest teacher is alerted. Others keep patrolling. |
| T-5 | Teachers on duty each have their own patrol route and a staggered starting position to avoid bunching. |
| T-6 | A teacher never leaves the exam hall in the prototype, except when exiting on alertness drop (see A-7). Teachers react only to floor chits they can walk to: hall teachers in the hall, the corridor teacher within 1.5 tiles of their patrol line. |

### 5.6 Alertness System
| ID | Requirement |
| --- | --- |
| A-1 | Alertness increases by `alertPerCrossing` each time a thrown chit crosses a teacher's cone. |
| A-2 | Alertness increases by `alertPerMiss` when a throw lands outside the catch zone, and by `alertOnConfiscation` when a teacher reaches and confiscates a dropped chit on the floor. |
| A-3 | At `50%`, an extra Exam Hall teacher tags in from the door and begins patrolling. |
| A-4 | At `75%`, a second extra Exam Hall teacher tags in the same way. |
| A-5 | Alertness decays slowly at `alertDecayPerSecond` while the player has not triggered an alert in the last `decayDelay` seconds. |
| A-6 | A clean delivery (a successful throw that crossed no cone, or a direct pass) subtracts `alertDropOnCleanDelivery`. |
| A-7 | When alertness falls back below a threshold, the extra teacher finishes their current route loop and exits through the door. If alertness re-crosses that threshold while an exiting teacher is still inside the hall, the teacher aborts exiting and immediately resumes patrol rather than spawning a duplicate. |
| A-8 | All teachers use the same cone angle. Each added Exam Hall teacher's base speed is higher than the previous one's by `teacherSpeedStep`. |

### 5.7 Win, Lose, and Restart
| ID | Requirement |
| --- | --- |
| W-1 | The progress bar is shown at the top of the screen and fills as answers are delivered. |
| W-2 | Reaching `100%` ends the run with a Win screen showing time taken and final alertness. |
| W-3 | Being caught (player spotted or friend spotted receiving a thrown chit) or running out of time ends the run with a Lose screen showing the reason. |
| W-4 | Both end screens offer an instant Restart button (`R` shortcut). Restart returns to a fresh run in under 2 seconds. |

---

## 6. Controls

| Input | Behavior |
| --- | --- |
| `WASD` or Arrow keys | Move at a constant speed. Diagonal movement is normalized. |
| Hold `E` or `Space` | Write at a station while within its interaction radius. Releasing, or moving away, resets the meter. |
| `1`, `2`, `3` or Scroll Wheel | Select the active chit slot (`1–3`) to throw. |
| Hold Left Mouse Button | Aim while carrying a chit. A dotted arc previews the landing point toward the cursor. Release to throw. |
| Right Mouse Button or `Esc` | Cancel the throw while aiming. |
| `P` | Pause / resume. |
| `M` | Mute / unmute audio. |
| `` ` `` (Backtick) | Toggle live Tunable Variables debug panel. |
| `R` | Restart on end screen. |

- The player can move with the keyboard while holding the mouse button to aim.
- The aim preview is clamped to `throwMaxRange` and ends in a landing marker.
- Walking over a dropped chit on the floor picks it up automatically when inventory is below `maxChits`.

---

## 7. Tunable Variables

| Group | Variable | Default |
| --- | --- | --- |
| Player | `playerSpeed` | `4.0` tiles/s |
| Player | `writeTime` | `2.0` s *(PRD v0.1.1: `5.0` s)* |
| Player | `maxChits` | `3` |
| Player | `throwMaxRange` | `10` tiles |
| Player | `throwFlightTime` | `0.6` s |
| Teacher | `baseTeacherSpeed` | `1.6` tiles/s |
| Teacher | `alertSpeedBoost` | `+25%` |
| Teacher | `teacherSpeedStep` | `+15%` per added teacher |
| Teacher | `coneAngle` | `60` degrees |
| Teacher | `coneRange` | `5` tiles |
| Teacher | `corridorConeRange` | `4.5` tiles *(added in map rework)* |
| Teacher | `coneEdgeMargin` | `0.2` tiles *(forgiving outer rim on player detection)* |
| Teacher | `investigateTime` | `5.0` s |
| Teacher | `cooldownTime` | `1.2` s |
| Teacher | `cooldownConeActive` | `true` |
| Alertness | `alertPerCrossing` | `12%` |
| Alertness | `alertPerMiss` | `8%` |
| Alertness | `alertOnConfiscation` | `10%` |
| Alertness | `alertDecayPerSecond` | `0.5%` |
| Alertness | `decayDelay` | `6.0` s |
| Alertness | `alertDropOnCleanDelivery` | `10%` |
| Alertness | `tagInThresholds` | `50%, 75%` |
| Match | `examTimer` | `180` s |
| Match | `answersNeeded` | `6` |
| Match | `catchZoneRadius` | `1.0` tile |
| Match | `passRadius` | `1.0` tile (from desk outer perimeter) |
| Match | `receiveExposureTime` | `0.5` s |
| Map | `thresholdToDeskDist` | `7.0` tiles (`6.5–7.5` PRD range) |

---

## 8. Map and Level Requirements

- **Library (left):** Outer bookshelves and station nodes ordered top-to-bottom as `Maths`, `History`, `Chemistry` behind a full-height middle shelf (`x = 7.0–7.5`) with a central sightline gap (`y: 7.4–8.6`).
- **Threshold / throw area (middle):** Dual doorways (`y: 3.8–6.2` and `y: 9.8–12.2`) separated by a protruding central booth (`x: 9.9–12.1`, `y: 6.2–9.8`).
- **Exam Hall (right):** `5×4` staggered desk islands (`20` desks) creating cover-hopping lanes, off-centre Friend desk (`FRIEND_Y = 9.65`, positioned by `thresholdToDeskDist`), and visible tag-in door at top-right.
- **Readability:** Always at least one timing window for a throw and for a direct pass at every alertness level.

### Build & Geometry Assumptions
- Friend desk self-occlusion is excluded during `receiveExposureTime` line-of-sight checks so the friend's own desk doesn't shield the friend from a teacher looking straight at them.
- Mid-flight throw investigation points are clamped to the exam hall side of the threshold (`x >= THRESHOLD_X + 0.4`) per `T-6` so teachers inspect the doorway rather than roaming into the library.
- Throws failing to deliver increment `misses`; non-matching throws or throws landing `> 2 * catchZoneRadius` from the friend also increment `decoysThrown`.

---

## 9. UI and Feedback

### 9.1 HUD
- **HUD:** Exam progress bar (top center) / Endless score & best score, Exam timer (top right), Alertness meter + teacher count (top left, ticks at `50%` and `75%`), Friend's request icon (above desk + mirrored on HUD), 3-slot chit inventory bar (bottom center, highlighting the active throw slot) + carried chit indicator near the player, write progress ring around player.

### 9.2 Readability Requirements
- Vision cones are always drawn on screen and cooldown cones are pale. Active colour depends on the theme: red in Classic; amber or orange on patrol, turning red when alerted, in Old Academy and Warm Library.
- Teacher state cues: Classic uses text badges (`! ALERTED`, `? INVESTIGATE`, `~ COOLDOWN` + glasses animation, `RETURN`, `TAG IN`, `EXITING`, `PATROL`). Old Academy and Warm Library use `!`, `?` (with countdown ring) and `…` bubbles.
- When a chit crosses a cone or is spotted on the floor, play a clear cue (flash on the teacher, short sound).
- Dropped chits pulse visibly on the floor so both player pickup range and confiscation risk are readable.
- A tag-in produces a visible, audible event (the double door swings open, the teacher walks in, the door closes). The door also opens for a teacher who is leaving.
- The throw preview uses a dotted arc and a landing marker.

### 9.3 Art & Audio
- **Code-drawn art (no image files in game):** Old Academy draws uniformed students, a corridor prefect, exam hall staff, wooden floors and desks, brick walls and bookshelves. Warm Library draws people and lamplight cones over the plain room. Classic keeps the grey-box shapes.
- **Audio:** Web Audio API synthesized SFX (`write tick`, `pickup`, `throw`, `catch`, `confiscate`, `alert sting`, `caught sting`, `tag-in`, `win`).

---

## 10. Playtest Plan and Success Criteria

### 10.1 Questions to Answer
- Does throwing ever feel better than the direct pass, or does everyone walk over?
- Do players use the 3-chit capacity to throw decoy chits as distractions?
- Do players use the cooldown window as a deliberate timing opportunity?
- Does `50%` alertness feel recoverable or like a death sentence?
- Is aiming fun on its own, or does it need obstacles?
- Is the write time tense or just a wait?

### 10.2 Success Criteria
| Metric | Target |
| --- | --- |
| Players who use both throw and direct pass in a single run | At least `70%` |
| Runs lost to being caught (vs. timeout) | Between `40%` and `70%` |
| Runs that reach a tag-in (`50%` alertness) | At least `50%` |
| Runs that recover below `50%` after a tag-in | At least `25%` |
| Testers who can explain the alertness meter unprompted after one run | At least `80%` |
| Median run length | `2` to `4` minutes |

### 10.3 Process
- `5` to `8` testers, `3` runs each, with a short interview afterward.
- Log per run: throw count, direct-pass count, decoy/confiscation count, crossings, misses, caught reason (player vs. friend catch) or timeout, peak alertness.
- Change one tunable variable at a time between sessions and record the change.

---

## 11. Assumptions and Open Questions

| Topic | Default Used | Alternative |
| --- | --- | --- |
| Investigation point | Player's throw position (mid-flight) or chit's floor position (dropped) | Always where the chit landed |
| Multiple cones crossed by one throw | Only the nearest teacher is alerted | All crossing teachers investigate |
| Cone during cooldown | Dimmed and non-lethal | Fully active |
| What lowers alertness | Slow decay plus a drop on a clean delivery | Only a clean delivery, or never |
| Extra teachers leaving | Exit when alertness falls below threshold (aborts if re-triggered) | Stay until the exam ends |
| Wrong-subject chit | Not accepted; lands as floor pickup on throw | Accepted for partial progress |
| Throw vs. direct pass balance | Direct pass risks player; throw risks crossing and catch exposure | Add slowdown or walking-noise cost |
| Player entry to the hall | Full exam hall floor is walkable outside colliders | Throw-only (no entry) |

### Open Questions to Resolve in Playtests
- How many answers, and what exam length, make a run feel complete without dragging?
- Does aim need obstacles (desks blocking the arc) to be interesting, or is distance, cone timing, and friend catch exposure enough?
- Does the write time need an environmental threat in the library?

---

## 12. Future Improvements
*(See [backlog.md](file:///C:/Users/spamp/Desktop/projects/Passing-Notes/docs/backlog.md) — out of scope for the prototype.)*

---

## 13. Suggested Build Order
1. Player movement, collision (perimeter desk pass zone), and grey-box map
2. Teacher patrol with vision cone and occlusion, plus caught state
3. Friend requests, stations, 3-slot inventory, and hold-to-write interaction
4. Direct pass delivery and progress bar
5. Throw aiming, arc, catch zone, and friend receive exposure window
6. Dropped chit floor pickup, spotting/confiscation, and alert states
7. Alertness meter, decay, and tag-in/tag-out teachers
8. Tunable variables panel, HUD polish, and win/lose screens
9. Logging for playtests
