import { syncTeacherThresholds } from "./alertness.ts";
import { CONFIG, DEFAULT_CONFIG, runSeed } from "./config.ts";
import { rebuildMapGeometry } from "./map.ts";
import type { GameMode, GameState } from "./types.ts";

interface DebugSchemaItem {
  key: string;
  label: string;
  type: "number" | "int" | "bool" | "select";
  step?: number;
  min?: number;
  max?: number;
  options?: { value: string; label: string }[];
}

interface DebugGroup {
  group: string;
  items: DebugSchemaItem[];
}

const DEBUG_SCHEMA: DebugGroup[] = [
  {
    group: "Mode & Endless",
    items: [
      {
        key: "gameMode",
        label: "gameMode (restarts)",
        type: "select",
        options: [
          { value: "endless", label: "Endless v1" },
          { value: "prototype", label: "Prototype" }
        ]
      },
      { key: "directPassPoints", label: "directPassPoints", type: "int", step: 25, min: 10, max: 1000 },
      { key: "throwPoints", label: "throwPoints", type: "int", step: 25, min: 10, max: 1000 },
      { key: "scoreTeacherStep", label: "scoreTeacherStep", type: "int", step: 50, min: 100, max: 5000 }
    ]
  },
  {
    group: "Player",
    items: [
      { key: "playerSpeed", label: "playerSpeed (tiles/s)", type: "number", step: 0.2, min: 0.5, max: 15 },
      { key: "writeTime", label: "writeTime (s)", type: "number", step: 0.2, min: 0.2, max: 20 },
      { key: "maxChits", label: "maxChits", type: "int", step: 1, min: 1, max: 9 },
      { key: "throwMaxRange", label: "throwMaxRange (tiles)", type: "number", step: 0.5, min: 1, max: 25 },
      { key: "throwFlightTime", label: "throwFlightTime (s)", type: "number", step: 0.05, min: 0.1, max: 3 },
      { key: "playerRadius", label: "playerRadius (tiles)", type: "number", step: 0.02, min: 0.15, max: 0.6 },
      { key: "pickupRadius", label: "pickupRadius (tiles)", type: "number", step: 0.05, min: 0.2, max: 2 },
      { key: "stationRadius", label: "stationRadius (tiles)", type: "number", step: 0.05, min: 0.5, max: 3 }
    ]
  },
  {
    group: "Teacher",
    items: [
      { key: "baseTeacherSpeed", label: "baseTeacherSpeed (tiles/s)", type: "number", step: 0.1, min: 0.2, max: 10 },
      { key: "alertSpeedBoost", label: "alertSpeedBoost (+%)", type: "number", step: 5, min: 0, max: 200 },
      { key: "teacherSpeedStep", label: "teacherSpeedStep (+%)", type: "number", step: 5, min: 0, max: 100 },
      { key: "coneAngle", label: "coneAngle (deg)", type: "number", step: 5, min: 10, max: 180 },
      { key: "coneRange", label: "coneRange (tiles)", type: "number", step: 0.5, min: 1, max: 20 },
      { key: "corridorConeRange", label: "corridorConeRange (tiles)", type: "number", step: 0.5, min: 1, max: 20 },
      { key: "coneEdgeMargin", label: "coneEdgeMargin (tiles)", type: "number", step: 0.05, min: 0, max: 1.5 },
      { key: "investigateTime", label: "investigateTime (s)", type: "number", step: 0.5, min: 0.5, max: 20 },
      { key: "cooldownTime", label: "cooldownTime (s)", type: "number", step: 0.2, min: 0.2, max: 15 },
      { key: "cooldownConeActive", label: "cooldownConeActive", type: "bool" },
      { key: "teacherTurnRate", label: "teacherTurnRate (rad/s)", type: "number", step: 0.5, min: 1, max: 30 },
      { key: "investigateSweepRad", label: "investigateSweepRad (rad)", type: "number", step: 0.05, min: 0, max: 1.5 },
      { key: "investigateSweepSpeed", label: "investigateSweepSpeed", type: "number", step: 0.1, min: 0.2, max: 8 },
      { key: "confiscateDistance", label: "confiscateDistance (tiles)", type: "number", step: 0.05, min: 0.2, max: 2 },
      { key: "showPatrolPaths", label: "showPatrolPaths", type: "bool" }
    ]
  },
  {
    group: "Alertness",
    items: [
      { key: "alertPerCrossing", label: "alertPerCrossing (%)", type: "number", step: 1, min: 0, max: 100 },
      { key: "alertPerMiss", label: "alertPerMiss (%)", type: "number", step: 1, min: 0, max: 100 },
      { key: "alertOnConfiscation", label: "alertOnConfiscation (%)", type: "number", step: 1, min: 0, max: 100 },
      { key: "alertDecayPerSecond", label: "alertDecayPerSecond (%/s)", type: "number", step: 0.1, min: 0, max: 20 },
      { key: "decayDelay", label: "decayDelay (s)", type: "number", step: 0.5, min: 0, max: 30 },
      { key: "alertDropOnCleanDelivery", label: "alertDropOnCleanDelivery (%)", type: "number", step: 1, min: 0, max: 100 },
      { key: "tagInThreshold1", label: "tagInThresholds[0] (%)", type: "number", step: 5, min: 5, max: 100 },
      { key: "tagInThreshold2", label: "tagInThresholds[1] (%)", type: "number", step: 5, min: 5, max: 100 }
    ]
  },
  {
    group: "Match & Map",
    items: [
      { key: "examTimer", label: "examTimer (s)", type: "number", step: 10, min: 10, max: 600 },
      { key: "answersNeeded", label: "answersNeeded", type: "int", step: 1, min: 1, max: 30 },
      { key: "catchZoneRadius", label: "catchZoneRadius (tiles)", type: "number", step: 0.1, min: 0.3, max: 5 },
      { key: "passRadius", label: "passRadius (tiles)", type: "number", step: 0.1, min: 0.2, max: 5 },
      { key: "receiveExposureTime", label: "receiveExposureTime (s)", type: "number", step: 0.1, min: 0.05, max: 5 },
      { key: "thresholdToDeskDist", label: "thresholdToDeskDist (tiles)", type: "number", step: 0.25, min: 3.5, max: 13 },
      { key: "seed", label: "seed (0 = random)", type: "int", step: 1, min: 0, max: 999999 }
    ]
  }
];

