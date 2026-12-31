import { addAlertness, addFloatingCue } from "./alertness.ts";
import { SFX } from "./audio.ts";
import { CONFIG } from "./config.ts";
import { angleDiff, hasLineOfSight, normalizeAngle, raySegmentDist } from "./geometry.ts";
import {
  DOOR_POS,
  THRESHOLD_X,
  activeMapData,
  allSegments,
  allSegmentsNoFriend,
  findPath,
  friendDesk
} from "./map.ts";
import type { GameState, Point, Segment, Teacher } from "./types.ts";

/** What players see for each teacher code in the map data. */
const TEACHER_NAMES: Record<string, string> = {
  C1: "Ms. Dsouza",
  T1: "Mr. Rao",
  T2: "Mrs. Iyer",
  T3: "Mr. Khan"
};

export function createTeachers(): Teacher[] {
  return activeMapData.teachers.map((spec, idx) => {
    const route = spec.route.length > 0 ? spec.route.map((p) => ({ ...p })) : [{ ...DOOR_POS }];
    const safeStartIdx = Math.max(0, Math.min(route.length - 1, spec.startWaypointIdx));
    const isDefaultActive = spec.tagInIndex < 0;
    const startPt = isDefaultActive ? route[safeStartIdx] : DOOR_POS;
    return {
      id: idx,
      name: TEACHER_NAMES[spec.name] ?? spec.name,
      role: spec.role,
      tagInIndex: spec.tagInIndex,
      hallIndex: spec.hallIndex,
      x: startPt.x,
      y: startPt.y,
      radius: 0.34,
      facing: spec.startFacing,
      route,
      startWaypointIdx: safeStartIdx,
      waypointIdx: safeStartIdx,
      state: isDefaultActive ? "Patrol" : "Inactive",
      stateTimer: 0,
      investigateOriginFacing: 0,
      investigateTarget: null,
      targetFloorChitId: null,
      queuedAlert: null,
      wantsToExit: false,
      path: [],
      flashTimer: 0,
      conePoly: []
    };
  });
}

export function getTeacherBaseSpeed(teacher: Teacher): number {
  const stepCount = teacher.role === "corridor" ? 0 : Math.max(0, teacher.hallIndex);
  return CONFIG.baseTeacherSpeed * (1 + stepCount * (CONFIG.teacherSpeedStep / 100));
}

export function getTeacherConeRange(teacher: Teacher): number {
  return Math.max(0.5, teacher.role === "corridor" ? CONFIG.corridorConeRange : CONFIG.coneRange);
}

export function isTeacherConeLethal(teacher: Teacher): boolean {
  if (teacher.state === "Inactive" || teacher.state === "Caught") return false;
  if (teacher.state === "Entering" && teacher.y < 1.5) return false;
  if (teacher.state === "Exiting" && teacher.y < 1.5) return false;
  if (teacher.state === "Cooldown") return Boolean(CONFIG.cooldownConeActive);
  return true;
}

export function isTeacherConeDetectingAlerts(teacher: Teacher): boolean {
  if (teacher.state === "Inactive" || teacher.state === "Caught" || teacher.state === "Exiting") return false;
  if (teacher.state === "Entering" && teacher.y < 1.5) return false;
  if (teacher.state === "Cooldown") return Boolean(CONFIG.cooldownConeActive);
  return true;
}

