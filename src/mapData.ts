import type { MapData } from "./types.ts";

export const DEFAULT_MAP_DATA: MapData = {
  name: "Classroom 5x5",
  thresholdX: 11,
  doorPos: { x: 26, y: 1.4 },
  doorRect: { x: 25.2, y: 0.15, w: 1.6, h: 0.85 },
  playerSpawn: { x: 5.4, y: 5.5 },
  friendDefaultY: 9.65,
  walls: [
    { x: 0, y: 0, w: 28, h: 1, kind: "wall" },
    { x: 0, y: 15, w: 28, h: 1, kind: "wall" },
    { x: 0, y: 1, w: 1, h: 14, kind: "wall" },
    { x: 27, y: 1, w: 1, h: 14, kind: "wall" },
    { x: 10.5, y: 1.5, w: 0.5, h: 4.5, kind: "wall" },
    { x: 10.5, y: 10, w: 0.5, h: 5, kind: "wall" },
    { x: 10.5, y: 1, w: 0.5, h: 0.5, kind: "wall" }
  ],
  shelves: [
    { x: 1, y: 10.5, w: 0.5, h: 0.5, kind: "shelf" },
    { x: 1.5, y: 10, w: 0.5, h: 0.5, kind: "shelf" },
    { x: 1, y: 10, w: 0.5, h: 0.5, kind: "shelf" },
    { x: 1.5, y: 10.5, w: 0.5, h: 0.5, kind: "shelf" },
    { x: 1, y: 14.5, w: 0.5, h: 0.5, kind: "shelf" },
    { x: 1, y: 14.5, w: 6.5, h: 0.5, kind: "shelf" },
    { x: 1, y: 1, w: 6.5, h: 0.5, kind: "shelf" },
    { x: 1, y: 1.5, w: 6.5, h: 0.5, kind: "shelf" },
    { x: 1, y: 2, w: 0.5, h: 12.5, kind: "shelf" },
    { x: 1.5, y: 2, w: 0.5, h: 12.5, kind: "shelf" },
    { x: 2, y: 5.5, w: 1.5, h: 0.5, kind: "shelf" },
    { x: 5, y: 5.5, w: 2.5, h: 0.5, kind: "shelf" },
    { x: 2, y: 9.5, w: 1.5, h: 0.5, kind: "shelf" },
    { x: 2, y: 6, w: 1.5, h: 0.5, kind: "shelf" },
    { x: 5, y: 6, w: 2.5, h: 0.5, kind: "shelf" },
    { x: 5, y: 9.5, w: 2.5, h: 0.5, kind: "shelf" },
    { x: 5, y: 9, w: 2.5, h: 0.5, kind: "shelf" },
    { x: 2, y: 9, w: 1.5, h: 0.5, kind: "shelf" },
    { x: 2, y: 14, w: 5.5, h: 0.5, kind: "shelf" }
  ],
  desks: [
    // Row 1
    { x: 13, y: 3.5, w: 1.6, h: 0.9, kind: "desk" },
    { x: 15.5, y: 3.5, w: 1.6, h: 0.9, kind: "desk" },
    { x: 18, y: 3.5, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.5, y: 3.5, w: 1.6, h: 0.9, kind: "desk" },
    { x: 23, y: 3.5, w: 1.6, h: 0.9, kind: "desk" },
    // Row 2
    { x: 13, y: 6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 15.5, y: 6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 18, y: 6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.5, y: 6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 23, y: 6, w: 1.6, h: 0.9, kind: "desk" },
    // Row 3
    { x: 13, y: 8.5, w: 1.6, h: 0.9, kind: "desk" },
    { x: 15.5, y: 8.5, w: 1.6, h: 0.9, kind: "desk" },
    { x: 18, y: 8.5, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.5, y: 8.5, w: 1.6, h: 0.9, kind: "desk" },
    { x: 23, y: 8.5, w: 1.6, h: 0.9, kind: "desk" },
    // Row 4
    { x: 13, y: 11, w: 1.6, h: 0.9, kind: "desk" },
    { x: 15.5, y: 11, w: 1.6, h: 0.9, kind: "desk" },
    { x: 18, y: 11, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.5, y: 11, w: 1.6, h: 0.9, kind: "desk" },
    { x: 23, y: 11, w: 1.6, h: 0.9, kind: "desk" },
    // Row 5
    { x: 13, y: 13.5, w: 1.6, h: 0.9, kind: "desk" },
    { x: 15.5, y: 13.5, w: 1.6, h: 0.9, kind: "desk" },
    { x: 18, y: 13.5, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.5, y: 13.5, w: 1.6, h: 0.9, kind: "desk" },
    { x: 23, y: 13.5, w: 1.6, h: 0.9, kind: "desk" }
  ],
  stations: [
    { subject: "maths", x: 3.5, y: 3.5 },
    { subject: "history", x: 3.8, y: 8 },
    { subject: "chemistry", x: 3.8, y: 12.5 }
  ],
  teachers: [
    {
      name: "C1",
      role: "corridor",
      tagInIndex: -1,
      hallIndex: 0,
      startWaypointIdx: 0,
      startFacing: Math.PI / 2,
      route: [
        { x: 9.5, y: 1.5 },
        { x: 9.5, y: 14.5 }
      ]
    },
    {
      name: "T1",
      role: "hall",
      tagInIndex: -1,
      hallIndex: 0,
      startWaypointIdx: 1,
      startFacing: Math.PI,
      route: [
        { x: 12.5, y: 1.5 },
        { x: 12.5, y: 5.5 },
        { x: 25.5, y: 5.5 },
        { x: 25.5, y: 1.5 }
      ]
    },
    {
      name: "T2",
      role: "hall",
      tagInIndex: 0,
      hallIndex: 1,
      startWaypointIdx: 0,
      startFacing: 0,
      route: [
        { x: 25.5, y: 7.5 },
        { x: 12.5, y: 7.5 },
        { x: 12.5, y: 12.5 },
        { x: 25.5, y: 12.5 }
      ]
    },
    {
      name: "T3",
      role: "hall",
      tagInIndex: 1,
      hallIndex: 2,
      startWaypointIdx: 0,
      startFacing: Math.PI,
      route: [
        { x: 11.5, y: 1.5 },
        { x: 26.5, y: 1.5 },
        { x: 26.5, y: 14.5 },
        { x: 11.5, y: 14.5 }
      ]
    }
  ]
};

