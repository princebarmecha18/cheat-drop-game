import {
  addAlertness,
  addFloatingCue,
  dropAlertness,
  syncTeacherThresholds
} from "./alertness.ts";
import {
  alertTeacher,
  isFriendDeskCoveredByCone,
  isTeacherConeDetectingAlerts,
  isTeacherConeLethal,
  type LossHandler
} from "./ai.ts";
import { SFX } from "./audio.ts";
import { CONFIG, SUBJECTS, SUBJECT_MAP, rand } from "./config.ts";
import { distToRectEdge, hasLineOfSight, raycastSegments, segmentIntersectsPolygon } from "./geometry.ts";
import {
  STATIONS,
  friendDesk,
  landingSpot,
  pickNextFriendDeskIndex,
  rebuildMapGeometry,
  wallSegments
} from "./map.ts";
import type { ChitItem, GameState, SubjectId } from "./types.ts";

let nextChitId = 1;

export function resetChitIdCounter(): void {
  nextChitId = 1;
}

export function getActiveChit(game: GameState): ChitItem | null {
  return game.inventory[game.activeSlot] ?? null;
}

export function getInventoryCount(game: GameState): number {
  let c = 0;
  for (let i = 0; i < CONFIG.maxChits; i++) {
    if (game.inventory[i]) c++;
  }
  return c;
}

export function addChitToInventory(game: GameState, subject: SubjectId): boolean {
  for (let i = 0; i < CONFIG.maxChits; i++) {
    if (!game.inventory[i]) {
      game.inventory[i] = { id: nextChitId++, subject };
      if (!game.inventory[game.activeSlot]) {
        game.activeSlot = i;
      }
      return true;
    }
  }
  return false;
}

export function selectNextOccupiedSlot(game: GameState): void {
  if (game.inventory[game.activeSlot]) return;
  for (let i = 0; i < CONFIG.maxChits; i++) {
    if (game.inventory[i]) {
      game.activeSlot = i;
      return;
    }
  }
}

export function pickNextSubject(excludeId: SubjectId): SubjectId {
  const pool = SUBJECTS.filter((s) => s.id !== excludeId);
  return pool[Math.floor(rand() * pool.length)].id;
}

export function getAimTarget(
  game: GameState,
  mouseTileX: number,
  mouseTileY: number
): { x: number; y: number; blockedByWall: boolean; distRatio: number } {
  const px = game.player.x;
  const py = game.player.y;
  const dx = mouseTileX - px;
  const dy = mouseTileY - py;
  const dist = Math.hypot(dx, dy);
  const maxR = Math.max(0.5, CONFIG.throwMaxRange);
  const rawX = dist <= maxR ? mouseTileX : px + (dx / dist) * maxR;
  const rawY = dist <= maxR ? mouseTileY : py + (dy / dist) * maxR;

  const ray = raycastSegments(px, py, rawX, rawY, wallSegments, 0.18);
  const distRatio = ray.fullDist > 1e-4 ? Math.max(0.15, ray.dist / ray.fullDist) : 1;
  return {
    x: ray.x,
    y: ray.y,
    blockedByWall: ray.hit,
    distRatio
  };
}

export function completeDelivery(
  game: GameState,
  isDirectPass: boolean,
  wasCleanThrow: boolean,
  onWin: () => void,
  onHighScore: (score: number) => void
): void {
  game.deliveredCount++;

  if (CONFIG.gameMode === "endless") {
    const pts = isDirectPass ? CONFIG.directPassPoints : CONFIG.throwPoints;
    game.score += pts;
    if (game.score > game.highScore) {
      game.highScore = game.score;
      onHighScore(game.highScore);
    }
    syncTeacherThresholds(game);

    const cueLabel = isDirectPass
      ? `DIRECT PASS +${pts}!`
      : wasCleanThrow
      ? `CLEAN CATCH +${pts}!`
      : `CAUGHT +${pts}!`;
    if (isDirectPass) {
      game.stats.directPasses++;
      dropAlertness(game, CONFIG.alertDropOnCleanDelivery);
      addFloatingCue(game, game.friend.x, game.friend.y - 1.68, cueLabel, "#4ade80");
    } else if (wasCleanThrow) {
      dropAlertness(game, CONFIG.alertDropOnCleanDelivery);
      addFloatingCue(game, game.friend.x, game.friend.y - 1.68, cueLabel, "#4ade80");
    } else {
      addFloatingCue(game, game.friend.x, game.friend.y - 1.68, cueLabel, "#38bdf8");
    }
  } else {
    if (isDirectPass) {
      game.stats.directPasses++;
      dropAlertness(game, CONFIG.alertDropOnCleanDelivery);
      addFloatingCue(game, game.friend.x, game.friend.y - 1.68, "DIRECT PASS!", "#4ade80");
    } else if (wasCleanThrow) {
      dropAlertness(game, CONFIG.alertDropOnCleanDelivery);
      addFloatingCue(game, game.friend.x, game.friend.y - 1.68, "CLEAN CATCH!", "#4ade80");
    } else {
      addFloatingCue(game, game.friend.x, game.friend.y - 1.68, "CAUGHT!", "#38bdf8");
    }
  }

  SFX.catch();

  if (CONFIG.gameMode === "prototype" && game.deliveredCount >= CONFIG.answersNeeded) {
    onWin();
    return;
  }

  game.friend.requestedSubject = pickNextSubject(game.friend.requestedSubject);

  // Endless v1: Friend alternates to a different Exam Hall bench after every delivery
  if (CONFIG.gameMode === "endless") {
    game.friend.deskIndex = pickNextFriendDeskIndex(rand, game.friend.deskIndex);
    rebuildMapGeometry(game);
    game.friend.moveHighlightTimer = 1.8;
    game.friend.directPassLocked =
      distToRectEdge(game.player.x, game.player.y, friendDesk) <= CONFIG.passRadius;
    addFloatingCue(game, game.friend.x, game.friend.y - 1.2, "FRIEND MOVED!", "#fbbf24", 1.4);
  }
}