function getDebugValue(key: string): number | boolean | string {
  if (key === "tagInThreshold1") return CONFIG.tagInThresholds[0];
  if (key === "tagInThreshold2") return CONFIG.tagInThresholds[1];
  return (CONFIG as unknown as Record<string, number | boolean | string>)[key];
}

function setDebugValue(
  key: string,
  val: number | boolean | string,
  getGame: () => GameState,
  onRestart: () => void,
  onWin: () => void
): void {
  const game = getGame();
  if (key === "gameMode") {
    CONFIG.gameMode = val as GameMode;
    onRestart();
    return;
  }
  if (key === "tagInThreshold1") {
    CONFIG.tagInThresholds[0] = Number(val);
    syncTeacherThresholds(game);
    return;
  }
  if (key === "tagInThreshold2") {
    CONFIG.tagInThresholds[1] = Number(val);
    syncTeacherThresholds(game);
    return;
  }

  (CONFIG as unknown as Record<string, number | boolean | string>)[key] = val;

  if (key === "thresholdToDeskDist") {
    rebuildMapGeometry(game);
  }
  if (key === "playerRadius") {
    game.player.radius = CONFIG.playerRadius;
  }
  if (key === "maxChits") {
    if (game.inventory.length > CONFIG.maxChits) {
      game.inventory.length = CONFIG.maxChits;
    }
    while (game.inventory.length < CONFIG.maxChits) {
      game.inventory.push(null);
    }
    if (game.activeSlot >= CONFIG.maxChits) {
      game.activeSlot = Math.max(0, CONFIG.maxChits - 1);
    }
  }
  if (
    key === "answersNeeded" &&
    CONFIG.gameMode === "prototype" &&
    game.status === "playing" &&
    game.deliveredCount >= CONFIG.answersNeeded
  ) {
    onWin();
  }
}