export function computeVisionConePolygon(teacher: Teacher): Point[] {
  const range = getTeacherConeRange(teacher);
  const halfRad = ((Math.max(5, Math.min(359, CONFIG.coneAngle)) * Math.PI) / 180) / 2;
  const ox = teacher.x;
  const oy = teacher.y;
  const baseAngle = teacher.facing;

  const nearbySegs: Segment[] = [];
  const angles: number[] = [];

  const arcSteps = Math.max(12, Math.ceil(CONFIG.coneAngle / 2.5));
  for (let i = 0; i <= arcSteps; i++) {
    angles.push(-halfRad + (2 * halfRad * i) / arcSteps);
  }

  for (let i = 0; i < allSegments.length; i++) {
    const s = allSegments[i];
    const minX = Math.min(s.x1, s.x2);
    const maxX = Math.max(s.x1, s.x2);
    const minY = Math.min(s.y1, s.y2);
    const maxY = Math.max(s.y1, s.y2);
    if (maxX < ox - range || minX > ox + range || maxY < oy - range || minY > oy + range) {
      continue;
    }
    nearbySegs.push(s);

    const verts: [number, number][] = [
      [s.x1, s.y1],
      [s.x2, s.y2]
    ];
    for (const [vx, vy] of verts) {
      const dist = Math.hypot(vx - ox, vy - oy);
      if (dist > range * 1.15 || dist < 1e-5) continue;
      const rel = angleDiff(Math.atan2(vy - oy, vx - ox), baseAngle);
      if (rel >= -halfRad - 0.01 && rel <= halfRad + 0.01) {
        for (const eps of [-0.0005, 0, 0.0005]) {
          angles.push(Math.max(-halfRad, Math.min(halfRad, rel + eps)));
        }
      }
    }
  }

  angles.sort((a, b) => a - b);

  const poly: Point[] = [{ x: ox, y: oy }];
  let prevOffset = -999;

  for (let i = 0; i < angles.length; i++) {
    const offset = angles[i];
    if (Math.abs(offset - prevOffset) < 1e-6) continue;
    prevOffset = offset;

    const worldAngle = baseAngle + offset;
    const dx = Math.cos(worldAngle);
    const dy = Math.sin(worldAngle);
    let minDist = range;

    for (let j = 0; j < nearbySegs.length; j++) {
      const hit = raySegmentDist(ox, oy, dx, dy, minDist, nearbySegs[j]);
      if (hit < minDist) minDist = hit;
    }

    poly.push({
      x: ox + dx * minDist,
      y: oy + dy * minDist
    });
  }

  return poly;
}

export function isPointInVisionCone(
  teacher: Teacher,
  px: number,
  py: number,
  segments: Segment[] = allSegments,
  edgeMargin = 0
): boolean {
  const dx = px - teacher.x;
  const dy = py - teacher.y;
  const dist = Math.hypot(dx, dy);
  const margin = Math.max(0, edgeMargin);
  const effectiveRange = Math.max(0.5, getTeacherConeRange(teacher) - margin);
  if (dist > effectiveRange) return false;
  const halfRad = ((Math.max(5, Math.min(359, CONFIG.coneAngle)) * Math.PI) / 180) / 2;
  const ang = Math.atan2(dy, dx);
  const absRel = Math.abs(angleDiff(ang, teacher.facing));
  if (absRel > halfRad) return false;
  if (margin > 0 && dist > 0.5 && absRel > halfRad * 0.4) {
    const edgeDist = dist * Math.sin(halfRad - absRel);
    if (edgeDist < margin) return false;
  }
  return hasLineOfSight(teacher.x, teacher.y, px, py, segments);
}

export function isFriendDeskCoveredByCone(game: GameState, teacher: Teacher): boolean {
  const pts: Point[] = [
    { x: game.friend.x, y: game.friend.y },
    { x: friendDesk.x + 0.15, y: friendDesk.y + 0.15 },
    { x: friendDesk.x + friendDesk.w - 0.15, y: friendDesk.y + 0.15 },
    { x: friendDesk.x + 0.15, y: friendDesk.y + friendDesk.h - 0.15 },
    { x: friendDesk.x + friendDesk.w - 0.15, y: friendDesk.y + friendDesk.h - 0.15 }
  ];
  for (const p of pts) {
    if (isPointInVisionCone(teacher, p.x, p.y, allSegmentsNoFriend)) {
      return true;
    }
  }
  return false;
}

/**
 * Whether a floor note lies where this teacher is allowed to walk. Hall teachers
 * stay in the exam hall; the corridor teacher stays near their patrol line.
 */
export function canReachFloorChit(teacher: Teacher, chit: Point): boolean {
  if (teacher.role !== "corridor") return chit.x >= THRESHOLD_X - 0.1;
  const xs = teacher.route.map((p) => p.x);
  return chit.x >= Math.min(...xs) - 1.5 && chit.x <= Math.max(...xs) + 1.5;
}

