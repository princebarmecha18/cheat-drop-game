import {
  CANVAS_H,
  CANVAS_W,
  CONFIG,
  MAP_COLS,
  MAP_ROWS,
  SUBJECT_MAP,
  TILE_SIZE
} from "./config.ts";
import { getActiveChit, getAimTarget, getInventoryCount } from "./delivery.ts";
import {
  BASE_WALLS,
  DOOR_RECT,
  SHELVES,
  STATIONS,
  THRESHOLD_X,
  activeExamDesks,
  friendDesk
} from "./map.ts";
import type { GameState, Station, SubjectId } from "./types.ts";

export interface RenderInput {
  isAiming: boolean;
  mouseTileX: number;
  mouseTileY: number;
}

function drawSubjectIcon(
  ctx: CanvasRenderingContext2D,
  subjectId: SubjectId,
  cx: number,
  cy: number,
  size: number
): void {
  const s = SUBJECT_MAP[subjectId];
  if (!s) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = "#ffffff";
  ctx.fillStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (subjectId === "maths") {
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.55);
    ctx.lineTo(size * 0.5, size * 0.45);
    ctx.lineTo(-size * 0.5, size * 0.45);
    ctx.closePath();
    ctx.stroke();
  } else if (subjectId === "chemistry") {
    ctx.beginPath();
    ctx.moveTo(-size * 0.18, -size * 0.52);
    ctx.lineTo(size * 0.18, -size * 0.52);
    ctx.moveTo(-size * 0.14, -size * 0.52);
    ctx.lineTo(-size * 0.14, -size * 0.08);
    ctx.lineTo(-size * 0.44, size * 0.48);
    ctx.lineTo(size * 0.44, size * 0.48);
    ctx.lineTo(size * 0.14, -size * 0.08);
    ctx.lineTo(size * 0.14, -size * 0.52);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.rect(-size * 0.45, -size * 0.36, size * 0.9, size * 0.72);
    ctx.moveTo(0, -size * 0.36);
    ctx.lineTo(0, size * 0.36);
    ctx.moveTo(-size * 0.3, -size * 0.12);
    ctx.lineTo(-size * 0.1, -size * 0.12);
    ctx.moveTo(size * 0.1, 0.05);
    ctx.lineTo(size * 0.3, 0.05);
    ctx.stroke();
  }
  ctx.restore();
}

