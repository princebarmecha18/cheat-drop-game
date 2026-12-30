import { CANVAS_H, CANVAS_W, TILE_SIZE } from "../config.ts";
import type { Rect } from "../types.ts";
import type { Scenery } from "./types.ts";

/** A repeatable 0..1 value, so boards and bricks never shimmer between frames. */
function noise(a: number, b: number): number {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

let floorCache: HTMLCanvasElement | null = null;
let floorSplit = -1;

/** Floors stay dark so vision cones and people stand out on them. */
function paintFloor(split: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const g = canvas.getContext("2d") as CanvasRenderingContext2D;

  // Library: long walnut boards.
  const board = TILE_SIZE / 2;
  for (let row = 0; row * board < CANVAS_H; row++) {
    for (let x = -noise(row, 1) * 130, i = 0; x < split; x += 130, i++) {
      g.fillStyle = `hsl(22, 34%, ${14 + noise(row, i) * 5}%)`;
      g.fillRect(x, row * board, 130, board);
      g.fillStyle = "rgba(0, 0, 0, 0.35)";
      g.fillRect(x, row * board, 1, board);
    }
    g.fillStyle = "rgba(0, 0, 0, 0.35)";
    g.fillRect(0, row * board, split, 1);
  }

  // Exam hall: square parquet with the grain alternating.
  const tile = TILE_SIZE;
  for (let col = 0; split + col * tile < CANVAS_W; col++) {
    for (let row = 0; row * tile < CANVAS_H; row++) {
      const x = split + col * tile;
      const y = row * tile;
      g.fillStyle = `hsl(31, 27%, ${18 + noise(col, row) * 4}%)`;
      g.fillRect(x, y, tile, tile);
      g.fillStyle = "rgba(0, 0, 0, 0.22)";
      for (let k = 0; k < 4; k++) {
        if ((col + row) % 2 === 0) g.fillRect(x, y + (k * tile) / 4, tile, 1);
        else g.fillRect(x + (k * tile) / 4, y, 1, tile);
      }
    }
  }

  // A few fallen leaves blown in from outside.
  const leaves = ["#9a4a1c", "#b06a1e", "#7d2f1b"];
  for (let i = 0; i < 46; i++) {
    g.save();
    g.translate(noise(i, 3) * CANVAS_W, noise(i, 7) * CANVAS_H);
    g.rotate(noise(i, 11) * Math.PI * 2);
    g.globalAlpha = 0.6;
    g.fillStyle = leaves[i % leaves.length];
    g.beginPath();
    g.moveTo(-6, 0);
    g.quadraticCurveTo(0, -5, 6, 0);
    g.quadraticCurveTo(0, 5, -6, 0);
    g.fill();
    g.fillRect(-9, -0.5, 4, 1);
    g.restore();
  }
  return canvas;
}

function toPixels(rect: Pick<Rect, "x" | "y" | "w" | "h">): [number, number, number, number] {
  return [rect.x * TILE_SIZE, rect.y * TILE_SIZE, rect.w * TILE_SIZE, rect.h * TILE_SIZE];
}

function drawDeskTop(ctx: CanvasRenderingContext2D, rect: Pick<Rect, "x" | "y" | "w" | "h">, top: string, edge: string): void {
  const [x, y, w, h] = toPixels(rect);
  ctx.save();
  ctx.fillStyle = "rgba(10, 4, 0, 0.4)";
  ctx.fillRect(x + 4, y + 5, w, h);
  ctx.fillStyle = edge;
  ctx.fillRect(x, y, w, h);
  // The darker strip left along the bottom reads as the front face.
  ctx.fillStyle = top;
  ctx.fillRect(x + 1.5, y + 1.5, w - 3, h - 7);
  ctx.strokeStyle = "rgba(60, 30, 10, 0.4)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const at of [0.3, 0.6]) {
    ctx.moveTo(x + 4, y + h * at);
    ctx.lineTo(x + w - 4, y + h * at);
  }
  ctx.stroke();
  ctx.restore();
}

export const academyScenery: Scenery = {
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
    const course = 11;
    const brick = 26;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = "#b9a488";
    ctx.fillRect(x, y, w, h);
    // Courses are laid from the canvas origin so neighbouring walls line up.
    for (let row = Math.floor(y / course); row * course < y + h; row++) {
      const shift = row % 2 === 0 ? 0 : brick / 2;
      for (let i = Math.floor((x - shift) / brick); i * brick + shift < x + w; i++) {
        ctx.fillStyle = `hsl(11, 46%, ${27 + noise(row, i) * 9}%)`;
        ctx.fillRect(i * brick + shift + 1, row * course + 1, brick - 2, course - 2);
      }
    }
    ctx.restore();
    ctx.strokeStyle = "#2a1008";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);
  },

  drawShelf(ctx, rect) {
    const [x, y, w, h] = toPixels(rect);
    const flat = w >= h;
    const length = flat ? w : h;
    const depth = flat ? h : w;
    const rows = depth >= TILE_SIZE * 0.8 ? 2 : 1;
    const rowDepth = (depth - 8) / rows;
    const spines = ["#8e2f25", "#274b6d", "#3f6b3a", "#b8862f", "#d9c9a3", "#5b3a66"];
    ctx.save();
    ctx.fillStyle = "#6b3d1e";
    ctx.fillRect(x, y, w, h);
    for (let row = 0; row < rows; row++) {
      const across = 4 + row * rowDepth;
      ctx.fillStyle = "#24120a";
      if (flat) ctx.fillRect(x + 3, y + across, w - 6, rowDepth - 1);
      else ctx.fillRect(x + across, y + 3, rowDepth - 1, h - 6);
      // Books of uneven width and height, standing side by side.
      for (let along = 4, i = 0; along < length - 6; i++) {
        const seed = noise(x + y + row * 57, i);
        const thick = Math.min(3 + Math.floor(seed * 4), length - 4 - along);
        const tall = rowDepth - 2 - Math.floor(noise(i, x - y + row) * 4);
        ctx.fillStyle = spines[Math.floor(noise(i + row * 13, x + y) * spines.length)];
        const base = across + rowDepth - 2 - tall;
        if (flat) ctx.fillRect(x + along, y + base, thick - 0.8, tall);
        else ctx.fillRect(x + base, y + along, tall, thick - 0.8);
        along += thick;
      }
    }
    ctx.strokeStyle = "#a96d3a";
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    ctx.restore();
  },

  drawDesk(ctx, rect) {
    drawDeskTop(ctx, rect, "#9a6a3d", "#5a3519");
  },

  drawFriendDesk(ctx, rect) {
    drawDeskTop(ctx, rect, "#2e5c8a", "#183451");
  }
};
