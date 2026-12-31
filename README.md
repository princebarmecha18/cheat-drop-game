<div align="center">

---

**[▶ Play in your browser](https://cheat-drop-game.vercel.app)** (desktop, keyboard and mouse)

## 🎯 The Premise

You're the **Wingman**. Your friend sits in the **Exam Hall** flashing a subject request, while patrolling teachers sweep raycasted vision cones across the floor. Sneak into the **Library** on the left, hold to write the matching chit, and bring it back across the threshold.

Every delivery forces a split-second gamble: **walk it over** for maximum points, or **sling it from cover** and pray your friend catches it before a teacher looks their way.

> [!IMPORTANT]
> **Endless Mode Rules:** After **every** completed delivery, your friend moves to a different Exam Hall desk—forcing you to constantly rethink your routes, cover, and throw angles as the room heats up.

---

## ⚡ Core Gameplay Loop

<div align="center">
  <img src="assets/direct-pass-vs-throw.jpg" alt="Direct Pass vs Slingshot Throw" width="100%" />
</div>

### 1. Match the Subject

Keep an eye on the speech bubble above your friend's desk (mirrored on the top HUD **`NEED`** badge) and grab the matching note from the Library:

| Subject                | Station & Chit | Key Mechanic                                                |
| :--------------------- | :------------- | :---------------------------------------------------------- |
| 🔵 **Maths**     | Electric Blue  | Hold `E` or `Space` (`2.0s`) at the Maths station     |
| 🟢 **Chemistry** | Emerald Green  | Hold `E` or `Space` (`2.0s`) at the Chemistry station |
| 🟡 **History**   | Warm Amber     | Hold `E` or `Space` (`2.0s`) at the History station   |

### 2. Choose Your Delivery

| Method                           | Score                 | Risk & Mechanics                                                                                                                                                                                                                  |
| :------------------------------- | :-------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🏃 **Direct Pass**         | **`150 pts`** | Walk within `1.0` tile of your friend's desk with clear line of sight past walls. Silent, drops alertness by **`10%`**, and locks until you step out and re-enter (`directPassLocked`).                               |
| 🎯 **Slingshot Throw**     | **`100 pts`** | Hold & release **`LMB`** (`10` tile max range, `0.6s` flight). Walls block throws (red **`WALL`** indicator), while shelves and desks can be lobbed over. Your friend is exposed for `0.5s` while catching. |
| 🎭 **Decoy / Missed Chit** | **`0 pts`**   | Wrong-subject or missed throws land on the floor as pulsing pickups (`+8%` alertness) and can lure teachers away—or get confiscated (`+10%` alertness).                                                                      |

```mermaid
flowchart LR
    A["👀 Check Friend's NEED"] --> B["📚 Sneak to Library Station"]
    B --> C["✍️ Hold E/Space (2.0s)"]
    C --> D{"⚖️ Delivery Choice"}
    D -->|"🏃 Direct Pass (+150)"| E["🤫 Silent + -10% Alertness"]
    D -->|"🎯 Throw (+100)"| F["⏱️ 0.5s Catch Exposure"]
    E --> G["✨ Friend Moves Desks!"]
    F -->|"Clean Catch"| G
    F -->|"Crosses Cone / Miss"| H["🚨 Alertness Rises + Teacher Investigates"]
    G --> A
```

---

## 🚨 Alertness & Teacher Escalation

<div align="center">
  <img src="assets/teacher-escalation.jpg" alt="Teacher Tag-In and Alertness Escalation" width="100%" />
</div>

The Exam Hall never stays quiet for long. Pressure ramps up through **two layered escalation systems**:

- **🔥 Alertness Tag-Ins (`50%` & `75%`):** Crossing a vision cone mid-flight (`+12%`), missing a throw (`+8%`), or letting a teacher confiscate a floor chit (`+10%`) pushes the Alertness meter up. At **`50%`** and **`75%`**, backup teachers (**Mrs. Iyer**, **Mr. Khan**) burst through the Exam Hall door! Drop alertness back down via clean deliveries or decay (`0.5%/s` after `6.0s` quiet) and they'll exit.
- **📈 Score Escalation (`400 pts` per step):** Every **`400` points**, an extra Exam Hall teacher becomes **permanent**, stacking alongside alertness tag-ins.
- **🧠 9-State Teacher AI:** Teachers dynamically transition between `Patrol`, `Alerted` (`+25%` speed boost), `Investigate` (`5.0s` sweep), `Cooldown` (`1.2s` pause), `Return`, `Entering`, `Exiting`, and `Caught`—navigating around desks and walls on a `0.5`-tile A* grid.

> [!TIP]
> Teachers in **Investigate** or **Cooldown** queue incoming alerts instead of snapping immediately—use spare chits as decoys to pull them out of key lanes before making a Direct Pass!

> [!WARNING]
> Getting spotted by any active vision cone—or having a teacher see your friend during the `0.5s` catch window—ends the run instantly!

---

## 🗺️ Maps & In-Browser Editor

Start from the **Title Screen** (**Start**, **How to Play**, **Options**, **Credits**), browse the **6 built-in maps** in the landscape carousel (or hit **Random Map**), and adjust **Controls**, **Audio** (SFX mute + `0–100%` volume slider), or **Theme** in **Options**:

| Map Preset                          | Layout Highlights                                          |
| :---------------------------------- | :--------------------------------------------------------- |
| 🏫 **Classroom 5x5**          | Classic 5×5 Exam Hall grid with dual side corridors       |
| 🚪 **Dual Doors (Staggered)** | Staggered desk rows and split threshold booth              |
| 📖 **Study Hall 4x4**         | Open 4×4 hall with library shelf corridors                |
| 🧱 **Split Hall 4x5**         | Interior divider walls that block throws and create flanks |
| 🏛️ **Grand Exam Hall 6x5**  | Wide 6×5 Exam Hall with dense cover lanes                 |
| 🌀 **Library Maze 3x5**       | Deep library stacks and winding sightline gaps             |

### 🎨 Themes

Pick a look under **Options** on the title screen (each has a preview), or cycle with the **Theme** button when paused. The choice is remembered, and gameplay is identical in all three.

| Theme                        | Look                                                                                        |
| :--------------------------- | :------------------------------------------------------------------------------------------ |
| 🍂 **Old Academy** (default) | Uniforms and ties, a corridor prefect, wooden floors, brick walls, desks and bookshelves    |
| 🕯️ **Warm Library**          | Students and teachers with faces, lamplight vision cones, oak floors and desks                                    |
| 🔵 **Classic**               | The original dots, red cones and status labels                                              |

A double door swings open and shut when a teacher enters or leaves. Each teacher carries a name tag: **Ms. Dsouza** (corridor), **Mr. Rao**, **Mrs. Iyer** and **Mr. Khan** (Exam Hall). The menus keep their own blue-and-gold palette whichever theme is chosen.

### 🛠️ In-Browser Map Editor (`Tab`, local development only)

The editor and debug panel run under `npm run dev` and are left out of the production build.

Press **`Tab`** at any time to open the live grid editor:

- Place, drag, or erase **Desks**, **Walls**, **Shelves**, **Subject Stations**, **Player Spawn**, **Tag-In Door**, and **Patrol Waypoints** (`C1`, `T1`, `T2`, `T3`).
- Save custom maps to `localStorage` (**Save** / **Save As** / **Delete**) or share layouts via **Copy JSON** / **Import JSON**.

### 🎛️ Live Debug Variables (`` ` ``, local development only)

Press **`` ` ``** (Backtick) to tune movement speeds, cone angles/ranges, alertness values, and scoring live—or toggle **`showPatrolPaths`** to visualize teacher patrol loops and real-time A* paths.

---

## 🎮 Controls

| Input                                                | Action                                            |
| :--------------------------------------------------- | :------------------------------------------------ |
| **`W` `A` `S` `D`** / **Arrows** | Move (8-directional, normalized diagonals)        |
| **Hold `E` / `Space`**                     | Write a chit while standing at a matching station |
| **`1` `2` `3`** / **Scroll Wheel** | Select active chit inventory slot                 |
| **Hold & Release `LMB`**                     | Aim and throw active chit                         |
| **`RMB` / `Esc`**                          | Cancel throw while aiming                         |
| **`P` / `Esc`**                            | Pause / Resume                                    |
| **`M`**                                      | Mute / Unmute synthesized SFX                     |
| **`Tab`**                                    | Toggle In-Browser Map Editor                      |
| **`` ` `` (Backtick)**                         | Toggle Live Debug Variables panel                 |
| **`R`**                                      | Restart run (on Pause or End screen)              |

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)

