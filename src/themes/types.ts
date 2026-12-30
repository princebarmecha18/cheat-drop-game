import type { GameState, Rect, Teacher } from "../types.ts";

type Area = Pick<Rect, "x" | "y" | "w" | "h">;

/** The room itself. All areas are in tiles and match the collision boxes. */
export interface Scenery {
  drawFloor(ctx: CanvasRenderingContext2D, thresholdX: number): void;
  drawWall(ctx: CanvasRenderingContext2D, area: Area): void;
  drawShelf(ctx: CanvasRenderingContext2D, area: Area): void;
  drawDesk(ctx: CanvasRenderingContext2D, area: Area): void;
  drawFriendDesk(ctx: CanvasRenderingContext2D, area: Area): void;
}

/**
 * How the game looks. Themes only draw: they never
 * change positions, hitboxes or cone shapes.
 */
export interface Theme {
  id: string;
  label: string;
  description: string;
  /** Themes without scenery keep the plain blue room. */
  scenery?: Scenery;
  drawCone(ctx: CanvasRenderingContext2D, teacher: Teacher, dimmed: boolean, game: GameState): void;
  /** The friend, including the catch progress ring. */
  drawFriend(ctx: CanvasRenderingContext2D, game: GameState): void;
  /** A teacher and whatever shows their current state. */
  drawTeacher(ctx: CanvasRenderingContext2D, teacher: Teacher, game: GameState): void;
  drawPlayer(ctx: CanvasRenderingContext2D, game: GameState): void;
}