export function renderGame(
  ctx: CanvasRenderingContext2D,
  game: GameState,
  input: RenderInput,
  nearStation: Station | null
): void {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

  // 1. Floors: Library (left) & Exam Hall (right)
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 0, THRESHOLD_X * TILE_SIZE, CANVAS_H);
  ctx.fillStyle = "#263349";
  ctx.fillRect(THRESHOLD_X * TILE_SIZE, 0, CANVAS_W - THRESHOLD_X * TILE_SIZE, CANVAS_H);

  ctx.strokeStyle = "rgba(148, 163, 184, 0.07)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= MAP_COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(x * TILE_SIZE, 0);
    ctx.lineTo(x * TILE_SIZE, CANVAS_H);
    ctx.stroke();
  }
  for (let y = 0; y <= MAP_ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * TILE_SIZE);
    ctx.lineTo(CANVAS_W, y * TILE_SIZE);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(148, 163, 184, 0.22)";
  ctx.font = "700 13px Inter, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("LIBRARY (SAFE WRITE ZONE)", (THRESHOLD_X - 0.8) * TILE_SIZE, 1.78 * TILE_SIZE);
  ctx.textAlign = "left";
  ctx.fillText("EXAM HALL", (THRESHOLD_X + 0.9) * TILE_SIZE, 1.78 * TILE_SIZE);

  // 2. Teacher Patrol Paths (Debug toggle)
  if (CONFIG.showPatrolPaths) {
    const routeColors = ["#f97316", "#ef4444", "#ec4899", "#a855f7"];
    game.teachers.forEach((t, idx) => {
      const color = routeColors[idx % routeColors.length];
      if (t.route.length >= 2) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.globalAlpha = t.state === "Inactive" ? 0.28 : 0.72;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(t.route[0].x * TILE_SIZE, t.route[0].y * TILE_SIZE);
        for (let i = 1; i < t.route.length; i++) {
          ctx.lineTo(t.route[i].x * TILE_SIZE, t.route[i].y * TILE_SIZE);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.setLineDash([]);

        t.route.forEach((wp, wIdx) => {
          const wx = wp.x * TILE_SIZE;
          const wy = wp.y * TILE_SIZE;
          ctx.beginPath();
          ctx.arc(wx, wy, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          if (wIdx === 0) {
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        });
        ctx.restore();
      }

      if (t.state !== "Inactive" && t.path.length > 0) {
        ctx.save();
        ctx.strokeStyle = "#38bdf8";
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(t.x * TILE_SIZE, t.y * TILE_SIZE);
        for (const pt of t.path) {
          ctx.lineTo(pt.x * TILE_SIZE, pt.y * TILE_SIZE);
        }
        ctx.stroke();
        ctx.restore();
      }
    });
  }

  // 2b. Teacher Vision Cones
  for (const t of game.teachers) {
    if (t.state === "Inactive" || t.conePoly.length < 3) continue;
    const dimmed = t.state === "Cooldown" && !CONFIG.cooldownConeActive;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(t.conePoly[0].x * TILE_SIZE, t.conePoly[0].y * TILE_SIZE);
    for (let i = 1; i < t.conePoly.length; i++) {
      ctx.lineTo(t.conePoly[i].x * TILE_SIZE, t.conePoly[i].y * TILE_SIZE);
    }
    ctx.closePath();

    if (dimmed) {
      ctx.fillStyle = "rgba(148, 163, 184, 0.16)";
      ctx.strokeStyle = "rgba(203, 213, 225, 0.35)";
    } else {
      ctx.fillStyle = "rgba(239, 68, 68, 0.26)";
      ctx.strokeStyle = "rgba(248, 113, 113, 0.65)";
    }
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  // 3. Stations in Library
  for (const st of STATIONS) {
    const sub = SUBJECT_MAP[st.subject];
    const sx = st.x * TILE_SIZE;
    const sy = st.y * TILE_SIZE;
    const isNear = nearStation === st;

    ctx.beginPath();
    ctx.arc(sx, sy, CONFIG.stationRadius * TILE_SIZE, 0, Math.PI * 2);
    ctx.fillStyle = isNear ? `${sub.color}33` : `${sub.color}18`;
    ctx.fill();
    ctx.strokeStyle = isNear ? sub.light : `${sub.color}66`;
    ctx.lineWidth = isNear ? 2 : 1.5;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = sub.color;
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(sx - 18, sy - 18, 36, 36, 8);
    ctx.fill();
    ctx.stroke();

    drawSubjectIcon(ctx, st.subject, sx, sy, 18);

    ctx.fillStyle = sub.light;
    ctx.font = "700 11px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(sub.label.toUpperCase(), sx, sy + 30);
  }

  // 4. Friend pass radius & catch zone indicators
  const fx = game.friend.x * TILE_SIZE;
  const fy = game.friend.y * TILE_SIZE;

  const passPx = CONFIG.passRadius * TILE_SIZE;
  ctx.save();
  ctx.strokeStyle = "rgba(74, 222, 128, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.roundRect(
    friendDesk.x * TILE_SIZE - passPx,
    friendDesk.y * TILE_SIZE - passPx,
    friendDesk.w * TILE_SIZE + passPx * 2,
    friendDesk.h * TILE_SIZE + passPx * 2,
    passPx
  );
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(fx, fy, CONFIG.catchZoneRadius * TILE_SIZE, 0, Math.PI * 2);
  ctx.fillStyle = input.isAiming ? "rgba(56, 189, 248, 0.14)" : "rgba(56, 189, 248, 0.06)";
  ctx.fill();
  ctx.strokeStyle = input.isAiming ? "rgba(56, 189, 248, 0.8)" : "rgba(56, 189, 248, 0.3)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // 5. Walls, Shelves, Desks, Door
  for (const rect of BASE_WALLS) {
    ctx.fillStyle = "#475569";
    ctx.fillRect(rect.x * TILE_SIZE, rect.y * TILE_SIZE, rect.w * TILE_SIZE, rect.h * TILE_SIZE);
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(rect.x * TILE_SIZE, rect.y * TILE_SIZE, rect.w * TILE_SIZE, rect.h * TILE_SIZE);
  }

  ctx.save();
  const doorOpen = game.doorOpenTimer > 0;
  ctx.fillStyle = doorOpen ? "#f97316" : "#92400e";
  ctx.fillRect(DOOR_RECT.x * TILE_SIZE, DOOR_RECT.y * TILE_SIZE, DOOR_RECT.w * TILE_SIZE, DOOR_RECT.h * TILE_SIZE);
  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 2;
  ctx.strokeRect(DOOR_RECT.x * TILE_SIZE, DOOR_RECT.y * TILE_SIZE, DOOR_RECT.w * TILE_SIZE, DOOR_RECT.h * TILE_SIZE);
  ctx.fillStyle = "#fef3c7";
  ctx.font = "700 10px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("DOOR", (DOOR_RECT.x + DOOR_RECT.w / 2) * TILE_SIZE, (DOOR_RECT.y + 0.56) * TILE_SIZE);
  ctx.restore();

  for (const shelf of SHELVES) {
    ctx.fillStyle = "#78350f";
    ctx.fillRect(shelf.x * TILE_SIZE, shelf.y * TILE_SIZE, shelf.w * TILE_SIZE, shelf.h * TILE_SIZE);
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 2;
    ctx.strokeRect(shelf.x * TILE_SIZE, shelf.y * TILE_SIZE, shelf.w * TILE_SIZE, shelf.h * TILE_SIZE);
  }

  for (const desk of activeExamDesks) {
    ctx.fillStyle = "#64748b";
    ctx.fillRect(desk.x * TILE_SIZE, desk.y * TILE_SIZE, desk.w * TILE_SIZE, desk.h * TILE_SIZE);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(desk.x * TILE_SIZE, desk.y * TILE_SIZE, desk.w * TILE_SIZE, desk.h * TILE_SIZE);
  }

  // Friend move highlight pulse (Endless v1)
  if (game.friend.moveHighlightTimer > 0) {
    const pulseAlpha = Math.min(1, game.friend.moveHighlightTimer / 0.6) *
      (0.5 + 0.5 * Math.sin(game.elapsed * 14));
    ctx.save();
    ctx.strokeStyle = `rgba(250, 204, 21, ${pulseAlpha.toFixed(2)})`;
    ctx.lineWidth = 4;
    ctx.strokeRect(
      friendDesk.x * TILE_SIZE - 5,
      friendDesk.y * TILE_SIZE - 5,
      friendDesk.w * TILE_SIZE + 10,
      friendDesk.h * TILE_SIZE + 10
    );
    ctx.restore();
  }

  // Friend's Desk
  ctx.fillStyle = "#1d4ed8";
  ctx.fillRect(friendDesk.x * TILE_SIZE, friendDesk.y * TILE_SIZE, friendDesk.w * TILE_SIZE, friendDesk.h * TILE_SIZE);
  ctx.strokeStyle = "#93c5fd";
  ctx.lineWidth = 2;
  ctx.strokeRect(friendDesk.x * TILE_SIZE, friendDesk.y * TILE_SIZE, friendDesk.w * TILE_SIZE, friendDesk.h * TILE_SIZE);

  // Friend avatar
  ctx.beginPath();
  ctx.arc(fx, fy, 12, 0, Math.PI * 2);
  ctx.fillStyle = game.friend.receiveTimer > 0 ? "#fde047" : "#38bdf8";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.stroke();

  if (game.friend.receiveTimer > 0) {
    const prog = 1 - game.friend.receiveTimer / Math.max(0.01, CONFIG.receiveExposureTime);
    ctx.beginPath();
    ctx.arc(fx, fy, 20, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // Friend Request Speech Bubble above desk
  const reqSub = SUBJECT_MAP[game.friend.requestedSubject];
  const bx = fx;
  const by = friendDesk.y * TILE_SIZE - 26;
  ctx.save();
  ctx.fillStyle = "#0f172a";
  ctx.strokeStyle = reqSub.light;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx - 22, by - 16, 44, 30, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = reqSub.color;
  ctx.beginPath();
  ctx.roundRect(bx - 18, by - 12, 36, 22, 5);
  ctx.fill();
  drawSubjectIcon(ctx, game.friend.requestedSubject, bx, by - 1, 15);
  ctx.restore();

  // 6. Pulsing Floor Chits
  for (const fc of game.floorChits) {
    const sub = SUBJECT_MAP[fc.subject];
    const x = fc.x * TILE_SIZE;
    const y = fc.y * TILE_SIZE;
    const pulse = 1 + Math.sin(fc.pulsePhase) * 0.28;

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, 13 * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = `${sub.light}aa`;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.translate(x, y);
    ctx.rotate(Math.PI / 10);
    ctx.fillStyle = sub.color;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.fillRect(-8, -6, 16, 12);
    ctx.strokeRect(-8, -6, 16, 12);
    ctx.restore();
  }

  // 7. Aim Dotted Arc & Landing Marker
  const activeChit = getActiveChit(game);
  if (input.isAiming && activeChit !== null) {
    const p = game.player;
    const target = getAimTarget(game, input.mouseTileX, input.mouseTileY);
    const sx = p.x * TILE_SIZE;
    const sy = p.y * TILE_SIZE;
    const ex = target.x * TILE_SIZE;
    const ey = target.y * TILE_SIZE;
    const activeSub = SUBJECT_MAP[activeChit.subject];

    ctx.save();
    const steps = 16;
    const arcLift = Math.min(48, Math.hypot(ex - sx, ey - sy) * 0.18);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const ax = sx + (ex - sx) * t;
      const ay = sy + (ey - sy) * t - Math.sin(t * Math.PI) * arcLift;
      ctx.beginPath();
      ctx.arc(ax, ay, i === steps ? 4 : 2.5, 0, Math.PI * 2);
      ctx.fillStyle = activeSub.light;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.setLineDash([4, 6]);
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.strokeStyle = "rgba(248, 250, 252, 0.25)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);

    const insideCatch =
      !target.blockedByWall &&
      Math.hypot(target.x - game.friend.x, target.y - game.friend.y) <= CONFIG.catchZoneRadius &&
      activeChit.subject === game.friend.requestedSubject;
    ctx.beginPath();
    ctx.arc(ex, ey, 11, 0, Math.PI * 2);
    ctx.strokeStyle = target.blockedByWall ? "#ef4444" : insideCatch ? "#4ade80" : activeSub.light;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex, ey, 4, 0, Math.PI * 2);
    ctx.fillStyle = target.blockedByWall ? "#ef4444" : insideCatch ? "#4ade80" : activeSub.color;
    ctx.fill();
    if (target.blockedByWall) {
      ctx.fillStyle = "#fca5a5";
      ctx.font = "800 10px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("WALL", ex, ey - 16);
    }
    ctx.restore();
  }

  // 8. In-flight Projectiles
  for (const proj of game.projectiles) {
    const sub = SUBJECT_MAP[proj.subject];
    const t = Math.min(1, proj.elapsed / proj.duration);
    const gx = proj.x * TILE_SIZE;
    const gy = proj.y * TILE_SIZE;
    const distPx = Math.hypot(
      (proj.endX - proj.startX) * TILE_SIZE,
      (proj.endY - proj.startY) * TILE_SIZE
    );
    const lift = Math.sin(t * Math.PI) * Math.min(48, distPx * 0.18);

    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(gx, gy, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(gx, gy - lift);
    ctx.rotate(t * Math.PI * 3);
    ctx.fillStyle = sub.color;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.fillRect(-8, -6, 16, 12);
    ctx.strokeRect(-8, -6, 16, 12);
    ctx.restore();
  }

  // 9. Teachers
  for (const t of game.teachers) {
    if (t.state === "Inactive") continue;
    const tx = t.x * TILE_SIZE;
    const ty = t.y * TILE_SIZE;
    const rPx = t.radius * TILE_SIZE;

    if (t.flashTimer > 0) {
      ctx.beginPath();
      ctx.arc(tx, ty, rPx + 10 * (t.flashTimer / 0.65), 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(251, 191, 36, 0.9)";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(tx, ty, rPx, 0, Math.PI * 2);
    ctx.fillStyle =
      t.state === "Alerted"
        ? "#ef4444"
        : t.state === "Cooldown"
        ? "#94a3b8"
        : t.role === "corridor"
        ? "#ea580c"
        : "#dc2626";
    ctx.fill();
    ctx.strokeStyle = t.role === "corridor" ? "#fed7aa" : "#fef2f2";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx + Math.cos(t.facing) * (rPx + 7), ty + Math.sin(t.facing) * (rPx + 7));
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 10px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(t.name, tx, ty);
    ctx.textBaseline = "alphabetic";

    let badge = "PATROL";
    let badgeColor = "#fca5a5";
    if (t.state === "Alerted") {
      badge = "! ALERTED";
      badgeColor = "#f87171";
    } else if (t.state === "Investigate") {
      badge = `? INVESTIGATE ${Math.ceil(t.stateTimer)}s`;
      badgeColor = "#facc15";
    } else if (t.state === "Cooldown") {
      badge = `~ COOLDOWN ${t.stateTimer.toFixed(1)}s`;
      badgeColor = "#cbd5e1";
    } else if (t.state === "Return") {
      badge = "RETURN";
      badgeColor = "#93c5fd";
    } else if (t.state === "Entering") {
      badge = "TAG IN";
      badgeColor = "#fb923c";
    } else if (t.state === "Exiting") {
      badge = "EXITING";
      badgeColor = "#94a3b8";
    }

    // Freeze cooldown glasses bob while paused using game.elapsed
    if (t.state === "Cooldown") {
      ctx.save();
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.5;
      const gy = ty - rPx - 22 + Math.sin(game.elapsed * 8) * 1.5;
      ctx.strokeRect(tx - 9, gy - 3, 7, 5);
      ctx.strokeRect(tx + 2, gy - 3, 7, 5);
      ctx.beginPath();
      ctx.moveTo(tx - 2, gy);
      ctx.lineTo(tx + 2, gy);
      ctx.stroke();
      ctx.restore();
    }

    ctx.font = "700 10px Inter, sans-serif";
    const textW = ctx.measureText(badge).width + 10;
    const labelY = t.state === "Cooldown" ? ty - rPx - 36 : ty - rPx - 18;
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.beginPath();
    ctx.roundRect(tx - textW / 2, labelY - 9, textW, 14, 4);
    ctx.fill();
    ctx.fillStyle = badgeColor;
    ctx.textAlign = "center";
    ctx.fillText(badge, tx, labelY + 1.5);
  }

  // 10. Player
  const p = game.player;
  const px = p.x * TILE_SIZE;
  const py = p.y * TILE_SIZE;
  const pr = p.radius * TILE_SIZE;

  if (p.isWriting) {
    const wp = Math.min(1, p.writeProgress);
    ctx.beginPath();
    ctx.arc(px, py, pr + 9, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(px, py, pr + 9, -Math.PI / 2, -Math.PI / 2 + wp * Math.PI * 2);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.fillStyle = "#22c55e";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  let pipOffset = 0;
  const count = getInventoryCount(game);
  if (count > 0) {
    const totalW = count * 10 - 2;
    for (let i = 0; i < CONFIG.maxChits; i++) {
      const item = game.inventory[i];
      if (!item) continue;
      const sub = SUBJECT_MAP[item.subject];
      const cx = px - totalW / 2 + pipOffset * 10 + 4;
      const cy = py + pr + 9;
      ctx.fillStyle = sub.color;
      ctx.fillRect(cx - 4, cy - 3, 8, 6);
      if (i === game.activeSlot) {
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - 5, cy - 4, 10, 8);
      }
      pipOffset++;
    }
  }

  if (nearStation && !p.isWriting && game.status === "playing") {
    const promptText =
      count >= CONFIG.maxChits ? "CHITS FULL" : "HOLD [E / SPACE] TO WRITE";
    ctx.font = "700 11px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = count >= CONFIG.maxChits ? "#f87171" : "#e2e8f0";
    ctx.fillText(promptText, px, py - pr - 12);
  }

  // 11. Floating Cues
  for (const cue of game.floatingCues) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, cue.timer / cue.duration));
    ctx.font = "800 12px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = cue.color;
    ctx.fillText(cue.text, cue.x * TILE_SIZE, cue.y * TILE_SIZE);
    ctx.restore();
  }
}
