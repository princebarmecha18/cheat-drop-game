import { CANVAS_H, CANVAS_W, TILE_SIZE } from "../config.ts";
import type { Rect } from "../types.ts";
import type { Scenery } from "./types.ts";

function noise(a: number, b: number): number {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

let floorCache: HTMLCanvasElement | null = null;
let floorSplit = -1;

function paintFloor(split: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const g = canvas.getContext("2d") as CanvasRenderingContext2D;

  // Library: warm honey-oak planks
  const board = TILE_SIZE / 2;
  for (let row = 0; row * board < CANVAS_H; row++) {
    for (let x = -noise(row, 1) * 120, i = 0; x < split; x += 120, i++) {
      g.fillStyle = `hsl(31, 38%, ${20 + noise(row, i) * 5}%)`;
      g.fillRect(x, row * board, 120, board);
      g.fillStyle = "rgba(24, 10, 2, 0.28)";
      g.fillRect(x, row * board, 1, board);
    }
    g.fillStyle = "rgba(24, 10, 2, 0.28)";
    g.fillRect(0, row * board, split, 1);
  }

  // Exam hall: warm checkerboard stone/terracotta tiles
  const tile = TILE_SIZE;
  for (let col = 0; split + col * tile < CANVAS_W; col++) {
    for (let row = 0; row * tile < CANVAS_H; row++) {
      const x = split + col * tile;
      const y = row * tile;
      const even = (col + row) % 2 === 0;
      g.fillStyle = even
        ? `hsl(26, 26%, ${21 + noise(col, row) * 3}%)`
        : `hsl(24, 22%, ${18 + noise(col, row) * 3}%)`;
      g.fillRect(x, y, tile, tile);
      g.fillStyle = "rgba(0, 0, 0, 0.16)";
      g.strokeRect(x + 0.5, y + 0.5, tile - 1, tile - 1);
    }
  }

  return canvas;
}

function toPixels(rect: Pick<Rect, "x" | "y" | "w" | "h">): [number, number, number, number] {
  return [rect.x * TILE_SIZE, rect.y * TILE_SIZE, rect.w * TILE_SIZE, rect.h * TILE_SIZE];
}

function drawOakDesk(
  ctx: CanvasRenderingContext2D,
  rect: Pick<Rect, "x" | "y" | "w" | "h">,
  top: string,
  edge: string
): void {
  const [x, y, w, h] = toPixels(rect);
  ctx.save();
  ctx.fillStyle = "rgba(18, 8, 2, 0.35)";
  ctx.fillRect(x + 3, y + 5, w, h);
  ctx.fillStyle = edge;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, w - 4, h - 7, 3);
  ctx.fill();
  ctx.restore();
}

const BOOK_COLORS = ["#b45309", "#1d4ed8", "#15803d", "#991b1b", "#d97706", "#6d28d9"];

export const warmLibraryScenery: Scenery = {
  drawFloor(ctx, thresholdX) {
    const split = thresholdX * TILE_SIZE;
    if (!floorCache || floorSplit !== split) {
      floorCache = paintFloor(split);
      floorSplit = split;
    }
    ctx.drawImage(floorCache, 0, 0);
  },

  drawWall(ctx, rect) {
    const [x, y, w, h] = toPixels(rect);
    ctx.save();
    ctx.fillStyle = "rgba(15, 7, 2, 0.35)";
    ctx.fillRect(x + 3, y + 4, w, h);
    ctx.fillStyle = "#b59d7e";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#d8c6ab";
    ctx.fillRect(x + 2, y + 2, Math.max(0, w - 4), Math.max(0, h - 6));
    ctx.strokeStyle = "#7a644a";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  },

  drawShelf(ctx, rect) {
    const [x, y, w, h] = toPixels(rect);
    ctx.save();
    ctx.fillStyle = "rgba(15, 6, 2, 0.4)";
    ctx.fillRect(x + 4, y + 5, w, h);
    ctx.fillStyle = "#5c3317";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#854d27";
    ctx.fillRect(x + 2, y + 2, Math.max(0, w - 4), Math.max(0, h - 5));

    // Colorful book spines arranged along the longer axis
    const horizontal = w >= h;
    if (horizontal) {
      for (let bx = x + 5, i = 0; bx + 5 < x + w - 4; bx += 6, i++) {
        ctx.fillStyle = BOOK_COLORS[(i + Math.floor(x)) % BOOK_COLORS.length];
        ctx.fillRect(bx, y + 4, 4, Math.max(4, h - 10));
      }
    } else {
      for (let by = y + 5, i = 0; by + 5 < y + h - 4; by += 6, i++) {
        ctx.fillStyle = BOOK_COLORS[(i + Math.floor(y)) % BOOK_COLORS.length];
        ctx.fillRect(x + 4, by, Math.max(4, w - 10), 4);
      }
    }
    ctx.restore();
  },

  drawDesk(ctx, rect) {
    drawOakDesk(ctx, rect, "#c58b4e", "#875526");
  },

  drawFriendDesk(ctx, rect) {
    drawOakDesk(ctx, rect, "#c58b4e", "#875526");
    const [x, y, w, h] = toPixels(rect);
    // Warm green library blotter pad so the friend's desk stands out cleanly
    ctx.save();
    ctx.fillStyle = "#245c3e";
    ctx.beginPath();
    ctx.roundRect(x + 8, y + 6, Math.max(8, w - 16), Math.max(6, h - 15), 2);
    ctx.fill();
    ctx.strokeStyle = "#e8c97a";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }
};