function clampInvestigationPoint(tx: number, ty: number): Point {
  return {
    x: Math.max(THRESHOLD_X + 0.4, Math.min(26.2, tx)),
    y: Math.max(1.6, Math.min(14.4, ty))
  };
}

function startTeacherAlertedMove(
  game: GameState,
  teacher: Teacher,
  target: Point,
  floorChitId: number | null
): void {
  teacher.state = "Alerted";
  teacher.investigateTarget = target;
  teacher.targetFloorChitId = floorChitId;
  teacher.path = findPath(teacher.x, teacher.y, target.x, target.y);
  addFloatingCue(game, teacher.x, teacher.y - 0.75, "!", "#ef4444");
}

export function alertTeacher(
  game: GameState,
  teacher: Teacher,
  targetPos: Point,
  floorChitId: number | null = null
): void {
  // A floor note is fetched from where it lies; see canReachFloorChit.
  const clamped =
    floorChitId !== null
      ? { x: targetPos.x, y: targetPos.y }
      : clampInvestigationPoint(targetPos.x, targetPos.y);

  teacher.flashTimer = 0.65;
  SFX.alertSting();

  if (teacher.state === "Investigate" || teacher.state === "Cooldown") {
    teacher.queuedAlert = { pos: clamped, floorChitId };
    addFloatingCue(game, teacher.x, teacher.y - 0.75, "! QUEUED", "#f97316");
    return;
  }

  startTeacherAlertedMove(game, teacher, clamped, floorChitId);
}

function moveTeacherAlongPoint(
  teacher: Teacher,
  tx: number,
  ty: number,
  speed: number,
  dt: number
): boolean {
  const dx = tx - teacher.x;
  const dy = ty - teacher.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1e-5) return true;

  const targetFacing = Math.atan2(dy, dx);
  const diff = angleDiff(targetFacing, teacher.facing);
  const maxTurn = CONFIG.teacherTurnRate * dt;
  if (Math.abs(diff) <= maxTurn) teacher.facing = targetFacing;
  else teacher.facing = normalizeAngle(teacher.facing + Math.sign(diff) * maxTurn);

  const step = speed * dt;
  if (dist <= step) {
    teacher.x = tx;
    teacher.y = ty;
    return true;
  }
  teacher.x += (dx / dist) * step;
  teacher.y += (dy / dist) * step;
  return false;
}

function followPath(teacher: Teacher, speed: number, dt: number): boolean {
  if (!teacher.path || teacher.path.length === 0) return true;
  const next = teacher.path[0];
  const reached = moveTeacherAlongPoint(teacher, next.x, next.y, speed, dt);
  if (reached) {
    teacher.path.shift();
  }
  return teacher.path.length === 0;
}