export function initDebugPanel(
  getGame: () => GameState,
  onRestart: () => void,
  onWin: () => void
): { toggle: () => void } {
  const debugPanelEl = document.getElementById("debugPanel") as HTMLDivElement;
  const debugFieldsEl = document.getElementById("debugFields") as HTMLDivElement;
  const resetDefaultsBtn = document.getElementById("resetDefaultsBtn") as HTMLButtonElement;
  const copyConfigBtn = document.getElementById("copyConfigBtn") as HTMLButtonElement;
  const debugRestartBtn = document.getElementById("debugRestartBtn") as HTMLButtonElement;

  const renderFields = (): void => {
    debugFieldsEl.innerHTML = "";
    for (const grp of DEBUG_SCHEMA) {
      const grpEl = document.createElement("div");
      grpEl.className = "debug-group";
      const titleEl = document.createElement("div");
      titleEl.className = "debug-group-title";
      titleEl.textContent = grp.group;
      grpEl.appendChild(titleEl);

      for (const item of grp.items) {
        const rowEl = document.createElement("div");
        rowEl.className = "debug-row";

        const labelEl = document.createElement("label");
        labelEl.textContent = item.label;
        labelEl.htmlFor = `dbg_${item.key}`;
        rowEl.appendChild(labelEl);

        if (item.type === "select" && item.options) {
          const selectEl = document.createElement("select");
          selectEl.id = `dbg_${item.key}`;
          for (const opt of item.options) {
            const optEl = document.createElement("option");
            optEl.value = opt.value;
            optEl.textContent = opt.label;
            selectEl.appendChild(optEl);
          }
          selectEl.value = String(getDebugValue(item.key));
          selectEl.addEventListener("change", () => {
            setDebugValue(item.key, selectEl.value, getGame, onRestart, onWin);
            selectEl.blur();
          });
          rowEl.appendChild(selectEl);
        } else {
          const inputEl = document.createElement("input");
          inputEl.id = `dbg_${item.key}`;

          if (item.type === "bool") {
            inputEl.type = "checkbox";
            inputEl.checked = Boolean(getDebugValue(item.key));
            inputEl.addEventListener("change", () => {
              setDebugValue(item.key, inputEl.checked, getGame, onRestart, onWin);
            });
          } else {
            inputEl.type = "number";
            if (item.step !== undefined) inputEl.step = String(item.step);
            if (item.min !== undefined) inputEl.min = String(item.min);
            if (item.max !== undefined) inputEl.max = String(item.max);
            inputEl.value = String(getDebugValue(item.key));
            inputEl.addEventListener("input", () => {
              let parsed =
                item.type === "int" ? parseInt(inputEl.value, 10) : parseFloat(inputEl.value);
              if (Number.isNaN(parsed)) return;
              if (item.min !== undefined) parsed = Math.max(item.min, parsed);
              if (item.max !== undefined) parsed = Math.min(item.max, parsed);
              setDebugValue(item.key, parsed, getGame, onRestart, onWin);
            });
          }
          rowEl.appendChild(inputEl);
        }
        grpEl.appendChild(rowEl);
      }
      debugFieldsEl.appendChild(grpEl);
    }
  };

  renderFields();

  resetDefaultsBtn.addEventListener("click", () => {
    resetDefaultsBtn.blur();
    Object.assign(CONFIG, DEFAULT_CONFIG, {
      tagInThresholds: [...DEFAULT_CONFIG.tagInThresholds]
    });
    const game = getGame();
    game.player.radius = CONFIG.playerRadius;
    rebuildMapGeometry(game);
    syncTeacherThresholds(game);
    renderFields();
  });

  copyConfigBtn.addEventListener("click", () => {
    copyConfigBtn.blur();
    const payload = JSON.stringify({ ...CONFIG, lastRunSeed: runSeed }, null, 2);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(payload)
        .then(() => {
          copyConfigBtn.textContent = "Copied!";
          setTimeout(() => {
            copyConfigBtn.textContent = "Copy Config";
          }, 1200);
        })
        .catch(() => {
          window.prompt("Copy CONFIG JSON:", payload);
        });
    } else {
      window.prompt("Copy CONFIG JSON:", payload);
    }
  });

  debugRestartBtn.addEventListener("click", () => {
    debugRestartBtn.blur();
    onRestart();
  });

  return {
    toggle: (): void => {
      debugPanelEl.classList.toggle("open");
    }
  };
}
