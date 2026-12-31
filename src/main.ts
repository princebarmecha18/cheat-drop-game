import { inject } from "@vercel/analytics";
import "./styles.css";

inject();
import { updateAlertness } from "./alertness.ts";
import { createTeachers, updateTeachers } from "./ai.ts";
import { SFX, createInitialStats, ensureAudio, toggleMuted } from "./audio.ts";
import {
  CANVAS_H,
  CANVAS_W,
  CONFIG,
  SUBJECTS,
  TILE_SIZE,
  rand,
  seedRng
} from "./config.ts";
import {
  getActiveChit,
  releaseThrow,
  resetChitIdCounter,
  updateDirectPass,
  updateFloorChits,
  updateProjectiles,
  updateFriend,
  updateStationsAndWriting
} from "./delivery.ts";
import { resolveCircleRectCollisions } from "./geometry.ts";
import {
  FRIEND_DEFAULT_Y,
  PLAYER_SPAWN,
  STATIONS,
  THRESHOLD_X,
  allOccluders,
  applyMapData,
  pickNextFriendDeskIndex,
  rebuildMapGeometry
} from "./map.ts";
import { initHud } from "./hud.ts";
import { loadSavedMapData } from "./mapCatalog.ts";
import type { MapEditorController } from "./mapEditor.ts";
import { initMenus } from "./menu.ts";
import { renderGame } from "./render.ts";
import { getTheme } from "./themes/index.ts";
import type { GameState, Station } from "./types.ts";

const HIGH_SCORE_KEY = "passing_notes_high_score_v1";

function loadHighScore(): number {
  try {
    const raw = localStorage.getItem(HIGH_SCORE_KEY);
    return raw ? Math.max(0, parseInt(raw, 10) || 0) : 0;
  } catch {
    return 0;
  }
}

function saveHighScore(score: number): void {
  isNewHighScore = true;
  try {
    localStorage.setItem(HIGH_SCORE_KEY, String(score));
  } catch {
    // ignore storage errors
  }
}

const canvas = document.getElementById("gameCanvas") as HTMLCanvasElement;
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
const endOverlayEl = document.getElementById("endOverlay") as HTMLDivElement;
const endCardEl = document.getElementById("endCard") as HTMLDivElement;
const endHighScoreBadgeEl = document.getElementById("endHighScoreBadge") as HTMLDivElement;
const endTitleEl = document.getElementById("endTitle") as HTMLHeadingElement;
const endReasonEl = document.getElementById("endReason") as HTMLParagraphElement;
const statsGridEl = document.getElementById("statsGrid") as HTMLDivElement;
const restartBtn = document.getElementById("restartBtn") as HTMLButtonElement;
const endMenuBtn = document.getElementById("endMenuBtn") as HTMLButtonElement;

const input = {
  keys: new Set<string>(),
  mouseScreenX: CANVAS_W * 0.5,
  mouseScreenY: CANVAS_H * 0.5,
  mouseTileX: 14,
  mouseTileY: 8,
  isAiming: false,
  mouseDownLeft: false
};

const savedMap = loadSavedMapData();
if (savedMap) {
  applyMapData(savedMap);
}

let isNewHighScore = false;
let game: GameState = createInitialGameState();
let nearStation: Station | null = null;

function createInitialGameState(): GameState {
  const s =
    CONFIG.seed > 0 ? CONFIG.seed : (Date.now() ^ (Math.random() * 0x100000000)) >>> 0;
  seedRng(s);
  resetChitIdCounter();

  const startDeskIndex =
    CONFIG.gameMode === "endless" ? pickNextFriendDeskIndex(rand, -1) : -1;

  const state: GameState = {
    status: "playing",
    paused: false,
    elapsed: 0,
    timeRemaining: CONFIG.examTimer,
    deliveredCount: 0,
    score: 0,
    highScore: loadHighScore(),
    alertness: 0,
    timeSinceLastAlert: 99,
    inventory: new Array(CONFIG.maxChits).fill(null),
    activeSlot: 0,
    fullCueCooldown: 0,
    doorOpenTimer: 0,
    player: {
      x: PLAYER_SPAWN.x,
      y: PLAYER_SPAWN.y,
      radius: CONFIG.playerRadius,
      isWriting: false,
      writeProgress: 0,
      writeTickTimer: 0
    },
    friend: {
      x: THRESHOLD_X + CONFIG.thresholdToDeskDist,
      y: FRIEND_DEFAULT_Y,
      deskIndex: startDeskIndex,
      requestedSubject: SUBJECTS[Math.floor(rand() * SUBJECTS.length)].id,
      receiveTimer: 0,
      pendingCleanThrow: true,
      directPassLocked: false,
      moveHighlightTimer: 0
    },
    teachers: createTeachers(),
    projectiles: [],
    floorChits: [],
    floatingCues: [],
    stats: createInitialStats()
  };

  rebuildMapGeometry(state);
  return state;
}

