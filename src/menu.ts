import { isMuted } from "./audio.ts";
import { MAP_COLS, MAP_ROWS, SUBJECT_MAP } from "./config.ts";
import { activeMapData } from "./map.ts";
import { getActiveMapId, getAvailableMaps, selectMapById } from "./mapCatalog.ts";
import { THEMES, getTheme, setTheme } from "./themes/index.ts";
import type { MapData } from "./types.ts";

const THUMB_PALETTES: Record<
  string,
  { libFloor: string; hallFloor: string; shelf: string; desk: string; wall: string; door: string; spawn: string }
> = {
  academy: {
    libFloor: "#291810",
    hallFloor: "#332116",
    shelf: "#8a4822",
    desk: "#b88a56",
    wall: "#783528",
    door: "#e0a82e",
    spawn: "#f2c14e"
  },
  "warm-library": {
    libFloor: "#362316",
    hallFloor: "#3d291c",
    shelf: "#854d27",
    desk: "#c58b4e",
    wall: "#b59d7e",
    door: "#f59e0b",
    spawn: "#7ddc6a"
  },
  classic: {
    libFloor: "#1e293b",
    hallFloor: "#263349",
    shelf: "#92400e",
    desk: "#64748b",
    wall: "#475569",
    door: "#f97316",
    spawn: "#22c55e"
  }
};

