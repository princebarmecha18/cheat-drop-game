import { CANVAS_H, CANVAS_W, SUBJECT_MAP, TILE_SIZE } from "./config.ts";
import { activeMapData, applyMapData } from "./map.ts";
import {
  BUILT_IN_MAPS,
  DEFAULT_MAP_DATA,
  cloneMapData,
  findMapDataProblem
} from "./mapData.ts";
import type { MapData, Point, Rect, SubjectId } from "./types.ts";

const SAVED_MAPS_KEY = "passing_notes_saved_maps_v1";
const ACTIVE_MAP_ID_KEY = "passing_notes_active_map_id_v1";
const LEGACY_MAP_KEY = "passing_notes_custom_map_v1";

export type EditorTool =
  | "desk"
  | "wall"
  | "shelf"
  | "station"
  | "spawn"
  | "door"
  | "patrol"
  | "erase";

const ROUTE_COLORS = ["#f97316", "#ef4444", "#ec4899", "#a855f7"];

function loadSavedMapsDict(): Record<string, MapData> {
  try {
    const raw = localStorage.getItem(SAVED_MAPS_KEY);
    const dict: Record<string, MapData> = raw ? (JSON.parse(raw) as Record<string, MapData>) : {};

    // Migrate legacy single custom map if present
    const legacyRaw = localStorage.getItem(LEGACY_MAP_KEY);
    if (legacyRaw) {
      try {
        const legacy = JSON.parse(legacyRaw) as MapData;
        if (legacy && Array.isArray(legacy.walls) && Array.isArray(legacy.desks)) {
          const id = "custom:migrated-draft";
          if (!dict[id]) {
            dict[id] = { ...legacy, name: legacy.name || "Migrated Draft" };
            localStorage.setItem(SAVED_MAPS_KEY, JSON.stringify(dict));
          }
        }
      } catch {
        // ignore invalid legacy
      }
      localStorage.removeItem(LEGACY_MAP_KEY);
    }
    // Skip broken saves so one bad map cannot stop the game from loading.
    return Object.fromEntries(
      Object.entries(dict).filter(([, map]) => findMapDataProblem(map) === null)
    );
  } catch {
    return {};
  }
}

function saveMapsDict(dict: Record<string, MapData>): void {
  try {
    localStorage.setItem(SAVED_MAPS_KEY, JSON.stringify(dict));
  } catch {
    // ignore storage errors
  }
}

export interface MapCatalogEntry {
  id: string;
  data: MapData;
  isCustom: boolean;
}

export function getActiveMapId(): string {
  try {
    return localStorage.getItem(ACTIVE_MAP_ID_KEY) || BUILT_IN_MAPS[0].id;
  } catch {
    return BUILT_IN_MAPS[0].id;
  }
}

export function setActiveMapId(id: string): void {
  try {
    localStorage.setItem(ACTIVE_MAP_ID_KEY, id);
  } catch {
    // ignore
  }
}

export function getAvailableMaps(): MapCatalogEntry[] {
  const savedDict = loadSavedMapsDict();
  const builtIns: MapCatalogEntry[] = BUILT_IN_MAPS.map((m) => ({
    id: m.id,
    data: m.data,
    isCustom: false
  }));
  const customs: MapCatalogEntry[] = Object.entries(savedDict).map(([id, data]) => ({
    id,
    data,
    isCustom: true
  }));
  return [...builtIns, ...customs];
}

function resolveMapById(id: string, savedDict: Record<string, MapData>): MapData | null {
  const builtIn = BUILT_IN_MAPS.find((m) => m.id === id);
  if (builtIn) return builtIn.data;
  return savedDict[id] ?? null;
}

export function selectMapById(id: string): MapData | null {
  const savedDict = loadSavedMapsDict();
  const found = resolveMapById(id, savedDict);
  if (!found) return null;
  setActiveMapId(id);
  applyMapData(found);
  return found;
}

export function loadSavedMapData(): MapData | null {
  const savedDict = loadSavedMapsDict();
  const activeId = getActiveMapId();
  return resolveMapById(activeId, savedDict);
}

function snapHalf(v: number): number {
  return Math.round(v * 2) / 2;
}

function isOuterPerimeterWall(w: Rect): boolean {
  return (
    (w.x === 0 && w.y === 0 && w.w === 28) ||
    (w.x === 0 && w.y === 15 && w.w === 28) ||
    (w.x === 0 && w.y === 1 && w.h === 14) ||
    (w.x === 27 && w.y === 1 && w.h === 14)
  );
}