export const DUAL_DOORS_MAP_DATA: MapData = {
  name: "Dual Doors (Staggered)",
  thresholdX: 11.0,
  doorPos: { x: 22.6, y: 1.55 },
  doorRect: { x: 21.8, y: 0.15, w: 1.6, h: 0.85 },
  playerSpawn: { x: 5.4, y: 5.5 },
  friendDefaultY: 9.65,
  walls: [
    { x: 0, y: 0, w: 28, h: 1, kind: "wall" },
    { x: 0, y: 15, w: 28, h: 1, kind: "wall" },
    { x: 0, y: 1, w: 1, h: 14, kind: "wall" },
    { x: 27, y: 1, w: 1, h: 14, kind: "wall" },
    { x: 10.5, y: 1.0, w: 1.0, h: 2.8, kind: "wall" },
    { x: 9.9, y: 6.2, w: 2.2, h: 3.6, kind: "wall" },
    { x: 10.5, y: 12.2, w: 1.0, h: 2.8, kind: "wall" }
  ],
  shelves: [
    { x: 7, y: 2.1, w: 0.5, h: 5.3, kind: "shelf" },
    { x: 7, y: 8.6, w: 0.5, h: 5.3, kind: "shelf" },
    { x: 1, y: 1, w: 8.5, h: 1, kind: "shelf" },
    { x: 1, y: 2, w: 1, h: 13, kind: "shelf" },
    { x: 2, y: 14, w: 7.5, h: 1, kind: "shelf" }
  ],
  desks: [
    { x: 13.4, y: 2.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 16.8, y: 2.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.2, y: 2.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 23.6, y: 2.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 14.9, y: 4.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 18.3, y: 4.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 21.7, y: 4.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 24.9, y: 4.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 13.4, y: 8.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 16.8, y: 8.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.2, y: 8.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 23.6, y: 8.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 14.9, y: 10.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 18.3, y: 10.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 21.7, y: 10.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 24.9, y: 10.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 13.4, y: 12.8, w: 1.6, h: 0.9, kind: "desk" },
    { x: 16.8, y: 12.8, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.2, y: 12.8, w: 1.6, h: 0.9, kind: "desk" },
    { x: 23.6, y: 12.8, w: 1.6, h: 0.9, kind: "desk" }
  ],
  stations: [
    { subject: "maths", x: 3.8, y: 3.5 },
    { subject: "history", x: 3.8, y: 8.0 },
    { subject: "chemistry", x: 3.8, y: 12.5 }
  ],
  teachers: [
    {
      name: "C1",
      role: "corridor",
      tagInIndex: -1,
      hallIndex: 0,
      startWaypointIdx: 0,
      startFacing: Math.PI / 2,
      route: [
        { x: 8.7, y: 2.3 },
        { x: 8.7, y: 13.6 }
      ]
    },
    {
      name: "T1",
      role: "hall",
      tagInIndex: -1,
      hallIndex: 0,
      startWaypointIdx: 0,
      startFacing: 0,
      route: [
        { x: 12.75, y: 3.8 },
        { x: 24.1, y: 3.8 },
        { x: 24.1, y: 6.8 },
        { x: 25.9, y: 6.8 },
        { x: 25.9, y: 9.8 },
        { x: 24.1, y: 9.8 },
        { x: 24.1, y: 12.15 },
        { x: 25.9, y: 12.15 },
        { x: 25.9, y: 14.35 },
        { x: 12.75, y: 14.35 }
      ]
    },
    {
      name: "T2",
      role: "hall",
      tagInIndex: 0,
      hallIndex: 1,
      startWaypointIdx: 0,
      startFacing: Math.PI,
      route: [
        { x: 25.9, y: 14.35 },
        { x: 25.9, y: 12.15 },
        { x: 24.1, y: 12.15 },
        { x: 24.1, y: 9.8 },
        { x: 25.9, y: 9.8 },
        { x: 25.9, y: 6.8 },
        { x: 24.1, y: 6.8 },
        { x: 24.1, y: 3.8 },
        { x: 12.75, y: 3.8 },
        { x: 12.75, y: 14.35 }
      ]
    },
    {
      name: "T3",
      role: "hall",
      tagInIndex: 1,
      hallIndex: 2,
      startWaypointIdx: 0,
      startFacing: 0,
      route: [
        { x: 15.9, y: 6.8 },
        { x: 24.1, y: 6.8 },
        { x: 24.1, y: 3.8 },
        { x: 12.75, y: 3.8 },
        { x: 12.75, y: 6.8 },
        { x: 15.9, y: 6.8 },
        { x: 15.9, y: 9.8 },
        { x: 24.1, y: 9.8 },
        { x: 24.1, y: 12.15 },
        { x: 25.9, y: 12.15 },
        { x: 25.9, y: 14.35 },
        { x: 12.75, y: 14.35 },
        { x: 12.75, y: 9.8 },
        { x: 15.9, y: 9.8 }
      ]
    }
  ]
};

