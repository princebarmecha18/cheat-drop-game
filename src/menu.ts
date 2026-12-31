import { getSfxVolume, isMuted, setSfxVolume } from "./audio.ts";
import { MAP_COLS, MAP_ROWS, SUBJECT_MAP } from "./config.ts";
import { getSubjectSvg } from "./hud.ts";
import { activeMapData } from "./map.ts";
import { getActiveMapId, getAvailableMaps, selectMapById } from "./mapCatalog.ts";
import { createThemePreview } from "./themePreview.ts";
import { THEMES, getTheme, setTheme } from "./themes/index.ts";
import type { MapData, SubjectId } from "./types.ts";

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
    ctx.arc(st.x * sx, st.y * sy, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Player spawn
  ctx.fillStyle = pal.spawn;
  ctx.beginPath();
  ctx.arc(map.playerSpawn.x * sx, map.playerSpawn.y * sy, 3.4, 0, Math.PI * 2);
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
  const titleBestScoreEl = document.getElementById("titleBestScore") as HTMLElement;
  const titleNavBtns = Array.from(document.querySelectorAll<HTMLButtonElement>(".title-nav-btn"));

  const menuStartBtn = document.getElementById("menuStartBtn") as HTMLButtonElement;
  const menuHowToBtn = document.getElementById("menuHowToBtn") as HTMLButtonElement;
  const menuCreditsBtn = document.getElementById("menuCreditsBtn") as HTMLButtonElement;
  const menuMapBackBtn = document.getElementById("menuMapBackBtn") as HTMLButtonElement;
  const menuHowToBackBtn = document.getElementById("menuHowToBackBtn") as HTMLButtonElement;
  const menuCreditsBackBtn = document.getElementById("menuCreditsBackBtn") as HTMLButtonElement;
  const menuRandomMapBtn = document.getElementById("menuRandomMapBtn") as HTMLButtonElement;

  const mapPickerGridEl = document.getElementById("mapPickerGrid") as HTMLDivElement;
  const mapPrevBtn = document.getElementById("mapPrevBtn") as HTMLButtonElement;
  const mapNextBtn = document.getElementById("mapNextBtn") as HTMLButtonElement;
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
  const settingsMuteBtn = document.getElementById("settingsMuteBtn") as HTMLButtonElement;
  const settingsVolumeSlider = document.getElementById("settingsVolumeSlider") as HTMLInputElement;
  const settingsVolumeValue = document.getElementById("settingsVolumeValue") as HTMLSpanElement;
  const settingsTabs = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-settings-tab]")
  );
  const settingsPanels: Record<string, HTMLDivElement> = {
    controls: document.getElementById("settingsPanelControls") as HTMLDivElement,
    audio: document.getElementById("settingsPanelAudio") as HTMLDivElement,
    theme: document.getElementById("settingsPanelTheme") as HTMLDivElement
  };
  const pauseThemeBtn = document.getElementById("pauseThemeBtn") as HTMLButtonElement;
  const pauseVolumeSlider = document.getElementById("pauseVolumeSlider") as HTMLInputElement;
  const pauseVolumeValue = document.getElementById("pauseVolumeValue") as HTMLSpanElement;
  const pauseControlsBtn = document.getElementById("pauseControlsBtn") as HTMLButtonElement;
  const pauseControlsModal = document.getElementById("pauseControlsModal") as HTMLDivElement;
  const pauseControlsCloseBtn = document.getElementById("pauseControlsCloseBtn") as HTMLButtonElement;

  let startOpen = true;
  let currentView: "title" | "map" | "howto" | "credits" | "settings" = "title";
  const settingsTabOrder = ["controls", "audio", "theme"] as const;
  let activeSettingsTab: (typeof settingsTabOrder)[number] = "controls";

  const setView = (view: "title" | "map" | "howto" | "credits" | "settings"): void => {
    currentView = view;
    startOverlayEl.classList.toggle("is-title", view === "title");
    titleViewEl.style.display = view === "title" ? "flex" : "none";
    mapViewEl.style.display = view === "map" ? "flex" : "none";
    howToViewEl.style.display = view === "howto" ? "flex" : "none";
    creditsViewEl.style.display = view === "credits" ? "flex" : "none";
    settingsViewEl.style.display = view === "settings" ? "flex" : "none";
  };

  const setSettingsTab = (tab: (typeof settingsTabOrder)[number]): void => {
    activeSettingsTab = tab;
    for (const btn of settingsTabs) {
      const isSelected = btn.dataset.settingsTab === tab;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-selected", String(isSelected));
    }
    for (const [key, panel] of Object.entries(settingsPanels)) {
      panel.style.display = key === tab ? "block" : "none";
    }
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
      option.append(createThemePreview(theme), name, about);
      option.addEventListener("click", () => {
        setTheme(theme.id);
        renderThemeOptions();
      });
      themeOptionsEl.appendChild(option);
    }
  };

  const syncPauseThemeLabel = (): void => {
    pauseThemeBtn.textContent = `${getTheme().label} ›`;
  };

  const stepMap = (delta: number): void => {
    const maps = getAvailableMaps();
    if (maps.length === 0) return;
    const activeId = getActiveMapId();
    const curIdx = Math.max(
      0,
      maps.findIndex((m) => m.id === activeId)
    );
    const nextIdx = (curIdx + delta + maps.length) % maps.length;
    const next = maps[nextIdx];
    if (next && selectMapById(next.id)) {
      callbacks.onSelectMap();
      renderMapPicker();
    }
  };

  const renderMapPicker = (): void => {
    const maps = getAvailableMaps();
    const activeId = getActiveMapId();
    mapPickerGridEl.innerHTML = "";
    if (maps.length === 0) return;

    const activeIdx = Math.max(
      0,
      maps.findIndex((m) => m.id === activeId)
    );

    const visibleEntries =
      maps.length >= 3
        ? [
            maps[(activeIdx - 1 + maps.length) % maps.length],
            maps[activeIdx],
            maps[(activeIdx + 1) % maps.length]
          ]
        : maps;

    for (const entry of visibleEntries) {
      const isSelected = entry.id === maps[activeIdx].id;
      const frame = document.createElement("button");
      frame.type = "button";
      frame.className = `map-frame${isSelected ? " selected" : ""}`;
      frame.setAttribute("aria-pressed", String(isSelected));

      const preview = document.createElement("canvas");
      preview.className = "map-frame-preview";
      preview.width = 336;
      preview.height = 192;
      drawMapThumbnail(preview, entry.data);

      const nameEl = document.createElement("span");
      nameEl.className = "map-frame-name";
      nameEl.textContent = entry.data.name;

      frame.append(preview, nameEl);

      frame.addEventListener("click", () => {
        frame.blur();
        if (entry.id !== activeId && selectMapById(entry.id)) {
          callbacks.onSelectMap();
          renderMapPicker();
        }
      });

      mapPickerGridEl.appendChild(frame);
    }
  };

  const openStartMenu = (highScore: number, initialView: "title" | "map" = "title"): void => {
    startOpen = true;
    titleBestScoreEl.textContent = String(highScore);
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

  const syncPauseAudio = (): void => {
    const pct = Math.round(getSfxVolume() * 100);
    pauseMuteBtn.textContent = isMuted ? "Off" : "On";
    pauseMuteBtn.classList.toggle("muted", isMuted);
    pauseVolumeSlider.value = String(pct);
    pauseVolumeValue.textContent = `${pct}%`;
  };

  const syncSettingsAudio = (): void => {
    const pct = Math.round(getSfxVolume() * 100);
    settingsVolumeSlider.value = String(pct);
    settingsVolumeValue.textContent = `${pct}%`;
    settingsMuteBtn.textContent = isMuted ? "Off" : "On";
    settingsMuteBtn.classList.toggle("muted", isMuted);
  };

  const setPauseControlsOpen = (open: boolean): void => {
    pauseControlsModal.style.display = open ? "flex" : "none";
    pauseControlsBtn.setAttribute("aria-expanded", String(open));
  };

  const syncPauseOverlay = (paused: boolean): void => {
    if (paused && !startOpen) {
      pauseMapNameEl.textContent = `Map: ${activeMapData.name}`;
      syncPauseAudio();
      syncPauseThemeLabel();
      setPauseControlsOpen(false);
      pauseOverlayEl.classList.add("visible");
    } else {
      setPauseControlsOpen(false);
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
    openStartMenu(callbacks.getHighScore(), "title");
  });

  pauseEditorBtn?.addEventListener("click", () => {
    pauseEditorBtn.blur();
    callbacks.onOpenEditorFromPause();
  });

  pauseMuteBtn.addEventListener("click", () => {
    pauseMuteBtn.blur();
    callbacks.onToggleMute();
    syncPauseAudio();
  });

  pauseVolumeSlider.addEventListener("input", () => {
    setSfxVolume(Number(pauseVolumeSlider.value) / 100);
    syncPauseAudio();
  });

  menuSettingsBtn.addEventListener("click", () => {
    menuSettingsBtn.blur();
    renderThemeOptions();
    syncSettingsAudio();
    setSettingsTab("controls");
    setView("settings");
  });

  for (const tabBtn of settingsTabs) {
    tabBtn.addEventListener("click", () => {
      tabBtn.blur();
      const tab = tabBtn.dataset.settingsTab as (typeof settingsTabOrder)[number] | undefined;
      if (tab && settingsTabOrder.includes(tab)) {
        setSettingsTab(tab);
      }
    });
  }

  for (const navBtn of titleNavBtns) {
    navBtn.addEventListener("mouseenter", () => {
      for (const b of titleNavBtns) b.classList.remove("active");
      navBtn.classList.add("active");
    });
    navBtn.addEventListener("focus", () => {
      for (const b of titleNavBtns) b.classList.remove("active");
      navBtn.classList.add("active");
    });
  }

  mapPrevBtn.addEventListener("click", () => {
    mapPrevBtn.blur();
    stepMap(-1);
  });

  mapNextBtn.addEventListener("click", () => {
    mapNextBtn.blur();
    stepMap(1);
  });

  window.addEventListener("keydown", (e) => {
    if (!startOpen) return;
    if (currentView === "map") {
      if (e.code === "ArrowLeft" || e.code === "KeyA") {
        e.preventDefault();
        stepMap(-1);
      } else if (e.code === "ArrowRight" || e.code === "KeyD") {
        e.preventDefault();
        stepMap(1);
      } else if (e.code === "Enter") {
        e.preventDefault();
        closeStartMenu();
        callbacks.onStartRun();
      } else if (e.code === "Escape") {
        e.preventDefault();
        setView("title");
      }
      return;
    }
    if (currentView === "settings") {
      if (e.code === "KeyQ" || e.code === "ArrowLeft") {
        e.preventDefault();
        const idx = settingsTabOrder.indexOf(activeSettingsTab);
        setSettingsTab(settingsTabOrder[(idx - 1 + settingsTabOrder.length) % settingsTabOrder.length]);
      } else if (e.code === "KeyE" || e.code === "ArrowRight") {
        e.preventDefault();
        const idx = settingsTabOrder.indexOf(activeSettingsTab);
        setSettingsTab(settingsTabOrder[(idx + 1) % settingsTabOrder.length]);
      } else if (e.code === "Escape") {
        e.preventDefault();
        setView("title");
      }
    } else if (currentView !== "title" && e.code === "Escape") {
      e.preventDefault();
      setView("title");
    }
  });

  settingsMuteBtn.addEventListener("click", () => {
    settingsMuteBtn.blur();
    callbacks.onToggleMute();
    syncSettingsAudio();
  });

  settingsVolumeSlider.addEventListener("input", () => {
    setSfxVolume(Number(settingsVolumeSlider.value) / 100);
    syncSettingsAudio();
  });

  pauseControlsBtn.addEventListener("click", () => {
    pauseControlsBtn.blur();
    setPauseControlsOpen(true);
  });

  pauseControlsCloseBtn.addEventListener("click", () => {
    pauseControlsCloseBtn.blur();
    setPauseControlsOpen(false);
  });

  pauseControlsModal.addEventListener("click", (e) => {
    if (e.target === pauseControlsModal) {
      setPauseControlsOpen(false);
    }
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

  // Give each subject in How to Play the same colour and icon the HUD uses.
  for (const chip of document.querySelectorAll<HTMLElement>(".subject-chip")) {
    const subject = chip.dataset.subject as SubjectId;
    chip.style.backgroundColor = SUBJECT_MAP[subject].color;
    chip.insertAdjacentHTML("afterbegin", getSubjectSvg(subject, 16));
  }

  setView("title");

  return {
    isStartOpen: () => startOpen,
    openStartMenu,
    closeStartMenu,
    syncPauseOverlay
  };
}
