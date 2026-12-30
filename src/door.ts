import { TILE_SIZE } from "./config.ts";
import { DOOR_POS, DOOR_RECT } from "./map.ts";
import type { GameState } from "./types.ts";

/** Seconds for the leaves to swing fully open or shut. */
const SWING_TIME = 0.35;
/** The door starts to close once this much of the game's door timer is left. */
const CLOSE_AT = 0.4;

let openness = 0;
let lastElapsed = 0;

/** Follows the game clock, so the swing freezes on pause and resets on restart. */
function updateOpenness(game: GameState): number {
  const dt = game.elapsed - lastElapsed;
  lastElapsed = game.elapsed;
  if (dt < 0 || game.elapsed === 0) openness = 0;

  // A leaving teacher opens the door on the way up to it.
  const leaving = game.teachers.some(
    (t) => t.state === "Exiting" && Math.hypot(t.x - DOOR_POS.x, t.y - DOOR_POS.y) < 1.6
  );
  const target = leaving || game.doorOpenTimer > CLOSE_AT ? 1 : 0;
  const step = Math.max(0, dt) / SWING_TIME;
  openness += Math.max(-step, Math.min(step, target - openness));
  return openness;
}

/** A pair of wooden doors that swing into the room. */
export function drawDoor(ctx: CanvasRenderingContext2D, game: GameState): void {
  const x = DOOR_RECT.x * TILE_SIZE;
  const y = DOOR_RECT.y * TILE_SIZE;
  const w = DOOR_RECT.w * TILE_SIZE;
  const h = DOOR_RECT.h * TILE_SIZE;
  const open = updateOpenness(game);
  const angle = (open * open * (3 - 2 * open)) * Math.PI * 0.46;
  const leaf = w / 2;

  ctx.save();
  // Stone frame and the dark corridor behind it.
  ctx.fillStyle = "#c9b58f";
  ctx.fillRect(x - 5, y - 3, w + 10, h + 3);
  ctx.fillStyle = "#120a07";
  ctx.fillRect(x, y, w, h);

  if (open > 0) {
    // Corridor light spilling onto the floor.
    const light = ctx.createLinearGradient(0, y, 0, y + h + 34);
    light.addColorStop(0, `rgba(255, 214, 140, ${0.55 * open})`);
    light.addColorStop(1, "rgba(255, 214, 140, 0)");
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w + 12, y + h + 34);
    ctx.lineTo(x - 12, y + h + 34);
    ctx.fill();
  }

  for (const side of [1, -1]) {
    const hinge = side === 1 ? x : x + w;
    const reach = side * leaf * Math.cos(angle);
    const drop = leaf * Math.sin(angle) * 0.8;
    // Maps a point on the flat door (u across, v down) onto the swung leaf.
    const at = (u: number, v: number): [number, number] => [hinge + reach * u, y + h * v + drop * u];
    const panel = (u1: number, v1: number, u2: number, v2: number, fill: string): void => {
      ctx.beginPath();
      ctx.moveTo(...at(u1, v1));
      ctx.lineTo(...at(u2, v1));
      ctx.lineTo(...at(u2, v2));
      ctx.lineTo(...at(u1, v2));
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.strokeStyle = "#2a1208";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };

    panel(0, 0, 1, 1, "#7a4320");
    panel(0.18, 0.12, 0.82, 0.46, "#e8c97a");
    panel(0.18, 0.58, 0.82, 0.88, "#5f3217");
    const [kx, ky] = at(0.9, 0.54);
    ctx.beginPath();
    ctx.arc(kx, ky, 2, 0, Math.PI * 2);
    ctx.fillStyle = "#ffd75e";
    ctx.fill();
  }
  ctx.restore();
}