function showEndScreen(won: boolean, title: string, reason: string): void {
  endCardEl.className = `end-card ${won ? "win" : "lose"}`;
  endHighScoreBadgeEl.style.display = isNewHighScore && game.score > 0 ? "inline-block" : "none";
  endTitleEl.textContent = title;
  endReasonEl.textContent = reason;

  const mins = Math.floor(game.elapsed / 60);
  const secs = Math.floor(game.elapsed % 60);
  const timeStr = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

  const rows: [string, string][] = [
    ["Final Score", `${game.score}`],
    ["Best Score", `${game.highScore}`],
    ["Chits Delivered", `${game.deliveredCount}`],
    ["Time Survived", timeStr],
    ["Throws", `${game.stats.throws}`],
    ["Direct Passes", `${game.stats.directPasses}`],
    ["Peak Alertness", `${Math.round(game.stats.peakAlertness)}%`],
    ["Confiscations", `${game.stats.confiscations}`]
  ];

  statsGridEl.innerHTML = rows
    .map(
      ([label, value]) =>
        `<div class="stat-item"><span class="stat-label">${label}</span><span class="stat-value">${value}</span></div>`
    )
    .join("");

  endOverlayEl.classList.add("visible");
}

function triggerWin(): void {
  if (game.status !== "playing") return;
  game.status = "won";
  cancelAim();
  SFX.win();
  showEndScreen(true, "EXAM PASSED!", "All requested answers delivered before time ran out.");
}

function triggerLoss(title: string, reason: string, statReason: string): void {
  if (game.status !== "playing") return;
  game.status = "lost";
  game.stats.caughtReason = statReason;
  cancelAim();
  SFX.caughtSting();
  showEndScreen(false, title, reason);
}

function restartGame(): void {
  endOverlayEl.classList.remove("visible");
  cancelAim();
  nearStation = null;
  isNewHighScore = false;
  game = createInitialGameState();
  menus.syncPauseOverlay(false);
}

function cancelAim(): void {
  input.isAiming = false;
  input.mouseDownLeft = false;
}

function selectSlot(idx: number): void {
  if (idx >= 0 && idx < CONFIG.maxChits) {
    game.activeSlot = idx;
  }
}

