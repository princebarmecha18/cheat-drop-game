import { CONFIG, TILE_SIZE } from "../config.ts";
import type { Teacher } from "../types.ts";
import type { Theme } from "./types.ts";

const TAU = Math.PI * 2;
/** Figures are drawn a little larger than their hitbox so faces stay readable. */
const FIGURE_SCALE = 1.35;
/** Screen pixels the head sits above the shoulders, which gives the sense of height. */
const HEAD_LIFT = 7;

export interface Outfit {
  coat: string;
  sleeve: string;
  collar: string;
  skin: string;
  hair: string;
  hairStyle: "short" | "bun";
  glasses?: boolean;
  moustache?: boolean;
  /** A sweater vest or blazer front across the shoulders. */
  vest?: string;
  tie?: string;
  badge?: string;
}

export interface FigureStyle {
  id: string;
  label: string;
  description: string;
  player: Outfit;
  friend: Outfit;
  teacher(teacher: Teacher): Outfit;
  /** "r, g, b" for each thing a vision cone can be saying. */
  beam: { dimmed: string; patrol: string; investigate: string; alerted: string };
  /** Dash pattern for the cone edge; empty draws a solid line. */
  edgeDash: number[];
  playerRing: string;
  seat: string;
}

interface Gait {
  x: number;
  y: number;
  /** Distance walked, which drives the step cycle so it freezes with the game. */
  stride: number;
  facing: number;
  moving: boolean;
}

const gaits = new WeakMap<object, Gait>();

function trackGait(who: object, x: number, y: number, facing?: number): Gait {
  let gait = gaits.get(who);
  if (!gait) {
    gait = { x, y, stride: 0, facing: facing ?? -Math.PI / 2, moving: false };
    gaits.set(who, gait);
  }
  const dx = x - gait.x;
  const dy = y - gait.y;
  const distance = Math.hypot(dx, dy);
  gait.moving = distance > 0.001;
  if (gait.moving) {
    gait.stride += distance;
    gait.facing = Math.atan2(dy, dx);
  }
  if (facing !== undefined) gait.facing = facing;
  gait.x = x;
  gait.y = y;
  return gait;
}

function ellipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  rotation = 0
): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** A person seen from above, with the head raised to suggest height. */
function drawFigure(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  outfit: Outfit,
  facing: number,
  stride: number,
  walking: boolean
): void {
  const s = r * FIGURE_SCALE;
  const fx = Math.cos(facing);
  const fy = Math.sin(facing);
  const step = walking ? Math.sin(stride * 9) : 0;
  const bob = walking ? Math.abs(Math.cos(stride * 9)) * 1.5 : 0;

  ctx.save();
  ellipse(ctx, x + 4, y + 6, s * 1.15, s * 0.8, "rgba(20, 8, 2, 0.35)");

  // Shoes swing along the direction of travel.
  for (const side of [-1, 1]) {
    const reach = step * side * s * 0.55;
    ellipse(
      ctx,
      x + fx * reach - fy * side * s * 0.36,
      y + fy * reach + fx * side * s * 0.36 + 2,
      s * 0.34,
      s * 0.23,
      "#2a1a12",
      facing
    );
  }

  const bodyY = y - 2 - bob;
  // Arms, swinging opposite to the legs.
  for (const side of [-1, 1]) {
    const swing = -step * side * s * 0.4;
    ellipse(
      ctx,
      x + fx * swing - fy * side * s * 0.92,
      bodyY + fy * swing + fx * side * s * 0.92,
      s * 0.3,
      s * 0.3,
      outfit.sleeve
    );
  }

  // Shoulders run across the facing direction.
  ctx.beginPath();
  ctx.ellipse(x, bodyY, s * 0.66, s * 1.0, facing, 0, TAU);
  ctx.fillStyle = outfit.coat;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "#2a150b";
  ctx.stroke();
  if (outfit.vest) {
    ellipse(ctx, x + fx * s * 0.1, bodyY + fy * s * 0.1, s * 0.5, s * 0.72, outfit.vest, facing);
  }
  ellipse(ctx, x + fx * s * 0.45, bodyY + fy * s * 0.45, s * 0.22, s * 0.22, outfit.collar);
  if (outfit.tie) {
    ctx.beginPath();
    ctx.moveTo(x + fx * s * 0.45, bodyY + fy * s * 0.45);
    ctx.lineTo(x + fx * s * 0.85, bodyY + fy * s * 0.85);
    ctx.strokeStyle = outfit.tie;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.strokeStyle = "#2a150b";
    ctx.lineWidth = 1.5;
  }
  if (outfit.badge) {
    ellipse(ctx, x + fx * s * 0.25 - fy * s * 0.6, bodyY + fy * s * 0.25 + fx * s * 0.6, 2.6, 2.6, outfit.badge);
  }

  const hx = x + fx * s * 0.1;
  const hy = bodyY - HEAD_LIFT + fy * s * 0.1;
  const hr = s * 0.68;

  if (outfit.hairStyle === "bun") {
    ellipse(ctx, hx - fx * hr, hy - fy * hr - 1, hr * 0.48, hr * 0.48, outfit.hair);
  }

  ellipse(ctx, hx, hy, hr, hr, outfit.skin);

  // Hair covers the back of the head, leaving the face on the facing side.
  ctx.save();
  ctx.beginPath();
  ctx.arc(hx, hy, hr, 0, TAU);
  ctx.clip();
  ellipse(ctx, hx - fx * hr * 0.8, hy - fy * hr * 0.8 - 2, hr * 1.05, hr * 1.05, outfit.hair);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(hx, hy, hr, 0, TAU);
  ctx.stroke();

  for (const side of [-1, 1]) {
    const ex = hx + fx * hr * 0.6 - fy * side * hr * 0.34;
    const ey = hy + fy * hr * 0.6 + fx * side * hr * 0.34;
    ellipse(ctx, ex, ey, 1.4, 1.4, "#24120a");
    if (outfit.glasses) {
      ctx.beginPath();
      ctx.arc(ex, ey, 3, 0, TAU);
      ctx.strokeStyle = "#f6e7c1";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  if (outfit.moustache) {
    ellipse(ctx, hx + fx * hr * 0.88, hy + fy * hr * 0.88, 1.8, 4, "#43342b", facing);
  }
  ctx.restore();
}

/** A ring on the floor that marks who matters to the player. */
function drawMarker(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y + 3, r * 1.6, r * 1.25, 0, 0, TAU);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();
}

export function drawNameTag(ctx: CanvasRenderingContext2D, x: number, y: number, name: string): void {
  ctx.save();
  ctx.font = "700 15px Caveat, cursive";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const width = ctx.measureText(name).width + 10;
  ctx.fillStyle = "rgba(20, 8, 2, 0.75)";
  ctx.beginPath();
  ctx.roundRect(x - width / 2, y - 8, width, 16, 5);
  ctx.fill();
  ctx.fillStyle = "#fbf0d4";
  ctx.fillText(name, x, y);
  ctx.restore();
}

/** A parchment bubble holding "!", "?" or dots. */
function drawMood(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  symbol: string,
  color: string,
  progress: number | null
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, TAU);
  ctx.fillStyle = "#fbf0d4";
  ctx.fill();
  ctx.strokeStyle = "#5a3418";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (progress !== null) {
    // Time left before the teacher gives up.
    ctx.beginPath();
    ctx.arc(x, y, 12.5, -Math.PI / 2, -Math.PI / 2 + progress * TAU);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  ctx.fillStyle = color;
  ctx.font = "700 19px Caveat, cursive";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(symbol, x, y + 0.5);
  ctx.restore();
}

function beamColor(style: FigureStyle, teacher: Teacher, dimmed: boolean): string {
  if (dimmed) return style.beam.dimmed;
  if (teacher.state === "Alerted") return style.beam.alerted;
  if (teacher.state === "Investigate") return style.beam.investigate;
  return style.beam.patrol;
}

/** A theme of people with faces and glowing vision cones, dressed by `style`. */
export function createFigureTheme(style: FigureStyle): Theme {
  return {
    id: style.id,
    label: style.label,
    description: style.description,

    drawCone(ctx, t, dimmed, game) {
      const ox = t.conePoly[0].x * TILE_SIZE;
      const oy = t.conePoly[0].y * TILE_SIZE;
      let reach = 1;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      for (const point of t.conePoly) {
        const px = point.x * TILE_SIZE;
        const py = point.y * TILE_SIZE;
        reach = Math.max(reach, Math.hypot(px - ox, py - oy));
        ctx.lineTo(px, py);
      }
      ctx.closePath();

      const color = beamColor(style, t, dimmed);
      const strength = dimmed ? 0.5 : 1;
      const beam = ctx.createRadialGradient(ox, oy, 0, ox, oy, reach);
      beam.addColorStop(0, `rgba(${color}, ${0.6 * strength})`);
      beam.addColorStop(0.65, `rgba(${color}, ${0.3 * strength})`);
      beam.addColorStop(1, `rgba(${color}, ${0.18 * strength})`);
      ctx.fillStyle = beam;
      ctx.fill();
      // A firm edge keeps the real detection boundary easy to judge.
      ctx.strokeStyle = `rgba(${color}, ${0.75 * strength})`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash(style.edgeDash);
      ctx.stroke();
      ctx.setLineDash([]);

      if (!dimmed) {
        // A slow ripple outward shows the beam is live.
        ctx.clip();
        const ripple = (game.elapsed * 0.55 + t.id * 0.37) % 1;
        ctx.beginPath();
        ctx.arc(ox, oy, reach * ripple, t.facing - 1.2, t.facing + 1.2);
        ctx.strokeStyle = `rgba(${color}, ${0.45 * (1 - ripple)})`;
        ctx.lineWidth = 7;
        ctx.stroke();
      }
      ctx.restore();
    },

    drawFriend(ctx, game) {
      const x = game.friend.x * TILE_SIZE;
      const y = game.friend.y * TILE_SIZE;
      const catching = game.friend.receiveTimer > 0;

      ctx.save();
      ctx.fillStyle = style.seat;
      ctx.beginPath();
      ctx.roundRect(x - 13, y + 7, 26, 10, 4);
      ctx.fill();
      ctx.restore();

      drawFigure(ctx, x, y, 12, style.friend, -Math.PI / 2 + Math.sin(game.elapsed * 1.6) * 0.18, 0, false);

      if (catching) {
        const progress = 1 - game.friend.receiveTimer / Math.max(0.01, CONFIG.receiveExposureTime);
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y - 3, 20, -Math.PI / 2, -Math.PI / 2 + progress * TAU);
        ctx.strokeStyle = "#ffd75e";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      }
    },

    drawTeacher(ctx, t, game) {
      const x = t.x * TILE_SIZE;
      const y = t.y * TILE_SIZE;
      const r = t.radius * TILE_SIZE;
      const gait = trackGait(t, t.x, t.y, t.facing);

      if (t.flashTimer > 0) {
        drawMarker(ctx, x, y, r + 6 * (t.flashTimer / 0.65), "rgba(255, 190, 60, 0.95)");
      }
      const outfit = style.teacher(t);
      drawFigure(ctx, x, y, r, outfit, t.facing, gait.stride, gait.moving);
      drawNameTag(ctx, x, y + r * FIGURE_SCALE + 14, t.name);

      const moodY = y - r - HEAD_LIFT - 16;
      if (t.state === "Alerted") {
        drawMood(ctx, x, moodY + Math.sin(game.elapsed * 12) * 1.5, "!", "#c62815", null);
      } else if (t.state === "Investigate") {
        const left = Math.max(0, Math.min(1, t.stateTimer / Math.max(0.01, CONFIG.investigateTime)));
        drawMood(ctx, x, moodY, "?", "#c4700f", left);
      } else if (t.state === "Cooldown") {
        drawMood(ctx, x, moodY, "…", "#7a6650", null);
      }
    },

    drawPlayer(ctx, game) {
      const p = game.player;
      const x = p.x * TILE_SIZE;
      const y = p.y * TILE_SIZE;
      const r = p.radius * TILE_SIZE;
      const gait = trackGait(p, p.x, p.y);
      drawMarker(ctx, x, y, r, style.playerRing);
      drawFigure(ctx, x, y, r, style.player, gait.facing, gait.stride, gait.moving);
    }
  };
}
