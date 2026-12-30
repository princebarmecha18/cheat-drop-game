import { SFX } from "./audio.ts";
import { CONFIG } from "./config.ts";
import { DOOR_POS, findPath } from "./map.ts";
import type { GameState, Teacher } from "./types.ts";

export function addFloatingCue(
  game: GameState,
  x: number,
  y: number,
  text: string,
  color: string,
  duration = 1.15
): void {
  game.floatingCues.push({ x, y, text, color, timer: duration, duration });
}

export function getRequiredPermanentHallTeachers(game: GameState): number {
  if (CONFIG.gameMode !== "endless" || CONFIG.scoreTeacherStep <= 0) return 0;
  return Math.floor(game.score / CONFIG.scoreTeacherStep);
}

export function syncTeacherThresholds(game: GameState): void {
  const permanentExtra = getRequiredPermanentHallTeachers(game);

  for (const t of game.teachers) {
    if (t.tagInIndex < 0) continue; // Default active teachers (C1, T1) never exit
    const threshold = CONFIG.tagInThresholds[t.tagInIndex] ?? 100;
    const unlockedByScore = t.hallIndex <= permanentExtra;
    const shouldBeActive = unlockedByScore || game.alertness >= threshold;

    if (shouldBeActive) {
      t.wantsToExit = false;
      if (t.state === "Inactive") {
        t.state = "Entering";
        t.x = DOOR_POS.x;
        t.y = DOOR_POS.y;
        t.facing = Math.PI / 2;
        t.waypointIdx = t.startWaypointIdx;
        const wp = t.route[t.waypointIdx];
        t.path = findPath(t.x, t.y, wp.x, wp.y);
        t.flashTimer = 0.8;
        game.doorOpenTimer = 1.4;
        SFX.tagIn();
        addFloatingCue(game, DOOR_POS.x, DOOR_POS.y + 0.8, `${t.name} TAG IN!`, "#f97316");
      } else if (t.state === "Exiting") {
        // Walk back around obstacles to the nearest point of the patrol.
        const distanceTo = (i: number): number => Math.hypot(t.route[i].x - t.x, t.route[i].y - t.y);
        t.waypointIdx = t.route.reduce((best, _, i) => (distanceTo(i) < distanceTo(best) ? i : best), 0);
        const back = t.route[t.waypointIdx];
        t.state = "Return";
        t.path = findPath(t.x, t.y, back.x, back.y);
        addFloatingCue(game, t.x, t.y - 0.7, "RESUMING PATROL", "#f97316");
      }
    } else {
      if (t.state !== "Inactive" && t.state !== "Exiting" && t.state !== "Caught") {
        t.wantsToExit = true;
      }
    }
  }
}

export function addAlertness(game: GameState, amount: number): void {
  if (amount <= 0) return;
  game.alertness = Math.min(100, game.alertness + amount);
  game.timeSinceLastAlert = 0;
  if (game.alertness > game.stats.peakAlertness) {
    game.stats.peakAlertness = game.alertness;
  }
  syncTeacherThresholds(game);
}

export function dropAlertness(game: GameState, amount: number): void {
  if (amount <= 0) return;
  game.alertness = Math.max(0, game.alertness - amount);
  syncTeacherThresholds(game);
}

export function updateAlertness(game: GameState, dt: number): void {
  game.timeSinceLastAlert += dt;
  if (game.timeSinceLastAlert >= CONFIG.decayDelay && game.alertness > 0) {
    game.alertness = Math.max(0, game.alertness - CONFIG.alertDecayPerSecond * dt);
    syncTeacherThresholds(game);
  }
  if (game.alertness > game.stats.peakAlertness) {
    game.stats.peakAlertness = game.alertness;
  }
}

export function getActiveTeacherCount(teachers: Teacher[]): number {
  return teachers.filter((t) => t.state !== "Inactive").length;
}