function isDebugInputFocused(): boolean {
  const el = document.activeElement;
  return Boolean(
    el &&
      el.closest("#debugPanel") &&
      (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT")
  );
}

function updateMouseWorld(clientX: number, clientY: number): void {
  const rect = canvas.getBoundingClientRect();
  const left = rect.left + canvas.clientLeft;
  const top = rect.top + canvas.clientTop;
  const scaleX = CANVAS_W / canvas.clientWidth;
  const scaleY = CANVAS_H / canvas.clientHeight;
  input.mouseScreenX = (clientX - left) * scaleX;
  input.mouseScreenY = (clientY - top) * scaleY;
  input.mouseTileX = input.mouseScreenX / TILE_SIZE;
  input.mouseTileY = input.mouseScreenY / TILE_SIZE;
}

let debugPanel: { toggle: () => void } | null = null;
let mapEditor: MapEditorController | null = null;

if (import.meta.env.DEV) {
  void Promise.all([import("./debugPanel.ts"), import("./mapEditor.ts")]).then(
    ([{ initDebugPanel }, { initMapEditor }]) => {
      debugPanel = initDebugPanel(() => game, restartGame, triggerWin);
      mapEditor = initMapEditor(() => {
        restartGame();
        if (menus.isStartOpen()) {
          menus.openStartMenu(game.highScore);
        }
      });
    }
  );
} else {
  document.querySelectorAll("[data-dev-only]").forEach((el) => el.remove());
}

function togglePause(): void {
  if (game.status !== "playing" || menus.isStartOpen() || mapEditor?.isOpen()) return;
  game.paused = !game.paused;
  cancelAim();
  menus.syncPauseOverlay(game.paused);
}

const menus = initMenus({
  onStartRun: () => {
    restartGame();
  },
  onSelectMap: () => {
    restartGame();
  },
  onOpenEditorFromMenu: () => {
    if (mapEditor && !mapEditor.isOpen()) mapEditor.toggle();
  },
  onResume: () => {
    if (game.paused) togglePause();
  },
  onRestart: () => {
    restartGame();
  },
  onOpenEditorFromPause: () => {
    game.paused = false;
    menus.syncPauseOverlay(false);
    if (mapEditor && !mapEditor.isOpen()) mapEditor.toggle();
  },
  onToggleMute: () => {
    toggleMuted();
  },
  getHighScore: () => game.highScore
});

const hud = initHud({
  onSelectSlot: (idx) => {
    selectSlot(idx);
  },
  onTogglePause: () => {
    togglePause();
  },
  onToggleDebug: () => {
    debugPanel?.toggle();
  }
});

menus.openStartMenu(game.highScore);

restartBtn.addEventListener("click", () => {
  restartBtn.blur();
  restartGame();
});

endMenuBtn.addEventListener("click", () => {
  endMenuBtn.blur();
  restartGame();
  menus.openStartMenu(game.highScore, "map");
});

window.addEventListener("keydown", (e) => {
  if (import.meta.env.DEV && e.code === "Tab") {
    e.preventDefault();
    cancelAim();
    if (menus.isStartOpen()) menus.closeStartMenu();
    if (game.paused) {
      game.paused = false;
      menus.syncPauseOverlay(false);
    }
    mapEditor?.toggle();
    return;
  }

  if (import.meta.env.DEV && e.code === "Backquote") {
    e.preventDefault();
    debugPanel?.toggle();
    return;
  }

  if (mapEditor?.isOpen()) return;
  if (import.meta.env.DEV && isDebugInputFocused()) return;

  if (menus.isStartOpen()) return;

  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
    e.preventDefault();
  }

  input.keys.add(e.code);

  if (game.status !== "playing") {
    if (e.code === "KeyR") restartGame();
    return;
  }

  if (e.code === "KeyP" && !e.repeat) {
    togglePause();
    return;
  }
  if (game.paused) {
    if (e.code === "Escape" && !e.repeat) {
      togglePause();
      return;
    }
    if (e.code === "KeyR" && !e.repeat) {
      restartGame();
      return;
    }
    if (e.code === "KeyM" && !e.repeat) {
      toggleMuted();
      menus.syncPauseOverlay(game.paused);
    }
    return;
  }

  if (e.code.startsWith("Digit")) {
    const num = parseInt(e.code.slice(5), 10);
    if (num >= 1 && num <= CONFIG.maxChits) {
      selectSlot(num - 1);
    }
  }

  if (e.code === "Escape") {
    if (input.isAiming) {
      cancelAim();
    } else {
      togglePause();
    }
  }

  if (e.code === "KeyM") {
    toggleMuted();
  }
});

window.addEventListener("keyup", (e) => {
  input.keys.delete(e.code);
});

window.addEventListener("blur", () => {
  input.keys.clear();
  cancelAim();
});

canvas.addEventListener("mousemove", (e) => {
  updateMouseWorld(e.clientX, e.clientY);
  if (mapEditor?.isOpen()) {
    mapEditor.onMouseMove(input.mouseTileX, input.mouseTileY);
  }
});

canvas.addEventListener("mousedown", (e) => {
  ensureAudio();
  updateMouseWorld(e.clientX, e.clientY);

  if (mapEditor?.isOpen()) {
    mapEditor.onMouseDown(e.button, input.mouseTileX, input.mouseTileY);
    return;
  }

  if (game.status !== "playing" || game.paused || menus.isStartOpen()) return;

  if (e.button === 0) {
    input.mouseDownLeft = true;
    if (getActiveChit(game) !== null) {
      input.isAiming = true;
    }
  } else if (e.button === 2 && input.isAiming) {
    cancelAim();
  }
});

