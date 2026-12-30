import { applyMapData } from "./map.ts";
import { BUILT_IN_MAPS, findMapDataProblem } from "./mapData.ts";
import type { MapData } from "./types.ts";

const SAVED_MAPS_KEY = "passing_notes_saved_maps_v1";
const ACTIVE_MAP_ID_KEY = "passing_notes_active_map_id_v1";
const LEGACY_MAP_KEY = "passing_notes_custom_map_v1";

export interface MapCatalogEntry {
  id: string;
  data: MapData;
  isCustom: boolean;
}

export function loadSavedMapsDict(): Record<string, MapData> {
  if (!import.meta.env.DEV) return {};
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

export function saveMapsDict(dict: Record<string, MapData>): void {
  try {
    localStorage.setItem(SAVED_MAPS_KEY, JSON.stringify(dict));
  } catch {
    // ignore storage errors
  }
}

export function getActiveMapId(): string {
  try {
    const id = localStorage.getItem(ACTIVE_MAP_ID_KEY) || BUILT_IN_MAPS[0].id;
    if (!import.meta.env.DEV && id.startsWith("custom:")) {
      return BUILT_IN_MAPS[0].id;
    }
    return id;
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
  const builtIns: MapCatalogEntry[] = BUILT_IN_MAPS.map((m) => ({
    id: m.id,
    data: m.data,
    isCustom: false
  }));
  if (!import.meta.env.DEV) return builtIns;

  const savedDict = loadSavedMapsDict();
  const customs: MapCatalogEntry[] = Object.entries(savedDict).map(([id, data]) => ({
    id,
    data,
    isCustom: true
  }));
  return [...builtIns, ...customs];
}

export function resolveMapById(id: string, savedDict: Record<string, MapData>): MapData | null {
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