export const STUDY_HALL_4X4_MAP_DATA: MapData = {
  name: "Study Hall 4x4",
  thresholdX: 11,
  doorPos: { x: 26, y: 1.4 },
  doorRect: { x: 25.2, y: 0.15, w: 1.6, h: 0.85 },
  playerSpawn: { x: 2.4, y: 8 },
  friendDefaultY: 7.15,
  walls: [
    { x: 0, y: 0, w: 28, h: 1, kind: "wall" },
    { x: 0, y: 15, w: 28, h: 1, kind: "wall" },
    { x: 0, y: 1, w: 1, h: 14, kind: "wall" },
    { x: 27, y: 1, w: 1, h: 14, kind: "wall" },
    { x: 10.5, y: 1, w: 0.5, h: 2, kind: "wall" },
    { x: 10.5, y: 5.5, w: 0.5, h: 5.0, kind: "wall" },
    { x: 10.5, y: 13, w: 0.5, h: 2, kind: "wall" }
  ],
  shelves: [
    { x: 1, y: 1, w: 6.5, h: 0.5, kind: "shelf" },
    { x: 1, y: 14.5, w: 6.5, h: 0.5, kind: "shelf" },
    { x: 1, y: 1.5, w: 0.5, h: 13.0, kind: "shelf" },
    { x: 3, y: 5, w: 4, h: 1, kind: "shelf" },
    { x: 3, y: 10, w: 4, h: 1, kind: "shelf" }
  ],
  desks: [
    { x: 13.5, y: 3.2, w: 1.6, h: 0.9, kind: "desk" },
    { x: 16.5, y: 3.2, w: 1.6, h: 0.9, kind: "desk" },
    { x: 19.5, y: 3.2, w: 1.6, h: 0.9, kind: "desk" },
    { x: 22.5, y: 3.2, w: 1.6, h: 0.9, kind: "desk" },
    { x: 13.5, y: 6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 16.5, y: 6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 19.5, y: 6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 22.5, y: 6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 13.5, y: 8.8, w: 1.6, h: 0.9, kind: "desk" },
    { x: 16.5, y: 8.8, w: 1.6, h: 0.9, kind: "desk" },
    { x: 19.5, y: 8.8, w: 1.6, h: 0.9, kind: "desk" },
    { x: 22.5, y: 8.8, w: 1.6, h: 0.9, kind: "desk" },
    { x: 13.5, y: 11.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 16.5, y: 11.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 19.5, y: 11.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 22.5, y: 11.6, w: 1.6, h: 0.9, kind: "desk" }
  ],
  stations: [
    { subject: "maths", x: 4.5, y: 3.2 },
    { subject: "history", x: 4.5, y: 8 },
    { subject: "chemistry", x: 4.5, y: 12.8 }
  ],
  teachers: [
    {
      name: "C1",
      role: "corridor",
      tagInIndex: -1,
      hallIndex: 0,
      startWaypointIdx: 0,
      startFacing: 1.5707963267948966,
      route: [
        { x: 9, y: 1.5 },
        { x: 9, y: 14.5 }
      ]
    },
    {
      name: "T1",
      role: "hall",
      tagInIndex: -1,
      hallIndex: 0,
      startWaypointIdx: 0,
      startFacing: 1.5707963267948966,
      route: [
        { x: 12.3, y: 2 },
        { x: 12.3, y: 5.2 },
        { x: 25.3, y: 5.2 },
        { x: 25.3, y: 2 }
      ]
    },
    {
      name: "T2",
      role: "hall",
      tagInIndex: 0,
      hallIndex: 1,
      startWaypointIdx: 0,
      startFacing: 3.141592653589793,
      route: [
        { x: 25.3, y: 8 },
        { x: 12.3, y: 8 },
        { x: 12.3, y: 13.6 },
        { x: 25.3, y: 13.6 }
      ]
    },
    {
      name: "T3",
      role: "hall",
      tagInIndex: 1,
      hallIndex: 2,
      startWaypointIdx: 0,
      startFacing: 0.0,
      route: [
        { x: 11.7, y: 1.5 },
        { x: 26.4, y: 1.5 },
        { x: 26.4, y: 14.4 },
        { x: 11.7, y: 14.4 }
      ]
    }
  ]
};

