import { academyScenery } from "./academyScenery.ts";
import { createFigureTheme, type Outfit } from "./figureTheme.ts";

/** Patrols the corridor: an older pupil with a badge. */
const PREFECT: Outfit = {
  coat: "#e7ddc6",
  sleeve: "#e7ddc6",
  collar: "#ffffff",
  vest: "#7c2430",
  tie: "#e0a82e",
  badge: "#ffd75e",
  skin: "#eab48a",
  hair: "#c9963f",
  hairStyle: "short"
};

/** Watches the exam hall: staff in gowns and tweed. */
const STAFF: Outfit[] = [
  {
    coat: "#23212b",
    sleeve: "#23212b",
    collar: "#efe8d8",
    tie: "#7c2430",
    skin: "#efb98e",
    hair: "#8d8780",
    hairStyle: "bun",
    glasses: true
  },
  {
    coat: "#7a5a36",
    sleeve: "#7a5a36",
    collar: "#efe3c6",
    vest: "#56602f",
    tie: "#8a3b1c",
    skin: "#dfa87c",
    hair: "#9a948c",
    hairStyle: "short",
    moustache: true
  }
];

/** An original boarding-school look: uniforms, prefects and autumn colours. */
const figures = createFigureTheme({
  id: "academy",
  label: "Old Academy",
  description: "Uniforms and ties, a prefect on patrol, brick, wood and bookshelves.",
  player: {
    coat: "#e9e4d8",
    sleeve: "#e9e4d8",
    collar: "#ffffff",
    vest: "#263a63",
    tie: "#b5322c",
    skin: "#f0bd8f",
    hair: "#2f1d14",
    hairStyle: "short"
  },
  friend: {
    coat: "#2f5a43",
    sleeve: "#2f5a43",
    collar: "#f4efe6",
    tie: "#e0a82e",
    badge: "#e0a82e",
    skin: "#c98f62",
    hair: "#1f140e",
    hairStyle: "bun",
    glasses: true
  },
  teacher: (t) => (t.role === "corridor" ? PREFECT : STAFF[t.id % STAFF.length]),
  beam: {
    dimmed: "170, 160, 150",
    patrol: "226, 142, 46",
    investigate: "214, 92, 34",
    alerted: "190, 30, 40"
  },
  edgeDash: [7, 4],
  playerRing: "#f2c14e",
  seat: "#5b2f22"
});

export const academyTheme = { ...figures, scenery: academyScenery };