### Install & Run

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

### Build & Preview

```bash
npm run build
npm run preview
```

`npm run build` runs `tsc --noEmit && vite build` and outputs the production bundle to `dist/`.

---

## 📁 Project Structure

```text
├── assets/                 # README illustrations and the original menu art
├── public/                 # Menu backgrounds (WebP) and social preview image
├── docs/
│   ├── PRD.md              # Product Requirements Document
│   ├── backlog.md          # Post-prototype and deferred ideas
│   ├── decisions.md        # Architecture and design decisions log
│   └── milestones.md       # Milestone history (M1–M10)
├── handoffs/               # Session handoff notes
├── index.html              # App shell, HUD bars, Title/Pause/End overlays, Editor & Debug UI
├── package.json            # Scripts (dev, build, preview) and dependencies
├── tsconfig.json           # Strict TypeScript configuration
├── vite.config.ts          # Vite configuration
└── src/
    ├── main.ts             # Game loop, input handling, state lifecycle
    ├── config.ts           # Default tunable config, subject metadata, seeded RNG
    ├── types.ts            # Shared TypeScript interfaces
    ├── mapData.ts          # 6 built-in map presets
    ├── mapCatalog.ts       # Built-in and locally saved map list
    ├── map.ts              # Map geometry, occluders, A* pathfinding grid
    ├── geometry.ts         # Raycasting, line-of-sight, circle-rect & polygon math
    ├── delivery.ts         # Station writing, inventory, throwing, direct pass, floor pickups
    ├── ai.ts               # Teacher state machine, vision cones, confiscation
    ├── alertness.ts        # Alertness meter, decay, threshold & score tag-ins
    ├── render.ts           # HTML5 Canvas world renderer
    ├── door.ts             # Animated tag-in door
    ├── themes/             # Old Academy, Warm Library, Classic (drawing only)
    ├── themePreview.ts     # Theme pictures shown in Options
    ├── hud.ts              # External top/bottom HUD DOM controller
    ├── menu.ts             # Title screen, map picker thumbnails, pause overlay
    ├── mapEditor.ts        # In-browser map editor & localStorage map library
    ├── debugPanel.ts       # Live CONFIG tuner panel
    ├── audio.ts            # Web Audio API SFX & run stats initializer
    └── styles.css          # Layout and UI styling
```

---

## 📚 Documentation

- [Product Requirements Document](docs/PRD.md)
- [Decisions Log](docs/decisions.md)
- [Milestones](docs/milestones.md)
- [Backlog](docs/backlog.md)