export const SPLIT_HALL_4X5_MAP_DATA: MapData = {
  name: "Split Hall 4x5",
  thresholdX: 11,
  doorPos: { x: 26, y: 1.4 },
  doorRect: { x: 25.2, y: 0.15, w: 1.6, h: 0.85 },
  playerSpawn: { x: 2.3, y: 3 },
  friendDefaultY: 8.75,
  walls: [
    { x: 0, y: 0, w: 28, h: 1, kind: "wall" },
    { x: 0, y: 15, w: 28, h: 1, kind: "wall" },
    { x: 0, y: 1, w: 1, h: 14, kind: "wall" },
    { x: 27, y: 1, w: 1, h: 14, kind: "wall" },
    { x: 10.5, y: 1, w: 0.5, h: 1.5, kind: "wall" },
    { x: 10.5, y: 4.5, w: 0.5, h: 7.0, kind: "wall" },
    { x: 10.5, y: 13.5, w: 0.5, h: 1.5, kind: "wall" },
    { x: 18.3, y: 3.5, w: 0.5, h: 2.5, kind: "wall" },
    { x: 18.3, y: 10, w: 0.5, h: 2.5, kind: "wall" }
  ],
  shelves: [
    { x: 1, y: 1, w: 6.5, h: 0.5, kind: "shelf" },
    { x: 1, y: 14.5, w: 6.5, h: 0.5, kind: "shelf" },
    { x: 1, y: 1.5, w: 0.5, h: 13.0, kind: "shelf" },
    { x: 3.2, y: 2.8, w: 0.8, h: 3.4, kind: "shelf" },
    { x: 6, y: 2.8, w: 0.8, h: 3.4, kind: "shelf" },
    { x: 3.2, y: 9.8, w: 0.8, h: 3.4, kind: "shelf" },
    { x: 6, y: 9.8, w: 0.8, h: 3.4, kind: "shelf" }
  ],
  desks: [
    { x: 13, y: 2.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 15.3, y: 2.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.1, y: 2.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 22.4, y: 2.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 13, y: 5.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 15.3, y: 5.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.1, y: 5.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 22.4, y: 5.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 13, y: 7.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 15.3, y: 7.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.1, y: 7.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 22.4, y: 7.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 13, y: 10.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 15.3, y: 10.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.1, y: 10.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 22.4, y: 10.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 13, y: 12.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 15.3, y: 12.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.1, y: 12.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 22.4, y: 12.6, w: 1.6, h: 0.9, kind: "desk" }
  ],
  stations: [
    { subject: "maths", x: 5, y: 4.5 },
    { subject: "history", x: 2.4, y: 8 },
    { subject: "chemistry", x: 5, y: 11.5 }
  ],
  teachers: [
    {
      name: "C1",
      role: "corridor",
      tagInIndex: -1,
      hallIndex: 0,
      startWaypointIdx: 0,
      startFacing: 1.5707963267948966,
      route: [
        { x: 8.9, y: 1.5 },
        { x: 8.9, y: 14.5 }
      ]
    },
    {
      name: "T1",
      role: "hall",
      tagInIndex: -1,
      hallIndex: 0,
      startWaypointIdx: 0,
      startFacing: 1.5707963267948966,
      route: [
        { x: 12.2, y: 1.7 },
        { x: 12.2, y: 6.9 },
        { x: 25.2, y: 6.9 },
        { x: 25.2, y: 1.7 }
      ]
    },
    {
      name: "T2",
      role: "hall",
      tagInIndex: 0,
      hallIndex: 1,
      startWaypointIdx: 0,
      startFacing: 3.141592653589793,
      route: [
        { x: 25.2, y: 9.4 },
        { x: 12.2, y: 9.4 },
        { x: 12.2, y: 14.4 },
        { x: 25.2, y: 14.4 }
      ]
    },
    {
      name: "T3",
      role: "hall",
      tagInIndex: 1,
      hallIndex: 2,
      startWaypointIdx: 0,
      startFacing: 1.5707963267948966,
      route: [
        { x: 17.6, y: 1.7 },
        { x: 17.6, y: 14.4 },
        { x: 19.45, y: 14.4 },
        { x: 19.45, y: 1.7 }
      ]
    }
  ]
};

