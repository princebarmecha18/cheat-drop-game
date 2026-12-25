import type { GameConfig, SubjectId } from "./types.ts";

export const TILE_SIZE = 44;
export const MAP_COLS = 28;
export const MAP_ROWS = 16;
export const CANVAS_W = MAP_COLS * TILE_SIZE; // 1232
export const CANVAS_H = MAP_ROWS * TILE_SIZE; // 704

export interface SubjectMeta {
  id: SubjectId;
  label: string;
  color: string;
  light: string;
}

export const SUBJECTS: SubjectMeta[] = [
  { id: "maths", label: "Maths", color: "#3b82f6", light: "#93c5fd" },
  { id: "chemistry", label: "Chem", color: "#10b981", light: "#6ee7b7" },
  { id: "history", label: "Hist", color: "#f59e0b", light: "#fcd34d" }
];

export const SUBJECT_MAP: Record<SubjectId, SubjectMeta> = {
  maths: SUBJECTS[0],
  chemistry: SUBJECTS[1],
  history: SUBJECTS[2]
};

export const DEFAULT_CONFIG: GameConfig = {
  gameMode: "endless",

  // Player
  playerSpeed: 4.0,
  writeTime: 2.0,
  maxChits: 3,
  throwMaxRange: 10,
  throwFlightTime: 0.6,

  // Teacher
  baseTeacherSpeed: 1.6,
  alertSpeedBoost: 25,
  teacherSpeedStep: 15,
  coneAngle: 60,
  coneRange: 5,
  corridorConeRange: 4.5,
  coneEdgeMargin: 0.2,
  investigateTime: 5.0,
  cooldownTime: 1.2,
  cooldownConeActive: true,

  // Alertness
  alertPerCrossing: 12,
  alertPerMiss: 8,
  alertOnConfiscation: 10,
  alertDecayPerSecond: 0.5,
  decayDelay: 6.0,
  alertDropOnCleanDelivery: 10,
  tagInThresholds: [50, 75],

  // Match & Endless
  examTimer: 180,
  answersNeeded: 6,
  directPassPoints: 150,
  throwPoints: 100,
  scoreTeacherStep: 400,
  catchZoneRadius: 1.0,
  passRadius: 1.0,
  receiveExposureTime: 0.5,

  // Map
  thresholdToDeskDist: 7.0,

  // Feel constants
  playerRadius: 0.3,
  stationRadius: 1.0,
  pickupRadius: 0.3,
  confiscateDistance: 0.65,
  teacherTurnRate: 8.5,
  investigateSweepRad: 0.75,
  investigateSweepSpeed: 2.1,

  // Testing
  seed: 0,
  showPatrolPaths: false
};

export const CONFIG: GameConfig = {
  ...DEFAULT_CONFIG,
  tagInThresholds: [...DEFAULT_CONFIG.tagInThresholds]
};

// Seeded RNG (mulberry32)
export let runSeed = 1;
let rngState = 1;

export function seedRng(seed: number): void {
  runSeed = seed >>> 0;
  rngState = runSeed || 1;
}

export function rand(): number {
  rngState = (rngState + 0x6d2b79f5) >>> 0;
  let t = rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
