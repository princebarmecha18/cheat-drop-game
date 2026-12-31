# Handoff: Cheat Drop (formerly Passing Notes)

> **Instructions for the AI reading this:** You have no memory of this prior conversation; this document is your sole source of truth alongside `handoffs/handoff-passing-notes-2026-12-26.md` (core gameplay rules & `DEFAULT_CONFIG`) and `handoffs/handoff-passing-notes-2026-12-29.md` (theme architecture). Reuse file paths and symbol names verbatim.

**Meta:** Date: `2026-12-31` | Repo: `https://github.com/princebarmecha18/cheat-drop-game` | Live URL: `https://cheat-drop-game.vercel.app` | Branch: `main` (`a1af8b9`) | Stack: `Vite + TypeScript + HTML5 Canvas + Web Audio API`

---

## 1. Current State
- **Build & Production:** `npm run build` (`tsc --noEmit && vite build`) passes cleanly.
- **Not yet deployed:** all `2026-12-31` UI work (sections below) is uncommitted, so the live site still shows the `a1af8b9` build.
- **GitHub & Vercel:**
  - `main` is up to date on `origin` (`a1af8b9`).
  - Vercel project `cheat-drop-game` (`prj_cLEUzlehznSoWyqYLd08ditsGotj`, team `team_wULGDsDdH5NpAwc2EHMURGuZ`, Hobby plan) is connected to `princebarmecha18/cheat-drop-game` `main` for automatic production deploys.
  - Deployment Protection (`ssoProtection`) is disabled (`null`), so `https://cheat-drop-game.vercel.app` is publicly playable without signing in.
- **Branding:** Renamed from `Passing Notes` to **Cheat Drop** in `index.html` (`<title>Cheat Drop</title>`, `CHEAT DROP` menu title, Credits), `package.json` (`"name": "cheat-drop"`), and `docs/PRD.md`.
- **Dev vs. Production Gating:**
  - **In-Browser Map Editor (`Tab`)** and **Debug Variables Panel (`` ` ``)** are gated behind `import.meta.env.DEV`.
  - Locally (`npm run dev`), `src/debugPanel.ts` and `src/mapEditor.ts` load dynamically and all `[data-dev-only]` controls work.
  - In production (`npm run build` / `npm run preview` / Vercel), Vite strips both modules from `dist/`, `src/main.ts` removes `[data-dev-only]` DOM elements, and `src/mapCatalog.ts` serves only `BUILT_IN_MAPS` (custom `localStorage` maps are dev-only).
- **UI, Menu & Audio Polish (M10 part 1, `2026-12-31`):**
  - **Design System (`index.html`, `src/styles.css`):** Full-page theme-aware gradient wash, translucent frosted surfaces (`backdrop-filter: blur`), `Caveat` handwriting font, and `200ms ease` hover/click micro-interactions.
  - **Title Screen & Tabbed Options (`src/menu.ts`):** Left-aligned Title screen (`Start`, `How to Play`, `Options`, `Credits`), tabbed Options pane (`Controls`, `Audio`, `Theme` with `Q`/`E` or arrow-key switching), and 3-frame landscape Map Select carousel with themed minimap previews and map names below.
  - **Streamlined HUD & Pause Screen (`src/hud.ts`, `src/audio.ts`, `src/menu.ts`):** Centered 3-slot inventory in `#bottomHud`; removed HUD timer, SFX button, Menu button, and hint strip from gameplay. Pause screen now includes an SFX volume slider (`localStorage`-persisted `passing_notes_sfx_volume_v1`), a hovering Controls modal card, and `Exit` (returns to Title) at the bottom.
- **Second Polish Pass (`2026-12-31`):**
  - Title uses `public/menu-bg.webp`; sub-screens use `public/menu-bg-plain.webp`; original art is in `assets/menu-bg.jpg`. `#startOverlay` overrides the theme variables with a blue-and-gold palette.
  - How to Play cards, grouped Pause card (`Exit to title`), headed Options/Credits with theme previews (`src/themePreview.ts`), GitHub and LinkedIn icons in Credits, end-screen `Return` button.
  - All text uses `Caveat`. Teacher names come from `TEACHER_NAMES` in `src/ai.ts`; name tags via `drawNameTag` in `src/themes/figureTheme.ts`.
  - Meta description and Open Graph / Twitter tags with `public/og-image.jpg` (link preview untested until deployed).
  - `draw()` in `src/main.ts` skips redraws behind the title menu, on pause and on the end screen.
  - Removed three unused CSS rules and the scratch `src/map-preview.png`.
- **Map Updates (`src/mapData.ts`):** Updated `DEFAULT_MAP_DATA` (`Classroom 5x5`) and `DUAL_DOORS_MAP_DATA` (`Dual Doors (Staggered)`) shelves from user-edited Map Editor exports.
- **Docs & Repo Cleanup:**
  - Merged `Passing Notes_ Prototype PRD (v0.1.1).docx` into `docs/PRD.md` and deleted the `.docx`.
  - Excluded `prototypes/` via `.gitignore` and `git rm -r --cached prototypes` (local `prototypes/` folder remains untracked).
  - Added `README.md` and `assets/` (`hero-banner.jpg`, `direct-pass-vs-throw.jpg`, `teacher-escalation.jpg`).

---

## 2. Next Steps (Not Started)
- **M10 (Remaining): Mobile & Console Controls, Soundtrack & SFX** *(logged in `docs/milestones.md` & `docs/backlog.md`)*:
  1. Add mobile touch controls (virtual joystick, touch-and-drag sling throw, context-sensitive write button).
  2. Add console / gamepad controls (Xbox & PlayStation via Gamepad API).
  3. Compose/integrate soundtrack and upgrade SFX (door creak/close sounds, dynamic tension).

---

## 3. Locked Decisions & Parked Items
- **Endless Only:** Focus UI/UX exclusively on Endless mode.
- **Warm School / Old Academy Priority:** Continue developing the warm school / old academy aesthetic; **Futuristic AI / Robot Proctor** theme is documented in `docs/PRD.md` and `docs/decisions.md` but **on hold**.
- **On Hold:** `M5.3` telemetry export and `Concept Art` remain parked until user go-ahead.
- **Local-Only Custom Maps:** Live Map Editor saves (when enabled) are `localStorage`-only (`passing_notes_saved_maps_v1`); there is no backend/database.

---

## 4. Key Files Added / Updated
- **Entry & UI:** `index.html`, `src/styles.css`, `src/main.ts`, `src/hud.ts`, `src/menu.ts`, `src/vite-env.d.ts`
- **Maps & Catalog:** `src/mapCatalog.ts`, `src/mapData.ts`, `src/mapEditor.ts`
- **Themes & Door:** `src/door.ts`, `src/themes/index.ts`, `src/themes/types.ts`, `src/themes/figureTheme.ts`, `src/themes/academy.ts`, `src/themes/academyScenery.ts`, `src/themes/warmLibrary.ts`, `src/themes/warmLibraryScenery.ts`, `src/themes/classic.ts`
- **Docs & Assets:** `README.md`, `assets/*`, `docs/PRD.md`, `docs/decisions.md`, `docs/milestones.md`, `docs/backlog.md`, `.gitignore`
