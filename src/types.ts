export type SubjectId = "maths" | "chemistry" | "history";
export type GameMode = "endless" | "prototype";
export type GameStatus = "playing" | "won" | "lost";
export type TeacherRole = "corridor" | "hall";
export type TeacherState =
  | "Inactive"
  | "Entering"
  | "Patrol"
  | "Alerted"
  | "Investigate"
  | "Cooldown"
  | "Return"
  | "Exiting"
  | "Caught";

export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "wall" | "shelf" | "desk" | "friend_desk";
}

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface Station {
  subject: SubjectId;
  x: number;
  y: number;
}

export interface ChitItem {
  id: number;
  subject: SubjectId;
}

export interface Projectile {
  id: number;
  subject: SubjectId;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  x: number;
  y: number;
  elapsed: number;
  duration: number;
  crossedTeachers: Set<number>;
}

export interface FloorChit {
  id: number;
  subject: SubjectId;
  x: number;
  y: number;
  pulsePhase: number;
}

export interface FloatingCue {
  x: number;
  y: number;
  text: string;
  color: string;
  timer: number;
  duration: number;
}

export interface TeacherAlert {
  pos: Point;
  floorChitId: number | null;
}

export interface Teacher {
  id: number;
  name: string;
  role: TeacherRole;
  tagInIndex: number;
  hallIndex: number;
  x: number;
  y: number;
  radius: number;
  facing: number;
  route: Point[];
  startWaypointIdx: number;
  waypointIdx: number;
  state: TeacherState;
  stateTimer: number;
  investigateOriginFacing: number;
  investigateTarget: Point | null;
  targetFloorChitId: number | null;
  queuedAlert: TeacherAlert | null;
  wantsToExit: boolean;
  path: Point[];
  flashTimer: number;
  conePoly: Point[];
}

export interface RunStats {
  throws: number;
  directPasses: number;
  decoysThrown: number;
  confiscations: number;
  crossings: number;
  misses: number;
  caughtReason: string;
  peakAlertness: number;
}

export interface GameConfig {
  gameMode: GameMode;
  // Player
  playerSpeed: number;
  writeTime: number;
  maxChits: number;
  throwMaxRange: number;
  throwFlightTime: number;
  // Teacher
  baseTeacherSpeed: number;
  alertSpeedBoost: number;
  teacherSpeedStep: number;
  coneAngle: number;
  coneRange: number;
  corridorConeRange: number;
  coneEdgeMargin: number;
  investigateTime: number;
  cooldownTime: number;
  cooldownConeActive: boolean;
  // Alertness
  alertPerCrossing: number;
  alertPerMiss: number;
  alertOnConfiscation: number;
  alertDecayPerSecond: number;
  decayDelay: number;
  alertDropOnCleanDelivery: number;
  tagInThresholds: [number, number];
  // Match & Endless
  examTimer: number;
  answersNeeded: number;
  directPassPoints: number;
  throwPoints: number;
  scoreTeacherStep: number;
  catchZoneRadius: number;
  passRadius: number;
  receiveExposureTime: number;
  // Map
  thresholdToDeskDist: number;
  // Feel constants
  playerRadius: number;
  stationRadius: number;
  pickupRadius: number;
  confiscateDistance: number;
  teacherTurnRate: number;
  investigateSweepRad: number;
  investigateSweepSpeed: number;
  // Testing
  seed: number;
  showPatrolPaths: boolean;
}

export interface TeacherSpec {
  name: string;
  role: TeacherRole;
  tagInIndex: number;
  hallIndex: number;
  startWaypointIdx: number;
  startFacing: number;
  route: Point[];
}

export interface MapData {
  name: string;
  thresholdX: number;
  doorPos: Point;
  doorRect: { x: number; y: number; w: number; h: number };
  playerSpawn: Point;
  friendDefaultY: number;
  walls: Rect[];
  shelves: Rect[];
  desks: Rect[];
  stations: Station[];
  teachers: TeacherSpec[];
}

export interface GameState {
  status: GameStatus;
  paused: boolean;
  elapsed: number;
  timeRemaining: number;
  deliveredCount: number;
  score: number;
  highScore: number;
  alertness: number;
  timeSinceLastAlert: number;
  inventory: (ChitItem | null)[];
  activeSlot: number;
  fullCueCooldown: number;
  doorOpenTimer: number;
  player: {
    x: number;
    y: number;
    radius: number;
    isWriting: boolean;
    writeProgress: number;
    writeTickTimer: number;
  };
  friend: {
    x: number;
    y: number;
    deskIndex: number;
    requestedSubject: SubjectId;
    receiveTimer: number;
    pendingCleanThrow: boolean;
    directPassLocked: boolean;
    moveHighlightTimer: number;
  };
  teachers: Teacher[];
  projectiles: Projectile[];
  floorChits: FloorChit[];
  floatingCues: FloatingCue[];
  stats: RunStats;
}