function pointInRect(px: number, py: number, r: Rect): boolean {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export interface MapEditorController {
  isOpen: () => boolean;
  toggle: () => void;
  onMouseDown: (button: number, tileX: number, tileY: number) => void;
  onMouseMove: (tileX: number, tileY: number) => void;
  onMouseUp: (button: number, tileX: number, tileY: number) => void;
  renderOverlay: (ctx: CanvasRenderingContext2D) => void;
}

export function initMapEditor(onApplyAndRestart: () => void): MapEditorController {
  const editorBarEl = document.getElementById("editorBar") as HTMLDivElement;
  const editMapBtn = document.getElementById("editMapBtn") as HTMLButtonElement;
  const mapSelect = document.getElementById("editorMapSelect") as HTMLSelectElement;
  const saveBtn = document.getElementById("editorSaveBtn") as HTMLButtonElement;
  const saveAsBtn = document.getElementById("editorSaveAsBtn") as HTMLButtonElement;
  const deleteMapBtn = document.getElementById("editorDeleteMapBtn") as HTMLButtonElement;
  const toolSelect = document.getElementById("editorTool") as HTMLSelectElement;
  const subOptionWrap = document.getElementById("editorSubOptionWrap") as HTMLSpanElement;
  const subOptionSelect = document.getElementById("editorSubOption") as HTMLSelectElement;
  const clearRouteBtn = document.getElementById("editorClearRouteBtn") as HTMLButtonElement;
  const playBtn = document.getElementById("editorPlayBtn") as HTMLButtonElement;
  const copyJsonBtn = document.getElementById("editorCopyJsonBtn") as HTMLButtonElement;
  const importJsonBtn = document.getElementById("editorImportJsonBtn") as HTMLButtonElement;
  const resetBtn = document.getElementById("editorResetBtn") as HTMLButtonElement;
  const coordsEl = document.getElementById("editorCoords") as HTMLSpanElement;

  let open = false;
  let tool: EditorTool = "desk";
  let selectedTeacherIdx = 0;
  let selectedStation: SubjectId = "maths";
  let hoverTile: Point = { x: 14, y: 8 };
  let dragStart: Point | null = null;
  let draftMap: MapData = cloneMapData(activeMapData);
  let activeMapId = getActiveMapId();
  let savedMaps = loadSavedMapsDict();

  const renderMapSelect = (): void => {
    mapSelect.innerHTML = "";

    const builtInGroup = document.createElement("optgroup");
    builtInGroup.label = "Built-in Maps";
    for (const entry of BUILT_IN_MAPS) {
      const opt = document.createElement("option");
      opt.value = entry.id;
      opt.textContent = entry.data.name;
      builtInGroup.appendChild(opt);
    }
    mapSelect.appendChild(builtInGroup);

    const savedIds = Object.keys(savedMaps);
    if (savedIds.length > 0) {
      const savedGroup = document.createElement("optgroup");
      savedGroup.label = "Saved Maps";
      for (const id of savedIds) {
        const opt = document.createElement("option");
        opt.value = id;
        opt.textContent = savedMaps[id].name || id;
        savedGroup.appendChild(opt);
      }
      mapSelect.appendChild(savedGroup);
    }

    if (!resolveMapById(activeMapId, savedMaps)) {
      activeMapId = BUILT_IN_MAPS[0].id;
    }
    mapSelect.value = activeMapId;
    deleteMapBtn.style.display = activeMapId.startsWith("custom:") ? "inline-block" : "none";
  };

  const syncSubOptions = (): void => {
    subOptionSelect.innerHTML = "";
    if (tool === "patrol") {
      subOptionWrap.style.display = "inline-flex";
      clearRouteBtn.style.display = "inline-block";
      draftMap.teachers.forEach((t, idx) => {
        const opt = document.createElement("option");
        opt.value = String(idx);
        opt.textContent = `${t.name} (${t.role === "corridor" ? "Corridor" : "Hall"})`;
        subOptionSelect.appendChild(opt);
      });
      subOptionSelect.value = String(selectedTeacherIdx);
    } else if (tool === "station") {
      subOptionWrap.style.display = "inline-flex";
      clearRouteBtn.style.display = "none";
      (["maths", "history", "chemistry"] as SubjectId[]).forEach((sub) => {
        const opt = document.createElement("option");
        opt.value = sub;
        opt.textContent = SUBJECT_MAP[sub].label;
        subOptionSelect.appendChild(opt);
      });
      subOptionSelect.value = selectedStation;
    } else {
      subOptionWrap.style.display = "none";
      clearRouteBtn.style.display = "none";
    }
  };

  const commitDraft = (restart = false): void => {
    if (activeMapId.startsWith("custom:")) {
      savedMaps[activeMapId] = cloneMapData(draftMap);
      saveMapsDict(savedMaps);
    }
    applyMapData(draftMap);
    if (restart) {
      onApplyAndRestart();
    }
  };

  const saveAsPrompt = (): void => {
    const suggested = activeMapId.startsWith("custom:")
      ? draftMap.name
      : `${draftMap.name} Copy`;
    const name = window.prompt("Save map as:", suggested)?.trim();
    if (!name) return;
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const id = `custom:${slug || Date.now()}`;
    draftMap.name = name;
    savedMaps[id] = cloneMapData(draftMap);
    saveMapsDict(savedMaps);
    activeMapId = id;
    setActiveMapId(id);
    renderMapSelect();
    applyMapData(draftMap);
  };

  const toggle = (): void => {
    open = !open;
    if (open) {
      savedMaps = loadSavedMapsDict();
      activeMapId = getActiveMapId();
      draftMap = cloneMapData(activeMapData);
      editorBarEl.classList.add("open");
      editMapBtn.textContent = "Playtest (Tab)";
      renderMapSelect();
      syncSubOptions();
    } else {
      dragStart = null;
      editorBarEl.classList.remove("open");
      editMapBtn.textContent = "Edit Map (Tab)";
      commitDraft(true);
    }
  };

  editMapBtn.addEventListener("click", () => {
    editMapBtn.blur();
    toggle();
  });

  mapSelect.addEventListener("change", () => {
    const nextId = mapSelect.value;
    const found = resolveMapById(nextId, savedMaps);
    if (found) {
      activeMapId = nextId;
      setActiveMapId(nextId);
      draftMap = cloneMapData(found);
      applyMapData(draftMap);
      syncSubOptions();
      deleteMapBtn.style.display = activeMapId.startsWith("custom:") ? "inline-block" : "none";
    }
    mapSelect.blur();
  });

  saveBtn.addEventListener("click", () => {
    saveBtn.blur();
    if (activeMapId.startsWith("custom:")) {
      savedMaps[activeMapId] = cloneMapData(draftMap);
      saveMapsDict(savedMaps);
      saveBtn.textContent = "Saved!";
      setTimeout(() => {
        saveBtn.textContent = "Save";
      }, 1000);
    } else {
      saveAsPrompt();
    }
  });

  saveAsBtn.addEventListener("click", () => {
    saveAsBtn.blur();
    saveAsPrompt();
  });

  deleteMapBtn.addEventListener("click", () => {
    deleteMapBtn.blur();
    if (!activeMapId.startsWith("custom:")) return;
    delete savedMaps[activeMapId];
    saveMapsDict(savedMaps);
    activeMapId = BUILT_IN_MAPS[0].id;
    setActiveMapId(activeMapId);
    draftMap = cloneMapData(DEFAULT_MAP_DATA);
    applyMapData(draftMap);
    renderMapSelect();
    syncSubOptions();
  });

  toolSelect.addEventListener("change", () => {
    tool = toolSelect.value as EditorTool;
    dragStart = null;
    syncSubOptions();
    toolSelect.blur();
  });

  subOptionSelect.addEventListener("change", () => {
    if (tool === "patrol") {
      selectedTeacherIdx = Math.max(0, parseInt(subOptionSelect.value, 10) || 0);
    } else if (tool === "station") {
      selectedStation = subOptionSelect.value as SubjectId;
    }
    subOptionSelect.blur();
  });

  clearRouteBtn.addEventListener("click", () => {
    clearRouteBtn.blur();
    const spec = draftMap.teachers[selectedTeacherIdx];
    if (spec) {
      spec.route = [];
      commitDraft(false);
    }
  });

  playBtn.addEventListener("click", () => {
    playBtn.blur();
    if (open) toggle();
  });

  copyJsonBtn.addEventListener("click", () => {
    copyJsonBtn.blur();
    const json = JSON.stringify(draftMap, null, 2);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(json)
        .then(() => {
          copyJsonBtn.textContent = "Copied!";
          setTimeout(() => {
            copyJsonBtn.textContent = "Copy JSON";
          }, 1200);
        })
        .catch(() => window.prompt("Copy Map JSON:", json));
    } else {
      window.prompt("Copy Map JSON:", json);
    }
  });

  importJsonBtn.addEventListener("click", () => {
    importJsonBtn.blur();
    const raw = window.prompt("Paste MapData JSON:");
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as MapData;
      const problem = findMapDataProblem(parsed);
      if (problem) {
        window.alert(`Invalid map JSON. Check: ${problem}`);
        return;
      }
      draftMap = cloneMapData(parsed);
      commitDraft(false);
      syncSubOptions();
    } catch {
      window.alert("Could not parse JSON.");
    }
  });

  resetBtn.addEventListener("click", () => {
    resetBtn.blur();
    activeMapId = BUILT_IN_MAPS[0].id;
    setActiveMapId(activeMapId);
    draftMap = cloneMapData(DEFAULT_MAP_DATA);
    applyMapData(draftMap);
    renderMapSelect();
    syncSubOptions();
  });

  const eraseAt = (tx: number, ty: number): boolean => {
    for (let i = draftMap.desks.length - 1; i >= 0; i--) {
      if (pointInRect(tx, ty, draftMap.desks[i])) {
        draftMap.desks.splice(i, 1);
        return true;
      }
    }
    for (let i = draftMap.shelves.length - 1; i >= 0; i--) {
      if (pointInRect(tx, ty, draftMap.shelves[i])) {
        draftMap.shelves.splice(i, 1);
        return true;
      }
    }
    for (let i = draftMap.walls.length - 1; i >= 0; i--) {
      const w = draftMap.walls[i];
      if (!isOuterPerimeterWall(w) && pointInRect(tx, ty, w)) {
        draftMap.walls.splice(i, 1);
        return true;
      }
    }
    for (const t of draftMap.teachers) {
      for (let i = t.route.length - 1; i >= 0; i--) {
        if (Math.hypot(t.route[i].x - tx, t.route[i].y - ty) <= 0.45) {
          t.route.splice(i, 1);
          return true;
        }
      }
    }
    return false;
  };

  const onMouseDown = (button: number, tileX: number, tileY: number): void => {
    if (!open) return;
    const sx = snapHalf(Math.max(1, Math.min(27, tileX)));
    const sy = snapHalf(Math.max(1, Math.min(15, tileY)));

    if (button === 2) {
      if (tool === "patrol") {
        const spec = draftMap.teachers[selectedTeacherIdx];
        if (spec && spec.route.length > 0) {
          spec.route.pop();
          commitDraft(false);
        }
      } else if (eraseAt(tileX, tileY)) {
        commitDraft(false);
      }
      return;
    }

    if (button !== 0) return;

    if (tool === "wall" || tool === "shelf") {
      dragStart = { x: sx, y: sy };
      return;
    }

    if (tool === "desk") {
      const w = 1.6;
      const h = 0.9;
      draftMap.desks.push({
        x: snapHalf(Math.max(1.2, Math.min(26.8 - w, sx - w / 2))),
        y: snapHalf(Math.max(1.2, Math.min(14.8 - h, sy - h / 2))),
        w,
        h,
        kind: "desk"
      });
      commitDraft(false);
    } else if (tool === "station") {
      const st = draftMap.stations.find((s) => s.subject === selectedStation);
      if (st) {
        st.x = sx;
        st.y = sy;
        commitDraft(false);
      }
    } else if (tool === "spawn") {
      draftMap.playerSpawn = { x: sx, y: sy };
      commitDraft(false);
    } else if (tool === "door") {
      // Only the column matters: the door always sits in the top wall.
      const doorX = Math.max(1.8, Math.min(26.2, sx));
      draftMap.doorPos = { x: doorX, y: 1.4 };
      draftMap.doorRect = {
        x: doorX - 0.8,
        y: 0.15,
        w: 1.6,
        h: 0.85
      };
      commitDraft(false);
    } else if (tool === "patrol") {
      const spec = draftMap.teachers[selectedTeacherIdx];
      if (spec) {
        spec.route.push({ x: sx, y: sy });
        commitDraft(false);
      }
    } else if (tool === "erase") {
      if (eraseAt(tileX, tileY)) {
        commitDraft(false);
      }
    }
  };

  const onMouseMove = (tileX: number, tileY: number): void => {
    hoverTile = {
      x: snapHalf(Math.max(1, Math.min(27, tileX))),
      y: snapHalf(Math.max(1, Math.min(15, tileY)))
    };
    if (open) {
      coordsEl.textContent = `x: ${hoverTile.x.toFixed(1)}, y: ${hoverTile.y.toFixed(1)}`;
    }
  };

  const onMouseUp = (button: number, tileX: number, tileY: number): void => {
    if (!open || button !== 0 || !dragStart) return;
    const ex = snapHalf(Math.max(1, Math.min(27, tileX)));
    const ey = snapHalf(Math.max(1, Math.min(15, tileY)));
    const rx = Math.min(dragStart.x, ex);
    const ry = Math.min(dragStart.y, ey);
    const rw = Math.max(0.5, Math.abs(ex - dragStart.x));
    const rh = Math.max(0.5, Math.abs(ey - dragStart.y));

    if (tool === "wall") {
      draftMap.walls.push({ x: rx, y: ry, w: rw, h: rh, kind: "wall" });
      commitDraft(false);
    } else if (tool === "shelf") {
      draftMap.shelves.push({ x: rx, y: ry, w: rw, h: rh, kind: "shelf" });
      commitDraft(false);
    }
    dragStart = null;
  };

  const renderOverlay = (ctx: CanvasRenderingContext2D): void => {
    if (!open) return;

    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.1)";
    ctx.lineWidth = 1;
    for (let x = 0.5; x < 28; x += 1) {
      ctx.beginPath();
      ctx.moveTo(x * TILE_SIZE, 0);
      ctx.lineTo(x * TILE_SIZE, CANVAS_H);
      ctx.stroke();
    }
    for (let y = 0.5; y < 16; y += 1) {
      ctx.beginPath();
      ctx.moveTo(0, y * TILE_SIZE);
      ctx.lineTo(CANVAS_W, y * TILE_SIZE);
      ctx.stroke();
    }

    draftMap.teachers.forEach((spec, tIdx) => {
      const color = ROUTE_COLORS[tIdx % ROUTE_COLORS.length];
      if (spec.route.length >= 2) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = tIdx === selectedTeacherIdx && tool === "patrol" ? 3 : 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(spec.route[0].x * TILE_SIZE, spec.route[0].y * TILE_SIZE);
        for (let i = 1; i < spec.route.length; i++) {
          ctx.lineTo(spec.route[i].x * TILE_SIZE, spec.route[i].y * TILE_SIZE);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
      spec.route.forEach((pt, wIdx) => {
        const px = pt.x * TILE_SIZE;
        const py = pt.y * TILE_SIZE;
        ctx.beginPath();
        ctx.arc(px, py, 8, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "800 9px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${spec.name[0]}${wIdx + 1}`, px, py);
      });
    });

    const spX = draftMap.playerSpawn.x * TILE_SIZE;
    const spY = draftMap.playerSpawn.y * TILE_SIZE;
    ctx.beginPath();
    ctx.arc(spX, spY, 10, 0, Math.PI * 2);
    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#4ade80";
    ctx.font = "700 9px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SPAWN", spX, spY - 14);

    if (dragStart && (tool === "wall" || tool === "shelf")) {
      const rx = Math.min(dragStart.x, hoverTile.x) * TILE_SIZE;
      const ry = Math.min(dragStart.y, hoverTile.y) * TILE_SIZE;
      const rw = Math.max(0.5, Math.abs(hoverTile.x - dragStart.x)) * TILE_SIZE;
      const rh = Math.max(0.5, Math.abs(hoverTile.y - dragStart.y)) * TILE_SIZE;
      ctx.fillStyle = tool === "wall" ? "rgba(100, 116, 139, 0.45)" : "rgba(180, 83, 9, 0.45)";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeRect(rx, ry, rw, rh);
    } else if (tool === "desk") {
      const w = 1.6;
      const h = 0.9;
      const dx = snapHalf(Math.max(1.2, Math.min(26.8 - w, hoverTile.x - w / 2))) * TILE_SIZE;
      const dy = snapHalf(Math.max(1.2, Math.min(14.8 - h, hoverTile.y - h / 2))) * TILE_SIZE;
      ctx.fillStyle = "rgba(148, 163, 184, 0.35)";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.fillRect(dx, dy, w * TILE_SIZE, h * TILE_SIZE);
      ctx.strokeRect(dx, dy, w * TILE_SIZE, h * TILE_SIZE);
    } else {
      ctx.beginPath();
      ctx.arc(hoverTile.x * TILE_SIZE, hoverTile.y * TILE_SIZE, 6, 0, Math.PI * 2);
      ctx.strokeStyle = tool === "erase" ? "#ef4444" : "#38bdf8";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.fillRect(CANVAS_W / 2 - 150, CANVAS_H - 96, 300, 22);
    ctx.fillStyle = "#38bdf8";
    ctx.font = "700 11px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("MAP EDITOR ACTIVE • RMB ERASES / POPS WAYPOINT", CANVAS_W / 2, CANVAS_H - 85);
    ctx.restore();
  };

  return {
    isOpen: () => open,
    toggle,
    onMouseDown,
    onMouseMove,
    onMouseUp,
    renderOverlay
  };
}
