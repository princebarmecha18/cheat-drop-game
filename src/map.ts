import { CONFIG, MAP_COLS, MAP_ROWS } from "./config.ts";
import { DEFAULT_MAP_DATA, cloneMapData } from "./mapData.ts";
import type { GameState, MapData, Point, Rect, Segment, Station } from "./types.ts";

export let activeMapData: MapData = cloneMapData(DEFAULT_MAP_DATA);

export let THRESHOLD_X = activeMapData.thresholdX;
export let DOOR_POS: Point = { ...activeMapData.doorPos };
export let DOOR_RECT = { ...activeMapData.doorRect };
export let FRIEND_DEFAULT_Y = activeMapData.friendDefaultY;
export let PLAYER_SPAWN: Point = { ...activeMapData.playerSpawn };

export let BASE_WALLS: Rect[] = activeMapData.walls;
export let SHELVES: Rect[] = activeMapData.shelves;
export let EXAM_DESKS: Rect[] = activeMapData.desks;
export let STATIONS: Station[] = activeMapData.stations;

export const friendDesk: Rect = {
  x: 18.0,
  y: FRIEND_DEFAULT_Y - 0.5,
  w: 1.6,
  h: 1.0,
  kind: "friend_desk"
};

export let activeExamDesks: Rect[] = [...EXAM_DESKS];
export let allOccluders: Rect[] = [];
export let allSegments: Segment[] = [];
export let allSegmentsNoFriend: Segment[] = [];
export let wallSegments: Segment[] = [];

const NAV_RES = 2; // 0.5-tile cells
const NAV_COLS = MAP_COLS * NAV_RES;
const NAV_ROWS = MAP_ROWS * NAV_RES;
let navGrid = new Uint8Array(NAV_COLS * NAV_ROWS);

export function applyMapData(data: MapData, game: GameState | null = null): void {
  activeMapData = cloneMapData(data);
  THRESHOLD_X = activeMapData.thresholdX;
  DOOR_POS = { ...activeMapData.doorPos };
  DOOR_RECT = { ...activeMapData.doorRect };
  // Maps saved by an older editor can have the entry point far from the door.
  if (DOOR_POS.y > DOOR_RECT.y + DOOR_RECT.h + 1) {
    DOOR_POS = { x: DOOR_RECT.x + DOOR_RECT.w / 2, y: DOOR_RECT.y + DOOR_RECT.h + 0.4 };
  }
  FRIEND_DEFAULT_Y = activeMapData.friendDefaultY;
  PLAYER_SPAWN = { ...activeMapData.playerSpawn };
  BASE_WALLS = activeMapData.walls;
  SHELVES = activeMapData.shelves;
  EXAM_DESKS = activeMapData.desks;
  STATIONS = activeMapData.stations;
  rebuildMapGeometry(game);
}

export function rectsOverlap(a: Rect, b: Rect, margin = 0.25): boolean {
  return (
    a.x < b.x + b.w + margin &&
    a.x + a.w + margin > b.x &&
    a.y < b.y + b.h + margin &&
    a.y + a.h + margin > b.y
  );
}

function rectToSegments(r: Rect): Segment[] {
  const x1 = r.x;
  const y1 = r.y;
  const x2 = r.x + r.w;
  const y2 = r.y + r.h;
  return [
    { x1, y1, x2, y2: y1 },
    { x1: x2, y1, x2, y2 },
    { x1: x2, y1: y2, x2: x1, y2 },
    { x1, y1: y2, x2: x1, y2: y1 }
  ];
}

export function pickNextFriendDeskIndex(randFn: () => number, currentIdx: number): number {
  if (EXAM_DESKS.length === 0) return -1;
  if (EXAM_DESKS.length === 1) return 0;
  const candidates: number[] = [];
  for (let i = 0; i < EXAM_DESKS.length; i++) {
    if (i !== currentIdx) candidates.push(i);
  }
  return candidates[Math.floor(randFn() * candidates.length)] ?? 0;
}

export function rebuildMapGeometry(game: GameState | null): void {
  if (CONFIG.gameMode === "endless" && game && game.friend.deskIndex >= 0 && EXAM_DESKS.length > 0) {
    const idx = Math.min(game.friend.deskIndex, EXAM_DESKS.length - 1);
    const d = EXAM_DESKS[idx];
    friendDesk.x = d.x;
    friendDesk.y = d.y;
    friendDesk.w = d.w;
    friendDesk.h = d.h;
    game.friend.x = d.x + d.w / 2;
    game.friend.y = d.y + d.h / 2;
  } else {
    const clampedDist = Math.max(2.0, Math.min(14.5, Number(CONFIG.thresholdToDeskDist) || 7.0));
    const deskCenterX = THRESHOLD_X + clampedDist;
    friendDesk.w = 1.6;
    friendDesk.h = 1.0;
    friendDesk.x = deskCenterX - friendDesk.w / 2;
    friendDesk.y = FRIEND_DEFAULT_Y - friendDesk.h / 2;

    if (game) {
      game.friend.x = deskCenterX;
      game.friend.y = FRIEND_DEFAULT_Y;
    }
  }

  activeExamDesks = EXAM_DESKS.filter((d) => !rectsOverlap(d, friendDesk, 0.2));
  allOccluders = [...BASE_WALLS, ...SHELVES, ...activeExamDesks, friendDesk];
  allSegments = [];
  allSegmentsNoFriend = [];
  wallSegments = [];

  for (const rect of allOccluders) {
    const segs = rectToSegments(rect);
    allSegments.push(...segs);
    if (rect !== friendDesk) {
      allSegmentsNoFriend.push(...segs);
    }
    if (rect.kind === "wall") {
      wallSegments.push(...segs);
    }
  }

  buildNavGrid();
}

