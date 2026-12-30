import { createFigureTheme, type Outfit } from "./figureTheme.ts";
import { warmLibraryScenery } from "./warmLibraryScenery.ts";

const TEACHER_OUTFITS: Outfit[] = [
  {
    coat: "#4b4450",
    sleeve: "#4b4450",
    collar: "#f4efe6",
    skin: "#efb98e",
    hair: "#3b2016",
    hairStyle: "bun",
    glasses: true
  },
  {
    coat: "#6d6a3a",
    sleeve: "#6d6a3a",
    collar: "#e9dcc0",
    skin: "#dfa87c",
    hair: "#43342b",
    hairStyle: "short",
    moustache: true
  }
];

export const warmLibraryTheme = {
  ...createFigureTheme({
    id: "warm-library",
    label: "Warm Library",
    description: "Lamplight beams, students and teachers with faces.",
    player: {
      coat: "#2f5f9e",
      sleeve: "#f2dfb4",
      collar: "#ffffff",
      skin: "#f0bd8f",
      hair: "#6b3f23",
      hairStyle: "short"
    },
    friend: {
      coat: "#3b7f86",
      sleeve: "#3b7f86",
      collar: "#e8eef0",
      skin: "#e9b184",
      hair: "#4a2c1a",
      hairStyle: "short"
    },
    teacher: (t) => TEACHER_OUTFITS[t.id % TEACHER_OUTFITS.length],
    beam: {
      dimmed: "206, 190, 165",
      patrol: "255, 196, 84",
      investigate: "255, 128, 40",
      alerted: "255, 70, 45"
    },
    edgeDash: [],
    playerRing: "#7ddc6a",
    seat: "#6a3c1d"
  }),
  scenery: warmLibraryScenery
};