function findNearestRouteIndex(teacher: Teacher): number {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < teacher.route.length; i++) {
    const d = Math.hypot(teacher.route[i].x - teacher.x, teacher.route[i].y - teacher.y);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export type LossHandler = (title: string, reason: string, statReason: string) => void;

export function updateTeachers(game: GameState, dt: number, onLoss: LossHandler): void {
  for (const t of game.teachers) {
    if (t.state === "Inactive" || t.state === "Caught") continue;
    if (t.flashTimer > 0) t.flashTimer = Math.max(0, t.flashTimer - dt);

    const baseSpeed = getTeacherBaseSpeed(t);

    if (t.state === "Entering") {
      if (followPath(t, baseSpeed, dt)) {
        t.state = "Patrol";
        t.waypointIdx = (t.waypointIdx + 1) % t.route.length;
      }
    } else if (t.state === "Patrol") {
      const wp = t.route[t.waypointIdx];
      if (moveTeacherAlongPoint(t, wp.x, wp.y, baseSpeed, dt)) {
        const nextIdx = (t.waypointIdx + 1) % t.route.length;
        t.waypointIdx = nextIdx;
        if (t.wantsToExit && nextIdx === t.startWaypointIdx) {
          t.state = "Exiting";
          t.path = findPath(t.x, t.y, DOOR_POS.x, DOOR_POS.y);
        }
      }
    } else if (t.state === "Alerted") {
      const alertSpeed = baseSpeed * (1 + CONFIG.alertSpeedBoost / 100);
      const done = followPath(t, alertSpeed, dt);

      if (t.targetFloorChitId !== null) {
        const chitIdx = game.floorChits.findIndex((c) => c.id === t.targetFloorChitId);
        if (chitIdx !== -1) {
          const chit = game.floorChits[chitIdx];
          const dChit = Math.hypot(chit.x - t.x, chit.y - t.y);
          if (dChit <= CONFIG.confiscateDistance || done) {
            game.floorChits.splice(chitIdx, 1);
            game.stats.confiscations++;
            addAlertness(game, CONFIG.alertOnConfiscation);
            addFloatingCue(game, chit.x, chit.y - 0.5, "CONFISCATED!", "#ef4444");
            SFX.confiscate();
            t.targetFloorChitId = null;
            t.state = "Investigate";
            t.stateTimer = CONFIG.investigateTime;
            t.investigateOriginFacing = t.facing;
          }
        } else if (done) {
          t.targetFloorChitId = null;
          t.state = "Investigate";
          t.stateTimer = CONFIG.investigateTime;
          t.investigateOriginFacing = t.facing;
        }
      } else if (done) {
        t.state = "Investigate";
        t.stateTimer = CONFIG.investigateTime;
        t.investigateOriginFacing = t.facing;
      }
    } else if (t.state === "Investigate") {
      t.stateTimer -= dt;
      const elapsed = CONFIG.investigateTime - t.stateTimer;
      t.facing = normalizeAngle(
        t.investigateOriginFacing +
          Math.sin(elapsed * CONFIG.investigateSweepSpeed) * CONFIG.investigateSweepRad
      );
      if (t.stateTimer <= 0) {
        t.state = "Cooldown";
        t.stateTimer = CONFIG.cooldownTime;
      }
    } else if (t.state === "Cooldown") {
      t.stateTimer -= dt;
      if (t.stateTimer <= 0) {
        if (t.queuedAlert) {
          const q = t.queuedAlert;
          t.queuedAlert = null;
          startTeacherAlertedMove(game, t, q.pos, q.floorChitId);
        } else if (t.wantsToExit) {
          t.state = "Exiting";
          t.path = findPath(t.x, t.y, DOOR_POS.x, DOOR_POS.y);
        } else {
          t.state = "Return";
          t.waypointIdx = findNearestRouteIndex(t);
          const wp = t.route[t.waypointIdx];
          t.path = findPath(t.x, t.y, wp.x, wp.y);
        }
      }
    } else if (t.state === "Return") {
      if (followPath(t, baseSpeed, dt)) {
        t.state = "Patrol";
      }
    } else if (t.state === "Exiting") {
      if (followPath(t, baseSpeed, dt)) {
        t.state = "Inactive";
        t.wantsToExit = false;
        t.queuedAlert = null;
        t.conePoly = [];
        game.doorOpenTimer = 1.2;
        addFloatingCue(game, DOOR_POS.x, DOOR_POS.y + 0.8, `${t.name} EXITED`, "#94a3b8");
        continue;
      }
    }

    t.conePoly = computeVisionConePolygon(t);

    if (isTeacherConeLethal(t)) {
      if (isPointInVisionCone(t, game.player.x, game.player.y, allSegments, CONFIG.coneEdgeMargin)) {
        t.state = "Caught";
        const label = t.name;
        onLoss("Caught by Teacher!", `${label} spotted you.`, "Player seen");
        return;
      }

      if (game.friend.receiveTimer > 0 && isFriendDeskCoveredByCone(game, t)) {
        t.state = "Caught";
        const label = t.name;
        onLoss("Friend Caught!", `${label} spotted your friend catching the chit.`, "Friend caught");
        return;
      }
    }

    if (isTeacherConeDetectingAlerts(t) && game.floorChits.length > 0) {
      const busyWithChit = t.state === "Alerted" && t.targetFloorChitId !== null;
      for (const fc of game.floorChits) {
        if (busyWithChit || t.queuedAlert) break;
        if (canReachFloorChit(t, fc) && isPointInVisionCone(t, fc.x, fc.y, allSegments)) {
          alertTeacher(game, t, { x: fc.x, y: fc.y }, fc.id);
          break;
        }
      }
    }
  }
}