function buildNavGrid(): void {
  navGrid = new Uint8Array(NAV_COLS * NAV_ROWS);
  const pad = 0.28;
  for (let gy = 0; gy < NAV_ROWS; gy++) {
    for (let gx = 0; gx < NAV_COLS; gx++) {
      const cx = (gx + 0.5) / NAV_RES;
      const cy = (gy + 0.5) / NAV_RES;
      let blocked = false;
      for (const r of allOccluders) {
        if (cx >= r.x - pad && cx <= r.x + r.w + pad && cy >= r.y - pad && cy <= r.y + r.h + pad) {
          blocked = true;
          break;
        }
      }
      navGrid[gy * NAV_COLS + gx] = blocked ? 1 : 0;
    }
  }
}

function findNearestWalkableCell(tx: number, ty: number): { gx: number; gy: number } {
  const startGx = Math.max(0, Math.min(NAV_COLS - 1, Math.floor(tx * NAV_RES)));
  const startGy = Math.max(0, Math.min(NAV_ROWS - 1, Math.floor(ty * NAV_RES)));
  if (navGrid[startGy * NAV_COLS + startGx] === 0) return { gx: startGx, gy: startGy };

  let bestCell: { gx: number; gy: number } | null = null;
  let bestDistSq = Infinity;

  for (let r = 1; r <= 6; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const nx = startGx + dx;
        const ny = startGy + dy;
        if (nx >= 0 && nx < NAV_COLS && ny >= 0 && ny < NAV_ROWS) {
          if (navGrid[ny * NAV_COLS + nx] === 0) {
            const cx = (nx + 0.5) / NAV_RES;
            const cy = (ny + 0.5) / NAV_RES;
            const dSq = (cx - tx) * (cx - tx) + (cy - ty) * (cy - ty);
            if (dSq < bestDistSq) {
              bestDistSq = dSq;
              bestCell = { gx: nx, gy: ny };
            }
          }
        }
      }
    }
    if (bestCell) return bestCell;
  }
  return { gx: startGx, gy: startGy };
}

export function landingSpot(x: number, y: number): Point {
  const gx = Math.max(0, Math.min(NAV_COLS - 1, Math.floor(x * NAV_RES)));
  const gy = Math.max(0, Math.min(NAV_ROWS - 1, Math.floor(y * NAV_RES)));
  if (navGrid[gy * NAV_COLS + gx] === 0) return { x, y };
  const c = findNearestWalkableCell(x, y);
  return { x: (c.gx + 0.5) / NAV_RES, y: (c.gy + 0.5) / NAV_RES };
}

export function findPath(sx: number, sy: number, tx: number, ty: number): Point[] {
  const start = findNearestWalkableCell(sx, sy);
  const goal = findNearestWalkableCell(tx, ty);
  const startIdx = start.gy * NAV_COLS + start.gx;
  const goalIdx = goal.gy * NAV_COLS + goal.gx;

  if (startIdx === goalIdx) return [{ x: tx, y: ty }];

  const total = NAV_COLS * NAV_ROWS;
  const gScore = new Float32Array(total).fill(Infinity);
  const fScore = new Float32Array(total).fill(Infinity);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const open: number[] = [startIdx];

  gScore[startIdx] = 0;
  fScore[startIdx] = Math.hypot(goal.gx - start.gx, goal.gy - start.gy);

  const dirs: [number, number, number][] = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, 1.414],
    [1, -1, 1.414],
    [-1, 1, 1.414],
    [-1, -1, 1.414]
  ];

  while (open.length > 0) {
    let bestPos = 0;
    for (let i = 1; i < open.length; i++) {
      if (fScore[open[i]] < fScore[open[bestPos]]) bestPos = i;
    }
    const curr = open.splice(bestPos, 1)[0];
    if (curr === goalIdx) {
      const path: Point[] = [];
      let c = curr;
      while (c !== -1 && c !== startIdx) {
        const gx = c % NAV_COLS;
        const gy = Math.floor(c / NAV_COLS);
        path.push({ x: (gx + 0.5) / NAV_RES, y: (gy + 0.5) / NAV_RES });
        c = cameFrom[c];
      }
      path.reverse();
      if (path.length > 0) {
        path[path.length - 1] = { x: tx, y: ty };
      } else {
        path.push({ x: tx, y: ty });
      }
      return path;
    }

    closed[curr] = 1;
    const cx = curr % NAV_COLS;
    const cy = Math.floor(curr / NAV_COLS);

    for (const [dx, dy, cost] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || nx >= NAV_COLS || ny < 0 || ny >= NAV_ROWS) continue;
      const nIdx = ny * NAV_COLS + nx;
      if (closed[nIdx] || navGrid[nIdx] === 1) continue;
      if (dx !== 0 && dy !== 0) {
        if (navGrid[cy * NAV_COLS + nx] === 1 || navGrid[ny * NAV_COLS + cx] === 1) continue;
      }
      const tentativeG = gScore[curr] + cost;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = curr;
        gScore[nIdx] = tentativeG;
        fScore[nIdx] = tentativeG + Math.hypot(goal.gx - nx, goal.gy - ny);
        if (!open.includes(nIdx)) open.push(nIdx);
      }
    }
  }
  return [{ x: tx, y: ty }];
}