export function releaseThrow(
  game: GameState,
  mouseTileX: number,
  mouseTileY: number
): void {
  const chit = getActiveChit(game);
  if (!chit) return;

  const target = getAimTarget(game, mouseTileX, mouseTileY);
  const clampedX = Math.max(1.15, Math.min(26.85, target.x));
  const clampedY = Math.max(1.15, Math.min(14.85, target.y));

  game.inventory[game.activeSlot] = null;
  selectNextOccupiedSlot(game);
  game.stats.throws++;
  SFX.throw();

  game.projectiles.push({
    id: chit.id,
    subject: chit.subject,
    startX: game.player.x,
    startY: game.player.y,
    endX: clampedX,
    endY: clampedY,
    x: game.player.x,
    y: game.player.y,
    elapsed: 0,
    duration: Math.max(0.08, CONFIG.throwFlightTime * target.distRatio),
    crossedTeachers: new Set<number>()
  });
}

export function updateStationsAndWriting(
  game: GameState,
  dt: number,
  playerMoved: boolean,
  isWriteHeld: boolean
): void {
  const p = game.player;
  if (game.fullCueCooldown > 0) game.fullCueCooldown -= dt;

  let nearStation = null;
  for (const st of STATIONS) {
    if (Math.hypot(p.x - st.x, p.y - st.y) <= CONFIG.stationRadius) {
      nearStation = st;
      break;
    }
  }

  if (!nearStation || !isWriteHeld || playerMoved) {
    p.isWriting = false;
    p.writeProgress = 0;
    p.writeTickTimer = 0;
    return;
  }

  if (getInventoryCount(game) >= CONFIG.maxChits) {
    p.isWriting = false;
    p.writeProgress = 0;
    if (game.fullCueCooldown <= 0) {
      addFloatingCue(game, p.x, p.y - 0.8, "INVENTORY FULL", "#fbbf24");
      game.fullCueCooldown = 1.1;
    }
    return;
  }

  p.isWriting = true;
  p.writeProgress += dt / Math.max(0.1, CONFIG.writeTime);
  p.writeTickTimer += dt;
  if (p.writeTickTimer >= 0.45) {
    p.writeTickTimer = 0;
    SFX.writeTick();
  }

  if (p.writeProgress >= 1) {
    p.writeProgress = 0;
    p.isWriting = false;
    addChitToInventory(game, nearStation.subject);
    SFX.pickup();
    addFloatingCue(
      game,
      p.x,
      p.y - 0.8,
      `+1 ${SUBJECT_MAP[nearStation.subject].label.toUpperCase()}`,
      SUBJECT_MAP[nearStation.subject].light
    );
  }
}

export function updateDirectPass(
  game: GameState,
  onWin: () => void,
  onHighScore: (score: number) => void
): void {
  const p = game.player;
  const dEdge = distToRectEdge(p.x, p.y, friendDesk);
  if (dEdge > CONFIG.passRadius) {
    game.friend.directPassLocked = false;
    return;
  }
  if (game.friend.directPassLocked) return;
  if (game.friend.receiveTimer > 0) return;
  if (!hasLineOfSight(p.x, p.y, game.friend.x, game.friend.y, wallSegments)) return;

  for (let i = 0; i < CONFIG.maxChits; i++) {
    const item = game.inventory[i];
    if (item && item.subject === game.friend.requestedSubject) {
      game.inventory[i] = null;
      selectNextOccupiedSlot(game);
      game.friend.directPassLocked = true;
      completeDelivery(game, true, true, onWin, onHighScore);
      return;
    }
  }
}

