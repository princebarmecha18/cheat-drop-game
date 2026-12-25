import type { Point, Rect, Segment } from "./types.ts";

export function normalizeAngle(a: number): number {
  while (a <= -Math.PI) a += Math.PI * 2;
  while (a > Math.PI) a -= Math.PI * 2;
  return a;
}

export function angleDiff(a: number, b: number): number {
  return normalizeAngle(a - b);
}

export function distToRectEdge(px: number, py: number, rect: Rect): number {
  const dx = Math.max(rect.x - px, 0, px - (rect.x + rect.w));
  const dy = Math.max(rect.y - py, 0, py - (rect.y + rect.h));
  return Math.hypot(dx, dy);
}

export function resolveCircleRectCollisions(
  entity: { x: number; y: number; radius: number },
  occluders: Rect[]
): void {
  const r = entity.radius;
  for (const rect of occluders) {
    const closestX = Math.max(rect.x, Math.min(entity.x, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(entity.y, rect.y + rect.h));
    const dx = entity.x - closestX;
    const dy = entity.y - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq < r * r) {
      const dist = Math.sqrt(distSq);
      if (dist > 1e-6) {
        const overlap = r - dist;
        entity.x += (dx / dist) * overlap;
        entity.y += (dy / dist) * overlap;
      } else {
        const left = entity.x - rect.x;
        const right = rect.x + rect.w - entity.x;
        const top = entity.y - rect.y;
        const bottom = rect.y + rect.h - entity.y;
        const minSide = Math.min(left, right, top, bottom);
        if (minSide === left) entity.x = rect.x - r;
        else if (minSide === right) entity.x = rect.x + rect.w + r;
        else if (minSide === top) entity.y = rect.y - r;
        else entity.y = rect.y + rect.h + r;
      }
    }
  }
}

export function raySegmentDist(
  ox: number,
  oy: number,
  dx: number,
  dy: number,
  maxDist: number,
  seg: Segment
): number {
  const sx = seg.x2 - seg.x1;
  const sy = seg.y2 - seg.y1;
  const denom = dx * sy - dy * sx;
  if (Math.abs(denom) < 1e-9) return maxDist;

  const qpx = seg.x1 - ox;
  const qpy = seg.y1 - oy;
  const t = (qpx * sy - qpy * sx) / denom;
  const u = (qpx * dy - qpy * dx) / denom;
  if (t >= 0 && t < maxDist && u >= 0 && u <= 1) {
    return t;
  }
  return maxDist;
}

export function raycastSegments(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  segments: Segment[],
  backoff = 0.15
): { hit: boolean; x: number; y: number; dist: number; fullDist: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const fullDist = Math.hypot(dx, dy);
  if (fullDist < 1e-6) {
    return { hit: false, x: x2, y: y2, dist: 0, fullDist: 0 };
  }
  const nx = dx / fullDist;
  const ny = dy / fullDist;
  let minDist = fullDist;
  let hit = false;

  for (let i = 0; i < segments.length; i++) {
    const hitDist = raySegmentDist(x1, y1, nx, ny, minDist, segments[i]);
    if (hitDist < minDist) {
      minDist = hitDist;
      hit = true;
    }
  }

  if (!hit) {
    return { hit: false, x: x2, y: y2, dist: fullDist, fullDist };
  }

  const clampedDist = Math.max(0, minDist - backoff);
  return {
    hit: true,
    x: x1 + nx * clampedDist,
    y: y1 + ny * clampedDist,
    dist: clampedDist,
    fullDist
  };
}

export function hasLineOfSight(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  segments: Segment[]
): boolean {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 1e-6) return true;
  const nx = dx / dist;
  const ny = dy / dist;
  for (let i = 0; i < segments.length; i++) {
    const hitDist = raySegmentDist(x1, y1, nx, ny, dist - 1e-4, segments[i]);
    if (hitDist < dist - 1e-4) return false;
  }
  return true;
}

export function segmentsIntersect(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  dx: number,
  dy: number
): boolean {
  const rX = bx - ax;
  const rY = by - ay;
  const sX = dx - cx;
  const sY = dy - cy;
  const denom = rX * sY - rY * sX;
  if (Math.abs(denom) < 1e-9) return false;
  const u = ((cx - ax) * rY - (cy - ay) * rX) / denom;
  const t = ((cx - ax) * sY - (cy - ay) * sX) / denom;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1;
}

export function pointInPolygon(x: number, y: number, poly: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function segmentIntersectsPolygon(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  poly: Point[]
): boolean {
  if (poly.length < 3) return false;
  if (pointInPolygon(x1, y1, poly) || pointInPolygon(x2, y2, poly)) return true;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (segmentsIntersect(x1, y1, x2, y2, a.x, a.y, b.x, b.y)) return true;
  }
  return false;
}