export const GRAND_EXAM_HALL_6X5_MAP_DATA: MapData = {
  name: "Grand Exam Hall 6x5",
  thresholdX: 9,
  doorPos: { x: 26, y: 1.4 },
  doorRect: { x: 25.2, y: 0.15, w: 1.6, h: 0.85 },
  playerSpawn: { x: 2.3, y: 13.8 },
  friendDefaultY: 8.75,
  walls: [
    { x: 0, y: 0, w: 28, h: 1, kind: "wall" },
    { x: 0, y: 15, w: 28, h: 1, kind: "wall" },
    { x: 0, y: 1, w: 1, h: 14, kind: "wall" },
    { x: 27, y: 1, w: 1, h: 14, kind: "wall" },
    { x: 8.5, y: 1, w: 0.5, h: 5.5, kind: "wall" },
    { x: 8.5, y: 9.5, w: 0.5, h: 5.5, kind: "wall" }
  ],
  shelves: [
    { x: 1, y: 1, w: 4.5, h: 0.5, kind: "shelf" },
    { x: 1, y: 14.5, w: 4.5, h: 0.5, kind: "shelf" },
    { x: 1, y: 1.5, w: 0.5, h: 13.0, kind: "shelf" },
    { x: 1.5, y: 5.2, w: 4.0, h: 0.8, kind: "shelf" },
    { x: 1.5, y: 10, w: 4.0, h: 0.8, kind: "shelf" }
  ],
  desks: [
    { x: 11, y: 2.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 13.4, y: 2.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 15.8, y: 2.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 18.2, y: 2.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.6, y: 2.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 23, y: 2.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 11, y: 5.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 13.4, y: 5.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 15.8, y: 5.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 18.2, y: 5.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.6, y: 5.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 23, y: 5.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 11, y: 7.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 13.4, y: 7.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 15.8, y: 7.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 18.2, y: 7.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.6, y: 7.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 23, y: 7.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 11, y: 10.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 13.4, y: 10.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 15.8, y: 10.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 18.2, y: 10.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.6, y: 10.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 23, y: 10.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 11, y: 12.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 13.4, y: 12.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 15.8, y: 12.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 18.2, y: 12.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 20.6, y: 12.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 23, y: 12.6, w: 1.6, h: 0.9, kind: "desk" }
  ],
  stations: [
    { subject: "maths", x: 3.2, y: 3.4 },
    { subject: "history", x: 3.2, y: 8 },
    { subject: "chemistry", x: 3.8, y: 12.4 }
  ],
  teachers: [
    {
      name: "C1",
      role: "corridor",
      tagInIndex: -1,
      hallIndex: 0,
      startWaypointIdx: 0,
      startFacing: 1.5707963267948966,
      route: [
        { x: 7, y: 1.5 },
        { x: 7, y: 14.5 }
      ]
    },
    {
      name: "T1",
      role: "hall",
      tagInIndex: -1,
      hallIndex: 0,
      startWaypointIdx: 0,
      startFacing: 1.5707963267948966,
      route: [
        { x: 10.4, y: 1.6 },
        { x: 10.4, y: 6.9 },
        { x: 25.3, y: 6.9 },
        { x: 25.3, y: 1.6 }
      ]
    },
    {
      name: "T2",
      role: "hall",
      tagInIndex: 0,
      hallIndex: 1,
      startWaypointIdx: 0,
      startFacing: 3.141592653589793,
      route: [
        { x: 25.3, y: 9.4 },
        { x: 10.4, y: 9.4 },
        { x: 10.4, y: 11.9 },
        { x: 25.3, y: 11.9 }
      ]
    },
    {
      name: "T3",
      role: "hall",
      tagInIndex: 1,
      hallIndex: 2,
      startWaypointIdx: 0,
      startFacing: 0.0,
      route: [
        { x: 9.6, y: 1.6 },
        { x: 26.4, y: 1.6 },
        { x: 26.4, y: 14.45 },
        { x: 9.6, y: 14.45 }
      ]
    }
  ]
};