window.addEventListener("mouseup", (e) => {
  if (mapEditor?.isOpen()) {
    mapEditor.onMouseUp(e.button, input.mouseTileX, input.mouseTileY);
    return;
  }
  if (e.button === 0) {
    input.mouseDownLeft = false;
    if (input.isAiming && game.status === "playing") {
      releaseThrow(game, input.mouseTileX, input.mouseTileY);
    }
    input.isAiming = false;
  }
});

canvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
});

canvas.addEventListener(
  "wheel",
  (e) => {
    e.preventDefault();
    if (game.status !== "playing" || game.paused) return;
    const dir = e.deltaY > 0 ? 1 : -1;
    const count = Math.max(1, CONFIG.maxChits);
    game.activeSlot = (game.activeSlot + dir + count) % count;
  },
  { passive: false }
);

function update(dt: number): void {
  if (game.status !== "playing" || game.paused || mapEditor?.isOpen() || menus.isStartOpen()) return;

  game.elapsed += dt;
  if (CONFIG.gameMode === "prototype") {
    game.timeRemaining -= dt;
    if (game.timeRemaining <= 0) {
      game.timeRemaining = 0;
      triggerLoss(
        "TIME'S UP!",
        "The exam clock reached 00:00 before all answers were delivered.",
        "Timeout"
      );
      return;
    }
  }

  if (game.doorOpenTimer > 0) game.doorOpenTimer = Math.max(0, game.doorOpenTimer - dt);

  let vx = 0;
  let vy = 0;
  if (input.keys.has("KeyW") || input.keys.has("ArrowUp")) vy -= 1;
  if (input.keys.has("KeyS") || input.keys.has("ArrowDown")) vy += 1;
  if (input.keys.has("KeyA") || input.keys.has("ArrowLeft")) vx -= 1;
  if (input.keys.has("KeyD") || input.keys.has("ArrowRight")) vx += 1;

  const mag = Math.hypot(vx, vy);
  const playerMoved = mag > 0;
  if (playerMoved) {
    vx = (vx / mag) * CONFIG.playerSpeed;
    vy = (vy / mag) * CONFIG.playerSpeed;
    game.player.x += vx * dt;
    game.player.y += vy * dt;
    game.player.radius = CONFIG.playerRadius;
    resolveCircleRectCollisions(game.player, allOccluders);
  }

  nearStation = null;
  for (const st of STATIONS) {
    if (Math.hypot(game.player.x - st.x, game.player.y - st.y) <= CONFIG.stationRadius) {
      nearStation = st;
      break;
    }
  }

  const isWriteHeld = input.keys.has("KeyE") || input.keys.has("Space");
  updateStationsAndWriting(game, dt, playerMoved, isWriteHeld);
  updateDirectPass(game, triggerWin, saveHighScore);
  updateProjectiles(game, dt, triggerLoss);
  if (game.status !== "playing") return;

  updateFriend(game, dt, triggerWin, saveHighScore);
  if (game.status !== "playing") return;

  updateFloorChits(game, dt);
  updateAlertness(game, dt);
  updateTeachers(game, dt, triggerLoss);

  for (let i = game.floatingCues.length - 1; i >= 0; i--) {
    const cue = game.floatingCues[i];
    cue.timer -= dt;
    cue.y -= dt * 0.45;
    if (cue.timer <= 0) {
      game.floatingCues.splice(i, 1);
    }
  }
}

/** The frozen scene already on the canvas, or "" while it is changing. */
let frozenFrame = "";
let frozenGame: GameState | null = null;

/** Draws only when the canvas would look different and can be seen. */
function draw(): void {
  if (!mapEditor?.isOpen()) {
    // The title menus cover the canvas completely.
    if (menus.isStartOpen()) {
      frozenFrame = "";
      return;
    }
    // Nothing moves on the pause or end screen, but the theme can change.
    if (game.paused || game.status !== "playing") {
      const frame = `${getTheme().id}:${game.status}`;
      if (frame === frozenFrame && game === frozenGame) return;
      frozenFrame = frame;
      frozenGame = game;
    } else {
      frozenFrame = "";
    }
  } else {
    frozenFrame = "";
  }
  renderGame(ctx, game, input, nearStation);
  mapEditor?.renderOverlay(ctx);
}

let lastTime = performance.now();
function loop(now: number): void {
  const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
  lastTime = now;

  update(dt);
  draw();
  hud.sync(game);
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