export function updateProjectiles(
  game: GameState,
  dt: number,
  onLoss: LossHandler
): void {
  for (let i = game.projectiles.length - 1; i >= 0; i--) {
    const proj = game.projectiles[i];
    const prevX = proj.x;
    const prevY = proj.y;

    proj.elapsed += dt;
    const t = Math.min(1, proj.elapsed / proj.duration);
    proj.x = proj.startX + (proj.endX - proj.startX) * t;
    proj.y = proj.startY + (proj.endY - proj.startY) * t;

    if (proj.crossedTeachers.size === 0) {
      let nearestTeacher = null;
      let nearestDist = Infinity;
      for (const teacher of game.teachers) {
        if (!isTeacherConeDetectingAlerts(teacher)) continue;
        if (segmentIntersectsPolygon(prevX, prevY, proj.x, proj.y, teacher.conePoly)) {
          const d = Math.hypot(teacher.x - proj.x, teacher.y - proj.y);
          if (d < nearestDist) {
            nearestDist = d;
            nearestTeacher = teacher;
          }
        }
      }
      if (nearestTeacher) {
        proj.crossedTeachers.add(nearestTeacher.id);
        game.stats.crossings++;
        addAlertness(game, CONFIG.alertPerCrossing);
        alertTeacher(game, nearestTeacher, { x: proj.startX, y: proj.startY }, null);
      }
    }

    if (t >= 1) {
      game.projectiles.splice(i, 1);
      const distToFriend = Math.hypot(proj.endX - game.friend.x, proj.endY - game.friend.y);
      const inCatchZone = distToFriend <= CONFIG.catchZoneRadius;
      const matchesRequest = proj.subject === game.friend.requestedSubject;

      if (inCatchZone && matchesRequest && game.friend.receiveTimer <= 0) {
        game.friend.receiveTimer = Math.max(0.01, CONFIG.receiveExposureTime);
        game.friend.pendingCleanThrow = proj.crossedTeachers.size === 0;

        for (const teacher of game.teachers) {
          if (isTeacherConeLethal(teacher) && isFriendDeskCoveredByCone(game, teacher)) {
            teacher.state = "Caught";
            const label =
              teacher.role === "corridor"
                ? "Corridor Teacher (C1)"
                : `Exam Hall Teacher (${teacher.name})`;
            onLoss(
              "Friend Caught!",
              `${label} saw the thrown chit land on your friend's desk.`,
              "Friend caught"
            );
            return;
          }
        }
      } else {
        const spot = landingSpot(proj.endX, proj.endY);
        game.floorChits.push({
          id: nextChitId++,
          subject: proj.subject,
          x: spot.x,
          y: spot.y,
          pulsePhase: 0
        });
        game.stats.misses++;
        if (!matchesRequest || distToFriend > CONFIG.catchZoneRadius * 2.0) {
          game.stats.decoysThrown++;
        }
        addAlertness(game, CONFIG.alertPerMiss);
        addFloatingCue(
          game,
          spot.x,
          spot.y - 0.4,
          matchesRequest ? (inCatchZone ? "FRIEND BUSY!" : "MISSED!") : "WRONG / DECOY",
          "#fbbf24"
        );
      }
    }
  }
}

export function updateFriend(
  game: GameState,
  dt: number,
  onWin: () => void,
  onHighScore: (score: number) => void
): void {
  if (game.friend.moveHighlightTimer > 0) {
    game.friend.moveHighlightTimer = Math.max(0, game.friend.moveHighlightTimer - dt);
  }
  if (game.friend.receiveTimer > 0) {
    game.friend.receiveTimer -= dt;
    if (game.friend.receiveTimer <= 0) {
      game.friend.receiveTimer = 0;
      completeDelivery(game, false, game.friend.pendingCleanThrow, onWin, onHighScore);
    }
  }
}

export function updateFloorChits(game: GameState, dt: number): void {
  const p = game.player;
  for (let i = game.floorChits.length - 1; i >= 0; i--) {
    const fc = game.floorChits[i];
    fc.pulsePhase += dt * 5;

    if (Math.hypot(p.x - fc.x, p.y - fc.y) <= CONFIG.pickupRadius) {
      if (getInventoryCount(game) < CONFIG.maxChits) {
        addChitToInventory(game, fc.subject);
        game.floorChits.splice(i, 1);
        SFX.pickup();
        addFloatingCue(game, p.x, p.y - 0.8, "PICKED UP", "#60a5fa");
      }
    }
  }
}