export const LIBRARY_MAZE_3X5_MAP_DATA: MapData = {
  name: "Library Maze 3x5",
  thresholdX: 15,
  doorPos: { x: 26, y: 1.4 },
  doorRect: { x: 25.2, y: 0.15, w: 1.6, h: 0.85 },
  playerSpawn: { x: 10.6, y: 7.3 },
  friendDefaultY: 8.75,
  walls: [
    { x: 0, y: 0, w: 28, h: 1, kind: "wall" },
    { x: 0, y: 15, w: 28, h: 1, kind: "wall" },
    { x: 0, y: 1, w: 1, h: 14, kind: "wall" },
    { x: 27, y: 1, w: 1, h: 14, kind: "wall" },
    { x: 14.5, y: 1, w: 0.5, h: 3, kind: "wall" },
    { x: 14.5, y: 6, w: 0.5, h: 4, kind: "wall" },
    { x: 14.5, y: 12, w: 0.5, h: 3, kind: "wall" }
  ],
  shelves: [
    { x: 1, y: 1, w: 6, h: 0.5, kind: "shelf" },
    { x: 1, y: 14.5, w: 6, h: 0.5, kind: "shelf" },
    { x: 1, y: 1.5, w: 0.5, h: 13.0, kind: "shelf" },
    { x: 1.5, y: 5.2, w: 4.1, h: 0.8, kind: "shelf" },
    { x: 3.2, y: 10, w: 4.0, h: 0.8, kind: "shelf" },
    { x: 6.4, y: 2.8, w: 0.8, h: 4.8, kind: "shelf" },
    { x: 5, y: 12.2, w: 0.8, h: 2.3, kind: "shelf" },
    { x: 8.9, y: 2.8, w: 3.5, h: 0.8, kind: "shelf" },
    { x: 8.9, y: 5.4, w: 3.5, h: 0.8, kind: "shelf" },
    { x: 8.9, y: 8.4, w: 3.5, h: 0.8, kind: "shelf" },
    { x: 8.9, y: 11.4, w: 3.5, h: 0.8, kind: "shelf" }
  ],
  desks: [
    { x: 17.3, y: 2.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 19.9, y: 2.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 22.5, y: 2.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 17.3, y: 5.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 19.9, y: 5.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 22.5, y: 5.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 17.3, y: 7.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 19.9, y: 7.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 22.5, y: 7.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 17.3, y: 10.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 19.9, y: 10.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 22.5, y: 10.1, w: 1.6, h: 0.9, kind: "desk" },
    { x: 17.3, y: 12.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 19.9, y: 12.6, w: 1.6, h: 0.9, kind: "desk" },
    { x: 22.5, y: 12.6, w: 1.6, h: 0.9, kind: "desk" }
  ],
  stations: [
    { subject: "maths", x: 3, y: 3.3 },
    { subject: "history", x: 3.2, y: 8 },
    { subject: "chemistry", x: 3, y: 12.8 }
  ],
  teachers: [
    {
      name: "C1",
      role: "corridor",
      tagInIndex: -1,
      hallIndex: 0,
      startWaypointIdx: 0,
      startFacing: 1.5707963267948966,
      route: [
        { x: 13.4, y: 1.8 },
        { x: 13.4, y: 14.2 },
        { x: 8.05, y: 14.2 },
        { x: 8.05, y: 1.8 }
      ]
    },
    {
      name: "T1",
      role: "hall",
      tagInIndex: -1,
      hallIndex: 0,
      startWaypointIdx: 0,
      startFacing: 1.5707963267948966,
      route: [
        { x: 16.5, y: 1.7 },
        { x: 16.5, y: 6.9 },
        { x: 25, y: 6.9 },
        { x: 25, y: 1.7 }
      ]
    },
    {
      name: "T2",
      role: "hall",
      tagInIndex: 0,
      hallIndex: 1,
      startWaypointIdx: 0,
      startFacing: 3.141592653589793,
      route: [
        { x: 25, y: 9.4 },
        { x: 16.5, y: 9.4 },
        { x: 16.5, y: 11.9 },
        { x: 25, y: 11.9 }
      ]
    },
    {
      name: "T3",
      role: "hall",
      tagInIndex: 1,
      hallIndex: 2,
      startWaypointIdx: 0,
      startFacing: 0.0,
      route: [
        { x: 15.7, y: 1.6 },
        { x: 26.3, y: 1.6 },
        { x: 26.3, y: 14.4 },
        { x: 15.7, y: 14.4 }
      ]
    }
  ]
};