function drawMapThumbnail(canvas: HTMLCanvasElement, map: MapData): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const sx = w / MAP_COLS;
  const sy = h / MAP_ROWS;
  const pal = THUMB_PALETTES[getTheme().id] ?? THUMB_PALETTES.classic;

  ctx.clearRect(0, 0, w, h);

  // Library vs Exam Hall floors
  ctx.fillStyle = pal.libFloor;
  ctx.fillRect(0, 0, map.thresholdX * sx, h);
  ctx.fillStyle = pal.hallFloor;
  ctx.fillRect(map.thresholdX * sx, 0, w - map.thresholdX * sx, h);

  // Shelves
  ctx.fillStyle = pal.shelf;
  for (const s of map.shelves) {
    ctx.fillRect(s.x * sx, s.y * sy, s.w * sx, s.h * sy);
  }

  // Desks
  ctx.fillStyle = pal.desk;
  for (const d of map.desks) {
    ctx.fillRect(d.x * sx, d.y * sy, d.w * sx, d.h * sy);
  }

  // Walls
  ctx.fillStyle = pal.wall;
  for (const wall of map.walls) {
    ctx.fillRect(wall.x * sx, wall.y * sy, wall.w * sx, wall.h * sy);
  }

  // Door
  ctx.fillStyle = pal.door;
  ctx.fillRect(map.doorRect.x * sx, map.doorRect.y * sy, map.doorRect.w * sx, map.doorRect.h * sy);

  // Stations
  for (const st of map.stations) {
    ctx.fillStyle = SUBJECT_MAP[st.subject].color;
    ctx.beginPath();
    ctx.arc(st.x * sx, st.y * sy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Player spawn
  ctx.fillStyle = pal.spawn;
  ctx.beginPath();
  ctx.arc(map.playerSpawn.x * sx, map.playerSpawn.y * sy, 3, 0, Math.PI * 2);
  ctx.fill();
}

export interface MenuController {
  isStartOpen: () => boolean;
  openStartMenu: (highScore: number, initialView?: "title" | "map") => void;
  closeStartMenu: () => void;
  syncPauseOverlay: (paused: boolean) => void;
}

export function initMenus(callbacks: {
  onStartRun: () => void;
  onSelectMap: () => void;
  onOpenEditorFromMenu: () => void;
  onResume: () => void;
  onRestart: () => void;
  onOpenEditorFromPause: () => void;
  onToggleMute: () => void;
  getHighScore: () => number;
}): MenuController {
  const startOverlayEl = document.getElementById("startOverlay") as HTMLDivElement;
  const titleViewEl = document.getElementById("menuTitleView") as HTMLDivElement;
  const mapViewEl = document.getElementById("menuMapView") as HTMLDivElement;
  const howToViewEl = document.getElementById("menuHowToView") as HTMLDivElement;
  const creditsViewEl = document.getElementById("menuCreditsView") as HTMLDivElement;

  const menuStartBtn = document.getElementById("menuStartBtn") as HTMLButtonElement;
  const menuHowToBtn = document.getElementById("menuHowToBtn") as HTMLButtonElement;
  const menuCreditsBtn = document.getElementById("menuCreditsBtn") as HTMLButtonElement;
  const menuMapBackBtn = document.getElementById("menuMapBackBtn") as HTMLButtonElement;
  const menuHowToBackBtn = document.getElementById("menuHowToBackBtn") as HTMLButtonElement;
  const menuCreditsBackBtn = document.getElementById("menuCreditsBackBtn") as HTMLButtonElement;
  const menuRandomMapBtn = document.getElementById("menuRandomMapBtn") as HTMLButtonElement;

  const mapPickerGridEl = document.getElementById("mapPickerGrid") as HTMLDivElement;
  const menuBestScoreEl = document.getElementById("menuBestScore") as HTMLSpanElement;
  const menuMapCountEl = document.getElementById("menuMapCount") as HTMLSpanElement;
  const menuPlayBtn = document.getElementById("menuPlayBtn") as HTMLButtonElement;
  const menuEditorBtn = document.getElementById("menuEditorBtn") as HTMLButtonElement | null;

  const pauseOverlayEl = document.getElementById("pauseOverlay") as HTMLDivElement;
  const pauseMapNameEl = document.getElementById("pauseMapName") as HTMLParagraphElement;
  const pauseResumeBtn = document.getElementById("pauseResumeBtn") as HTMLButtonElement;
  const pauseRestartBtn = document.getElementById("pauseRestartBtn") as HTMLButtonElement;
  const pauseMapPickerBtn = document.getElementById("pauseMapPickerBtn") as HTMLButtonElement;
  const pauseEditorBtn = document.getElementById("pauseEditorBtn") as HTMLButtonElement | null;
  const pauseMuteBtn = document.getElementById("pauseMuteBtn") as HTMLButtonElement;

  const settingsViewEl = document.getElementById("menuSettingsView") as HTMLDivElement;
  const menuSettingsBtn = document.getElementById("menuSettingsBtn") as HTMLButtonElement;
  const menuSettingsBackBtn = document.getElementById("menuSettingsBackBtn") as HTMLButtonElement;
  const themeOptionsEl = document.getElementById("themeOptions") as HTMLDivElement;
  const pauseThemeBtn = document.getElementById("pauseThemeBtn") as HTMLButtonElement;

  let startOpen = true;

  const setView = (view: "title" | "map" | "howto" | "credits" | "settings"): void => {
    titleViewEl.style.display = view === "title" ? "flex" : "none";
    mapViewEl.style.display = view === "map" ? "flex" : "none";
    howToViewEl.style.display = view === "howto" ? "flex" : "none";
    creditsViewEl.style.display = view === "credits" ? "flex" : "none";
    settingsViewEl.style.display = view === "settings" ? "flex" : "none";
  };

  const renderThemeOptions = (): void => {
    themeOptionsEl.innerHTML = "";
    for (const theme of THEMES) {
      const selected = theme.id === getTheme().id;
      const option = document.createElement("button");
      option.type = "button";
      option.className = `theme-option${selected ? " selected" : ""}`;
      option.setAttribute("aria-pressed", String(selected));
      const name = document.createElement("strong");
      name.textContent = theme.label;
      const about = document.createElement("span");
      about.textContent = theme.description;
      option.append(name, about);
      option.addEventListener("click", () => {
        setTheme(theme.id);
        renderThemeOptions();
      });
      themeOptionsEl.appendChild(option);
    }
  };

  const syncPauseThemeLabel = (): void => {
    pauseThemeBtn.textContent = `Theme: ${getTheme().label}`;
  };

  const renderMapPicker = (): void => {
    const maps = getAvailableMaps();
    const activeId = getActiveMapId();
    menuMapCountEl.textContent = `${maps.length} ${maps.length === 1 ? "Map" : "Maps"}`;
    mapPickerGridEl.innerHTML = "";

    for (const entry of maps) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = `map-card${entry.id === activeId ? " selected" : ""}`;

      const preview = document.createElement("canvas");
      preview.className = "map-card-preview";
      preview.width = 224;
      preview.height = 128;
      drawMapThumbnail(preview, entry.data);

      const info = document.createElement("div");
      info.className = "map-card-info";

      const left = document.createElement("div");
      const nameEl = document.createElement("div");
      nameEl.className = "map-card-name";
      nameEl.textContent = entry.data.name;

      const metaEl = document.createElement("div");
      metaEl.className = "map-card-meta";
      metaEl.textContent = `${entry.data.desks.length} desks • ${entry.data.teachers.length} teachers`;

      left.appendChild(nameEl);
      left.appendChild(metaEl);
      info.appendChild(left);

      if (entry.isCustom) {
        const badge = document.createElement("span");
        badge.className = "map-card-badge";
        badge.textContent = "Custom";
        info.appendChild(badge);
      }

      card.appendChild(preview);
      card.appendChild(info);

      card.addEventListener("click", () => {
        card.blur();
        if (selectMapById(entry.id)) {
          callbacks.onSelectMap();
          renderMapPicker();
        }
      });

      mapPickerGridEl.appendChild(card);
    }
  };

  const openStartMenu = (highScore: number, initialView: "title" | "map" = "title"): void => {
    startOpen = true;
    menuBestScoreEl.textContent = String(highScore);
    pauseOverlayEl.classList.remove("visible");
    if (initialView === "map") {
      renderMapPicker();
    }
    setView(initialView);
    startOverlayEl.classList.add("visible");
  };

  const closeStartMenu = (): void => {
    startOpen = false;
    startOverlayEl.classList.remove("visible");
  };

  const syncPauseMuteLabel = (): void => {
    pauseMuteBtn.textContent = isMuted ? "Audio: Muted (M)" : "Audio: SFX On (M)";
  };

  const syncPauseOverlay = (paused: boolean): void => {
    if (paused && !startOpen) {
      pauseMapNameEl.textContent = `Map: ${activeMapData.name}`;
      syncPauseMuteLabel();
      syncPauseThemeLabel();
      pauseOverlayEl.classList.add("visible");
    } else {
      pauseOverlayEl.classList.remove("visible");
    }
  };

  menuStartBtn.addEventListener("click", () => {
    menuStartBtn.blur();
    renderMapPicker();
    setView("map");
  });

  menuHowToBtn.addEventListener("click", () => {
    menuHowToBtn.blur();
    setView("howto");
  });

  menuCreditsBtn.addEventListener("click", () => {
    menuCreditsBtn.blur();
    setView("credits");
  });

  menuMapBackBtn.addEventListener("click", () => {
    menuMapBackBtn.blur();
    setView("title");
  });

  menuHowToBackBtn.addEventListener("click", () => {
    menuHowToBackBtn.blur();
    setView("title");
  });

  menuCreditsBackBtn.addEventListener("click", () => {
    menuCreditsBackBtn.blur();
    setView("title");
  });

  menuRandomMapBtn.addEventListener("click", () => {
    menuRandomMapBtn.blur();
    const maps = getAvailableMaps();
    if (maps.length > 0) {
      const picked = maps[Math.floor(Math.random() * maps.length)];
      if (picked && selectMapById(picked.id)) {
        callbacks.onSelectMap();
      }
    }
    closeStartMenu();
    callbacks.onStartRun();
  });

  menuPlayBtn.addEventListener("click", () => {
    menuPlayBtn.blur();
    closeStartMenu();
    callbacks.onStartRun();
  });

  menuEditorBtn?.addEventListener("click", () => {
    menuEditorBtn.blur();
    closeStartMenu();
    callbacks.onOpenEditorFromMenu();
  });

  pauseResumeBtn.addEventListener("click", () => {
    pauseResumeBtn.blur();
    callbacks.onResume();
  });

  pauseRestartBtn.addEventListener("click", () => {
    pauseRestartBtn.blur();
    callbacks.onRestart();
  });

  pauseMapPickerBtn.addEventListener("click", () => {
    pauseMapPickerBtn.blur();
    callbacks.onRestart();
    openStartMenu(callbacks.getHighScore(), "map");
  });

  pauseEditorBtn?.addEventListener("click", () => {
    pauseEditorBtn.blur();
    callbacks.onOpenEditorFromPause();
  });

  pauseMuteBtn.addEventListener("click", () => {
    pauseMuteBtn.blur();
    callbacks.onToggleMute();
    syncPauseMuteLabel();
  });

  menuSettingsBtn.addEventListener("click", () => {
    menuSettingsBtn.blur();
    renderThemeOptions();
    setView("settings");
  });

  menuSettingsBackBtn.addEventListener("click", () => {
    menuSettingsBackBtn.blur();
    setView("title");
  });

  pauseThemeBtn.addEventListener("click", () => {
    pauseThemeBtn.blur();
    const index = THEMES.findIndex((theme) => theme.id === getTheme().id);
    setTheme(THEMES[(index + 1) % THEMES.length].id);
    syncPauseThemeLabel();
  });

  setView("title");

  return {
    isStartOpen: () => startOpen,
    openStartMenu,
    closeStartMenu,
    syncPauseOverlay
  };
}
