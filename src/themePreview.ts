import { TILE_SIZE } from "./config.ts";
import { THRESHOLD_X } from "./map.ts";
import type { Theme } from "./themes/index.ts";
import type { GameState, Teacher } from "./types.ts";

/** The preview's size, in tiles. */
const W = 7;
const H = 3.5;

/**
 * A still of a small corner of the room, drawn with the theme's own painters
 * around the line between the library and the exam hall.
 */
export function createThemePreview(theme: Theme): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.className = "theme-preview";
  canvas.width = W * TILE_SIZE;
  canvas.height = H * TILE_SIZE;
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const left = THRESHOLD_X - W / 2;
  const top = 1;
  ctx.translate(-left * TILE_SIZE, -top * TILE_SIZE);

  const shelf = { x: left + 0.3, y: top + 0.3, w: 2.4, h: 0.8 };
  const desk = { x: left + 5, y: top + 2.1, w: 1.4, h: 0.8 };
  const scenery = theme.scenery;
  if (scenery) {
    scenery.drawFloor(ctx, THRESHOLD_X);
    scenery.drawShelf(ctx, shelf);
    scenery.drawDesk(ctx, desk);
  } else {
    // Same flat colours as the plain room in render.ts.
    const fill = (color: string, x: number, y: number, w: number, h: number): void => {
      ctx.fillStyle = color;
      ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, w * TILE_SIZE, h * TILE_SIZE);
    };
    fill("#1e293b", left, top, W / 2, H);
    fill("#263349", THRESHOLD_X, top, W / 2, H);
    fill("#78350f", shelf.x, shelf.y, shelf.w, shelf.h);
    fill("#64748b", desk.x, desk.y, desk.w, desk.h);
  }

  const x = left + 4.3;
  const y = top + 1.2;
  const facing = Math.PI * 0.85;
  const conePoly = [{ x, y }];
  for (let i = 0; i <= 8; i++) {
    const angle = facing - 0.5 + i / 8;
    conePoly.push({ x: x + Math.cos(angle) * 2.6, y: y + Math.sin(angle) * 2.6 });
  }

  // Only the fields the painters read.
  const teacher = {
    id: 0,
    name: "Mr. Rao",
    role: "hall",
    x,
    y,
    radius: 0.35,
    facing,
    state: "Patrol",
    stateTimer: 0,
    flashTimer: 0,
    conePoly
  } as unknown as Teacher;
  const game = {
    elapsed: 0,
    player: { x: left + 1.3, y: top + 2.3, radius: 0.3 },
    friend: { x: left + 5.7, y: top + 2.4, receiveTimer: 0 }
  } as unknown as GameState;

  theme.drawCone(ctx, teacher, false, game);
  theme.drawFriend(ctx, game);
  theme.drawTeacher(ctx, teacher, game);
  theme.drawPlayer(ctx, game);
  return canvas;
}