export interface BuiltInMapEntry {
  id: string;
  data: MapData;
}

export const BUILT_IN_MAPS: BuiltInMapEntry[] = [
  { id: "builtin:classroom-5x5", data: DEFAULT_MAP_DATA },
  { id: "builtin:dual-doors", data: DUAL_DOORS_MAP_DATA },
  { id: "builtin:study-hall-4x4", data: STUDY_HALL_4X4_MAP_DATA },
  { id: "builtin:split-hall-4x5", data: SPLIT_HALL_4X5_MAP_DATA },
  { id: "builtin:grand-exam-hall-6x5", data: GRAND_EXAM_HALL_6X5_MAP_DATA },
  { id: "builtin:library-maze-3x5", data: LIBRARY_MAZE_3X5_MAP_DATA }
];

const isNumber = (v: unknown): boolean => typeof v === "number" && Number.isFinite(v);
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const hasNumbers = (v: unknown, keys: string[]): boolean =>
  isObject(v) && keys.every((key) => isNumber(v[key]));
const isList = (v: unknown, test: (item: unknown) => boolean): boolean =>
  Array.isArray(v) && v.every(test);

/** Returns what is wrong with a map from storage or import, or null if it is usable. */
export function findMapDataProblem(data: unknown): string | null {
  if (!isObject(data)) return "it is not a map object";
  const box = ["x", "y", "w", "h"];
  const point = ["x", "y"];
  if (typeof data.name !== "string") return "name";
  if (!isNumber(data.thresholdX)) return "thresholdX";
  if (!isNumber(data.friendDefaultY)) return "friendDefaultY";
  if (!hasNumbers(data.doorPos, point)) return "doorPos";
  if (!hasNumbers(data.doorRect, box)) return "doorRect";
  if (!hasNumbers(data.playerSpawn, point)) return "playerSpawn";
  for (const key of ["walls", "shelves", "desks"]) {
    if (!isList(data[key], (r) => hasNumbers(r, box))) return key;
  }
  const stationOk = (s: unknown): boolean =>
    hasNumbers(s, point) && ["maths", "chemistry", "history"].includes((s as { subject: string }).subject);
  if (!isList(data.stations, stationOk)) return "stations";
  const teacherOk = (t: unknown): boolean =>
    hasNumbers(t, ["tagInIndex", "hallIndex", "startWaypointIdx", "startFacing"]) &&
    isObject(t) &&
    typeof t.name === "string" &&
    (t.role === "corridor" || t.role === "hall") &&
    isList(t.route, (p) => hasNumbers(p, point));
  if (!isList(data.teachers, teacherOk)) return "teachers";
  return null;
}

export function cloneMapData(data: MapData): MapData {
  return JSON.parse(JSON.stringify(data)) as MapData;
}
